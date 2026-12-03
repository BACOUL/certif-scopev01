const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

function load(name, deps = {}) {
  const box = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync("src/lib/" + name + ".ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  }).outputText;
  vm.runInNewContext(code, { module: box, exports: box.exports, URL, process: { env: {} },
    require: n => n === "server-only" ? {} : Object.hasOwn(deps, n) ? deps[n] : n.startsWith("./") ? load(n.slice(2)) : require(n)
  });
  return box.exports;
}

const { readHostedReviewConfig } = load("review-hosted-config");
const valid = {
  VERCEL_ENV: "preview",
  CS_REVIEW_CHECKOUT_ENABLED: "1",
  VERCEL_URL: "certif-scope-revue-2026-fixture-jeason1.vercel.app",
  STRIPE_SECRET_KEY: "rk_test_fixture",
  STRIPE_PRICE_ID: "price_fixture",
  STRIPE_WEBHOOK_SECRET: "whsec_fixture",
};
const result = readHostedReviewConfig(valid);
assert.equal(result.origin, "https://" + valid.VERCEL_URL);
assert.equal(result.priceId, valid.STRIPE_PRICE_ID);
const cases = [
  ["VERCEL_ENV", "production", "HOSTED_REVIEW_DISABLED"],
  ["VERCEL_ENV", undefined, "HOSTED_REVIEW_DISABLED"],
  ["CS_REVIEW_CHECKOUT_ENABLED", undefined, "HOSTED_REVIEW_DISABLED"],
  ["VERCEL_URL", "www.certif-scope.com", "HOSTED_REVIEW_ORIGIN_REQUIRED"],
  ["VERCEL_URL", "certif-scopev01-fixture-jeason1.vercel.app", "HOSTED_REVIEW_ORIGIN_REQUIRED"],
  ["VERCEL_URL", valid.VERCEL_URL + "/evil", "HOSTED_REVIEW_ORIGIN_REQUIRED"],
  ["STRIPE_SECRET_KEY", undefined, "STRIPE_SANDBOX_CREDENTIAL_REQUIRED"],
  ["STRIPE_SECRET_KEY", "sk_live_fixture", "STRIPE_SANDBOX_CREDENTIAL_REQUIRED"],
  ["STRIPE_SECRET_KEY", "pk_test_fixture", "STRIPE_SANDBOX_CREDENTIAL_REQUIRED"],
  ["STRIPE_PRICE_ID", undefined, "STRIPE_SANDBOX_PRICE_REQUIRED"],
  ["STRIPE_WEBHOOK_SECRET", undefined, "STRIPE_SANDBOX_WEBHOOK_SECRET_REQUIRED"],
];
let gateways = 0, completions = 0, starts = 0;
const query = async () => [];
const { createHostedReviewServices } = load("review-hosted-services", {
  "./review-hosted-config": { readHostedReviewConfig },
  "./review-checkout-adapters": { createSandboxStripeGateway(key) {
    gateways++; assert.equal(key, valid.STRIPE_SECRET_KEY); return { fixture: true };
  }},
  "./review-start-checkout": { startFictionalReviewCheckout(q, gateway, input) {
    starts++; assert.equal(q, query); assert.equal(gateway.fixture, true);
    assert.equal(input.priceId, valid.STRIPE_PRICE_ID);
    assert.equal(input.reviewOrigin, result.origin);
    assert.equal(input.trustedOrderId, "fixture-order");
    return "start";
  }},
  "./review-finish-checkout": { createFictionalReviewCompletion(options) {
    completions++; assert.equal(options.query, query);
    assert.equal(options.sandboxSigningSecret, valid.STRIPE_WEBHOOK_SECRET);
    assert.equal(options.reviewOrigin, result.origin);
    return () => "complete";
  }},
});
const options = { query, render: async () => new Uint8Array(), makeQr: async () => "", logo: "", issuedDate: "2026-12-03", sender: async () => "fixture" };
for (const [name, value, error] of cases) {
  const config = { ...valid, [name]: value };
  assert.throws(() => readHostedReviewConfig(config), new RegExp("^" + error + "$"));
  assert.throws(() => createHostedReviewServices(options, config), new RegExp("^" + error + "$"));
}
assert.equal(gateways, 0);
assert.equal(completions, 0);
const services = createHostedReviewServices(options, valid);
assert.equal(gateways, 1);
assert.equal(completions, 1);
assert.equal(services.start({ rawAssessment: "{}", trustedOrderId: "fixture-order", priceId: "price_untrusted", reviewOrigin: "https://evil.example" }), "start");
assert.equal(starts, 1);
assert.equal(services.complete({ rawBody: "{}", signature: null }), "complete");
console.log("PASS hosted sandbox configuration and composition: " + cases.length + " rejection cases, no provider instantiated for invalid config, fixed trusted price/origin. Offline stubs only.");
