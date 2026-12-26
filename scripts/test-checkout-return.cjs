// Run from the repository root with Node 22. Only synthetic data and offline providers.
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

function load(path, imports, env = {}, fetch) {
  const box = { exports: {} };
  const { outputText } = ts.transpileModule(fs.readFileSync("src/" + path + ".ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  vm.runInNewContext(outputText, {
    module: box, exports: box.exports, URL, URLSearchParams, Buffer, Response,
    AbortController, setTimeout, clearTimeout, process: { env }, fetch,
    require(name) {
      if (name === "next/server") return require(name);
      if (name === "server-only") return {};
      if (name === "crypto" || name === "node:crypto") return crypto;
      if (Object.hasOwn(imports, name)) return imports[name];
      throw new Error("Unmocked import: " + name);
    },
  });
  return box.exports;
}

const origin = "https://checkout.invalid";
const sessionId = "cs_test_return_fixture";
const unit = "certif-scope-attestation";
const pack = "certif-scope-pack";
const paid = { id: sessionId, mode: "payment", status: "complete", payment_status: "paid" };

function routes(...responses) {
  const calls = [];
  class StripeStub {
    checkout = { sessions: { retrieve: async (id, params) => {
      calls.push(id);
      assert.equal(params.expand[0], "payment_intent");
      const next = responses.shift();
      if (next instanceof Error) throw next;
      return next;
    } } };
  }
  const helper = load("lib/checkout-return", { stripe: StripeStub }, { STRIPE_SECRET_KEY: "offline" });
  const deps = { "@/lib/checkout-return": helper };
  const { GET } = load("app/api/stripe/session-type/route", deps);
  const { POST } = load("app/api/session-type/route", deps);
  return {
    calls,
    get: (query = "?session_id=" + sessionId) => GET(new Request(origin + "/" + query)),
    post: (id = sessionId) => POST(new Request(origin, {
      method: "POST", body: JSON.stringify({ session_id: id }),
    })),
  };
}

async function expectResponse(response, status, expected) {
  assert.equal(response.status, status);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.deepEqual(await response.json(), expected);
}

for (const [product, type] of [[unit, "attestation"], [pack, "pack"]]) {
  const session = { ...paid, metadata: { product } };
  const unpaid = { ...session, payment_status: "unpaid" };
  test(type + " — paid, compatible GET and POST", async () => {
    const api = routes(session, session);
    await expectResponse(await api.get(), 200, { type, paid: true });
    await expectResponse(await api.post(), 200, { ok: true, product });
  });
  for (const [name, data, state] of [
    ["processing", { ...unpaid, payment_intent: { status: "processing" } }, "pending"],
    ["open", { ...unpaid, status: "open" }, "pending"],
    ["declined", { ...unpaid, status: "open", payment_intent: {
      status: "requires_payment_method", last_payment_error: { code: "card_declined" },
    } }, "failed"],
    ["canceled", { ...unpaid, payment_intent: { status: "canceled" } }, "failed"],
    ["expired", { ...unpaid, status: "expired" }, "expired"],
    ["no payment required", { ...session, payment_status: "no_payment_required" }, "unconfirmed"],
    ["not complete", { ...session, status: "open" }, "unconfirmed"],
    ["no payment status", { ...session, payment_status: undefined }, "unconfirmed"],
  ]) {
    test(type + " — " + name + " cannot announce success", async () => {
      const api = routes(data, data);
      const rejected = { error: "PAYMENT_NOT_COMPLETED", state };
      await expectResponse(await api.get(), 403, rejected);
      await expectResponse(await api.post(), 403, rejected);
    });
  }
  test(type + " — interrupted lookup, pending, manual retry and refresh", async () => {
    const api = routes(new Error("offline"), unpaid, session, session);
    await expectResponse(await api.get(), 503, { error: "SESSION_LOOKUP_FAILED" });
    await expectResponse(await api.get(), 403, { error: "PAYMENT_NOT_COMPLETED", state: "pending" });
    await expectResponse(await api.get(), 200, { type, paid: true });
    await expectResponse(await api.get(), 200, { type, paid: true });
    assert.deepEqual(api.calls, Array(4).fill(sessionId));
  });
}

test("missing and ambiguous sessions do not call Stripe", async () => {
  const api = routes();
  for (const query of ["", "?session_id=", "?session_id=cs_a&session_id=cs_b"]) {
    await expectResponse(await api.get(query), 400, { error: "MISSING_SESSION_ID" });
  }
  await expectResponse(await api.post(null), 400, { error: "MISSING_SESSION_ID" });
  assert.equal(api.calls.length, 0);
});

test("unknown session, product or mismatched order never defaults to a PDF", async () => {
  const api = routes(Object.assign(new Error(), { statusCode: 404 }),
    paid, { ...paid, metadata: { product: "certif-scope-v2" } },
    { ...paid, id: "cs_test_other", metadata: { product: unit } });
  await expectResponse(await api.get(), 404, { error: "SESSION_NOT_FOUND" });
  await expectResponse(await api.get(), 400, { error: "UNKNOWN_SESSION_TYPE" });
  await expectResponse(await api.get(), 400, { error: "UNKNOWN_SESSION_TYPE" });
  await expectResponse(await api.get(), 403, { error: "INVALID_SESSION" });
});

test("a credit ID alone never confirms a payment or consumes a credit", async () => {
  const api = routes();
  await expectResponse(await api.get("?session_id=key_fixture"), 403, { error: "CREDIT_LINK_REQUIRED" });
  await expectResponse(await api.post("key_fixture"), 403, { error: "CREDIT_LINK_REQUIRED" });
  assert.equal(api.calls.length, 0);
});

test("redeem once, reopen signed download twice, no second credit debit", async () => {
  const env = {
    CLOUDFLARE_ACCOUNT_ID: "offline", CF_KV_NAMESPACE_ID: "offline", CLOUDFLARE_API_TOKEN: "offline",
    KEY_SECRET: crypto.randomUUID(), PDFSHIFT_API_KEY: "offline", CERTIFSCOPE_SIGNING_KEY: "offline",
  };
  const key = load("lib/key-download", {}, env);
  const deps = { "@/lib/key-download": key, "@/lib/eu-flow": { isEuNonCoreLocale: () => false } };
  let writes = 0, record = { credits: 1, usedCredits: 0 };
  const { POST } = load("app/api/redeem-key/route", deps, env, async (_url, init) => {
    if (init.method === "PUT") { writes++; record = JSON.parse(init.body); }
    return Response.json(record);
  });
  const body = "CS-0000-0000-0000-0001";
  const sig = crypto.createHmac("sha256", env.KEY_SECRET).update(body).digest("hex").slice(0, 8).toUpperCase();
  const redeem = () => POST(new Request(origin, {
    method: "POST", headers: { host: "checkout.invalid", "x-forwarded-proto": "https" },
    body: JSON.stringify({ accessKey: body + "-" + sig, companyName: "PME fictive", year: 2025,
      totalCO2e: 2, methodology: "fixture", attestationLocale: "fr" }),
  }));
  const link = new URL((await (await redeem()).json()).url);
  assert.equal(link.pathname, "/api/attestation/issue");
  assert.ok(key.isAuthorizedKeyDownload(link.searchParams));
  const { GET } = load("app/api/attestation/issue/route", {
    ...deps, stripe: class {}, qrcode: { toDataURL: async () => "fixture" },
    "@/lib/attestation-pdf-template": { renderAttestationPdfHtml: () => "fixture" },
    "@/lib/attestation-pdf-copy": { getLocaleCopy: () => ({}) },
    "@/lib/site-locales": { paths: { fr: { verify: "/verify" } }, sectorLabel: () => "fixture" },
    "@/lib/sign": { signCanonicalPayload: () => ({ hashHex: "fixture" }), makeAttestationId: () => "fixture" },
    "@/lib/eu-attestation-pdf": {}, "@/lib/attestation-i18n/index": { ATTESTATION_I18N: { fr: {} } },
  }, env, async () => new Response("mock PDF bytes"));
  for (let i = 0; i < 2; i++) {
    const doc = await GET(new Request(link));
    assert.equal(doc.status, 200);
    assert.equal(doc.headers.get("content-type"), "application/pdf");
  }
  assert.equal((await GET(new Request(origin + "/?session_id=key_fixture"))).status, 403);
  assert.equal((await redeem()).status, 403);
  assert.equal(writes, 1);
  assert.equal(record.usedCredits, 1);
});
