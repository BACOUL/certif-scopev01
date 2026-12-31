import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import Stripe from "stripe";
import {
  SITE_LOCALES,
  paths,
  sectorLabel,
  type SiteLocale,
} from "@/lib/site-locales";
import { isEuLocale, type EuLocale } from "@/lib/eu-locales-core";

import { CarbonRequestError, MAX_ASSESSMENT_BYTES } from "@/lib/carbon/server-calculation";
import { reviewDeclarationOrder } from "@/lib/b3-order-review";

import { isLocalReviewCheckoutRequest, localReviewCheckoutEnabled, LOCAL_REVIEW_IDENTITY } from "@/lib/local-review-checkout";
import { hostedReviewLegacyTarget } from "@/lib/review-order-trial-state";
import { simulationCsv } from "@/lib/b3-preview-reporting";

export const runtime = "nodejs";

// Keep the existing checkout URL. Versioned B3 requests are deliberately
// blocked before any Stripe call, while the legacy payload stays compatible.
const MAX_CHECKOUT_BYTES = MAX_ASSESSMENT_BYTES + 1024;
async function readCheckoutBody(req: Request): Promise<unknown> {
  const reader = req.body?.getReader();
  if (!reader) throw new CarbonRequestError("INVALID_BODY");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_CHECKOUT_BYTES) {
        await reader.cancel();
        throw new CarbonRequestError("BODY_TOO_LARGE");
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    try { return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)); }
    catch { throw new CarbonRequestError("INVALID_BODY"); }
  } finally { reader.releaseLock(); }
}

function reviewB3Checkout(body: Record<string, unknown>) {
  if (Object.keys(body).some(key => key !== "productVersion" && key !== "assessment") ||
      !body.assessment || typeof body.assessment !== "object" || Array.isArray(body.assessment)) {
    return NextResponse.json({ error: "INVALID_B3_REQUEST" }, { status: 400 });
  }
  const { calculation, eligibility, orderScope } = reviewDeclarationOrder(JSON.stringify(body.assessment));
  if (calculation.assessment.locale !== "fr" || !/^\d{9}$/.test(calculation.assessment.identifier)) {
    return NextResponse.json({ error: "INVALID_B3_IDENTITY" }, { status: 400 });
  }
  if (eligibility.dataStatus !== "launch_candidate") {
    return NextResponse.json({ error: "B3_DATA_INCOMPLETE" }, { status: 422 });
  }
  if (orderScope !== "reference_matched") {
    return NextResponse.json({ error: "B3_SCOPE_EXCLUDED", reason: orderScope }, { status: 422 });
  }
  // Release approval and durable order binding are not yet available.
  // Never create a legacy Stripe session for a B3 request.
  return NextResponse.json({ error: "ISSUANCE_DISABLED" }, { status: 503 });
}

let stripeClient: Stripe | null = null;
function getStripeClient() {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecretKey) return null;
  stripeClient ??= new Stripe(stripeSecretKey);
  return stripeClient;
}

function isCoreLocale(locale: string): locale is SiteLocale {
  return SITE_LOCALES.includes(locale as SiteLocale);
}

function successPath(locale: EuLocale): string {
  return isCoreLocale(locale) ? paths[locale].success : `/${locale}/success/`;
}

function generatePath(locale: EuLocale): string {
  return isCoreLocale(locale) ? paths[locale].generate : `/${locale}/generate/`;
}

export async function POST(req: Request) {
  // REVIEW_ONLY_LOCK: independent route-level guard; never fall through to
  // legacy Stripe in the candidate even if proxy or rewrite is misconfigured.
  if(hostedReviewLegacyTarget("/api/checkout",req.method,req.headers.get("content-type"))){
    const { POST: start } = await import("../../fr/commande-test/demarrer/route");
    return start(req);
  }
  if(!isLocalReviewCheckoutRequest(req))return NextResponse.json({error:"ISSUANCE_DISABLED"},{status:403,headers:{"Cache-Control":"no-store"}});
  return legacyPOST(req);
}

// Historical implementation remains private. The candidate invokes it only
// in the authorized loopback calculation-only mode, never for a real sale.
async function legacyPOST(req: Request) {
  const localCheckout = localReviewCheckoutEnabled();
  if (localCheckout && !isLocalReviewCheckoutRequest(req)) {
    return NextResponse.json({error: "LOCAL_TEST_ONLY"}, {status: 403});
  }
  try {
    const raw = await readCheckoutBody(req);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
    }
    const body = raw as Record<string, unknown>;
    if (localCheckout) {
      if (body.productVersion !== "b3-v2" || Object.keys(body).some(key => key !== "productVersion" && key !== "assessment") || !body.assessment || typeof body.assessment !== "object" || Array.isArray(body.assessment)) {
        return NextResponse.json({error: "LOCAL_TEST_ONLY"}, {status: 400});
      }
      const {calculation, eligibility, orderScope} = reviewDeclarationOrder(JSON.stringify(body.assessment));
      const a = calculation.assessment;
      if (a.locale !== "fr" || Object.entries(LOCAL_REVIEW_IDENTITY).some(([key, value]) => a[key as keyof typeof LOCAL_REVIEW_IDENTITY] !== value)) {
        return NextResponse.json({error: "LOCAL_TEST_ONLY"}, {status: 400});
      }
      if (eligibility.dataStatus !== "launch_candidate") {
        return NextResponse.json({error: "B3_DATA_INCOMPLETE"}, {status: 422});
      }
      return NextResponse.json({
        mode: "local_review",
        orderScope,
        canPurchase: eligibility.canPurchase,
        amountCents: 8900,
        year: a.year,
        scope1T: calculation.report.scope1.value,
        scope2T: calculation.report.scope2.value,
        totalT: calculation.report.total.value,
        energyMwh: calculation.report.energy.value,
        // Exact anonymous CSV from the same recalculation: every line, factor,
        // coverage state and B3 indicator must match the browser export.
        simulationCsv: simulationCsv(calculation),
      }, {headers: {"Cache-Control": "no-store"}});
    }
    if (Object.prototype.hasOwnProperty.call(body, "productVersion")) {
      if (body.productVersion !== "b3-v2") {
        return NextResponse.json({ error: "UNSUPPORTED_PRODUCT_VERSION" }, { status: 400 });
      }
      return reviewB3Checkout(body);
    }
    const STRIPE_PRICE_ID = process.env.STRIPE_PRICE_ID;
    const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
    if (!STRIPE_PRICE_ID) {
      return NextResponse.json({ error: "MISSING_STRIPE_PRICE_ID" }, { status: 500 });
    }
    if (!BASE_URL) {
      return NextResponse.json({ error: "MISSING_BASE_URL" }, { status: 500 });
    }

    const stripe = getStripeClient();
    if (!stripe) {
      return NextResponse.json({ error: "MISSING_STRIPE_SECRET_KEY" }, { status: 500 });
    }

    const {
      companyName,
      companySector,
      entityIdentifier,
      year,
      country,
      countryCode,
      totalCO2e,
      methodology,
      attestationLocale,
      emailForDelivery,
      siteLocale,
    } = body;

    if (!companyName || !companySector || !year || !country) {
      return NextResponse.json({ error: "MISSING_REQUIRED_FIELDS" }, { status: 400 });
    }
    if (totalCO2e === undefined || Number.isNaN(Number(totalCO2e)) || !methodology) {
      return NextResponse.json({ error: "INVALID_CO2_RESULT" }, { status: 400 });
    }

    const requestedAttestationLocale = String(attestationLocale || "").toLowerCase();
    if (!isEuLocale(requestedAttestationLocale)) {
      return NextResponse.json({ error: "INVALID_LOCALE" }, { status: 400 });
    }

    const requestedSiteLocale = String(siteLocale || "").toLowerCase();
    const uiLocale: EuLocale = isEuLocale(requestedSiteLocale)
      ? requestedSiteLocale
      : "fr";

    const metadataSector = isCoreLocale(requestedAttestationLocale)
      ? sectorLabel(String(companySector), requestedAttestationLocale)
      : String(companySector);

    const cookieStore = await cookies();
    const campaignRef = String(
      cookieStore.get("certif_scope_ref")?.value || "",
    ).slice(0, 500);
    const base = BASE_URL.replace(/\/$/, "");

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_creation: "always",
      invoice_creation: { enabled: true },
      line_items: [{ price: STRIPE_PRICE_ID, quantity: 1 }],
      metadata: {
        product: "certif-scope-attestation",
        companyName: String(companyName),
        companySector: metadataSector,
        entityIdentifier: String(entityIdentifier || ""),
        year: String(year),
        country: String(country),
        ...(Boolean(countryCode) && { countryCode: String(countryCode) }),
        totalCO2e: String(totalCO2e),
        methodology: String(methodology),
        attestationLocale: requestedAttestationLocale,
        referenceLocale: "en",
        siteLocale: uiLocale,
        ...(Boolean(emailForDelivery) && { emailForDelivery: String(emailForDelivery) }),
        ...(campaignRef && { campaignRef }),
      },
      // Stripe supports 23 EU languages; Irish uses the English payment UI.
      locale: uiLocale === "ga" ? "en" : uiLocale,
      success_url: `${base}${successPath(uiLocale)}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}${generatePath(uiLocale)}`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    if (err instanceof CarbonRequestError) {
      return NextResponse.json({ error: err.code }, { status: err.code === "BODY_TOO_LARGE" ? 413 : 400 });
    }
    console.error("STRIPE_CHECKOUT_ERROR", err);
    return NextResponse.json({ error: "STRIPE_CHECKOUT_FAILED" }, { status: 500 });
  }
}
