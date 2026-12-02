import { NextResponse } from "next/server";
import crypto from "crypto";
import { isEuNonCoreLocale } from "@/lib/eu-flow";
import { authorizeKeyDownload } from "@/lib/key-download";

export const runtime = "nodejs";

function getEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} missing`);
  return value;
}

function sign(body: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex")
    .slice(0, 8)
    .toUpperCase();
}

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    // Never consume an old credit for an unapproved versioned B3 order.
    if (payload && Object.prototype.hasOwnProperty.call(payload, "productVersion")) {
      return NextResponse.json(
        { error: payload.productVersion === "b3-v2" ? "ISSUANCE_DISABLED" : "UNSUPPORTED_PRODUCT_VERSION" },
        { status: payload.productVersion === "b3-v2" ? 503 : 400 },
      );
    }
    const CLOUDFLARE_ACCOUNT_ID = getEnv("CLOUDFLARE_ACCOUNT_ID");
    const CF_KV_NAMESPACE_ID = getEnv("CF_KV_NAMESPACE_ID");
    const CLOUDFLARE_API_TOKEN = getEnv("CLOUDFLARE_API_TOKEN");
    const KEY_SECRET = getEnv("KEY_SECRET");

    const {
      accessKey: key,
      companyName,
      companySector,
      entityIdentifier,
      year,
      country,
      totalCO2e,
      methodology,
      attestationLocale,
    } = payload;

    if (
      !key ||
      !companyName ||
      !year ||
      totalCO2e === undefined ||
      !methodology ||
      !attestationLocale
    ) {
      return NextResponse.json({ error: "MISSING_METADATA" }, { status: 400 });
    }

    const parts = key.split("-");
    if (parts.length !== 6 || parts[0] !== "CS") {
      return NextResponse.json({ error: "INVALID_KEY_FORMAT" }, { status: 400 });
    }

    const body = parts.slice(0, 5).join("-");
    const expectedSig = sign(body, KEY_SECRET);
    if (parts[5] !== expectedSig) {
      return NextResponse.json({ error: "INVALID_KEY_SIGNATURE" }, { status: 403 });
    }

    const kvUrl = `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/storage/kv/namespaces/${CF_KV_NAMESPACE_ID}/values/${key}`;
    const kvRes = await fetch(kvUrl, {
      headers: { Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}` },
    });

    if (kvRes.status === 404) {
      return NextResponse.json({ error: "KEY_NOT_FOUND" }, { status: 403 });
    }
    if (!kvRes.ok) {
      return NextResponse.json({ error: "KV_READ_FAILED" }, { status: 500 });
    }

    const data = await kvRes.json();
    if (data.used === true) {
      return NextResponse.json({ error: "NO_CREDITS_LEFT" }, { status: 403 });
    }

    if (data.expiresAt) {
      const expiresAt = Date.parse(data.expiresAt);
      if (!Number.isNaN(expiresAt) && Date.now() > expiresAt) {
        return NextResponse.json({ error: "KEY_EXPIRED" }, { status: 403 });
      }
    }

    const credits = Number(data.credits);
    const usedCredits = Number(data.usedCredits);
    if (
      !Number.isInteger(credits) ||
      credits <= 0 ||
      !Number.isInteger(usedCredits) ||
      usedCredits < 0 ||
      usedCredits >= credits
    ) {
      return NextResponse.json({ error: "NO_CREDITS_LEFT" }, { status: 403 });
    }

    const updated = {
      ...data,
      credits,
      usedCredits: usedCredits + 1,
      lastUsedAt: new Date().toISOString(),
    };
    const writeRes = await fetch(kvUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updated),
    });
    if (!writeRes.ok) {
      return NextResponse.json({ error: "KV_WRITE_FAILED" }, { status: 500 });
    }

    const proto = req.headers.get("x-forwarded-proto");
    const host = req.headers.get("host");
    const origin = proto && host ? `${proto}://${host}` : null;
    if (!origin) {
      return NextResponse.json({ error: "ORIGIN_NOT_RESOLVED" }, { status: 500 });
    }

    const params = new URLSearchParams({
      session_id: `key_${crypto.randomUUID()}`,
      companyName,
      companySector: companySector || "",
      entityIdentifier: entityIdentifier || "",
      year: String(year),
      country: country || "",
      totalCO2e: String(totalCO2e),
      methodology,
      attestationLocale,
    });

    const locale = String(attestationLocale).toLowerCase();
    authorizeKeyDownload(params);
    const issuePath = isEuNonCoreLocale(locale)
      ? "/api/attestation/eu"
      : "/api/attestation/issue";

    return NextResponse.json({
      url: `${origin}${issuePath}?${params.toString()}`,
    });
  } catch (err) {
    console.error("REDEEM_KEY_ERROR", err);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
