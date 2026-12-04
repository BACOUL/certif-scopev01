const assert = require("node:assert/strict");
const { check } = require("./check-stripe-review-config.cjs");

const env = {
  VERCEL_ENV: "preview",
  VERCEL_URL: "certif-scope-revue-2026-fixture-jeason1.vercel.app",
  STRIPE_SECRET_KEY: "rk_test_fixture",
  STRIPE_PRICE_ID: "price_fixture",
};
const price = { object: "price", id: "price_fixture", livemode: false, active: true, type: "one_time", currency: "eur", unit_amount: 8900 };
(async () => {
  const never = async () => assert.fail("Unapproved configuration must never contact Stripe");
  for (const patch of [{ VERCEL_ENV: "production" }, { VERCEL_URL: "certif-scopev01-fixture-jeason1.vercel.app" }, { VERCEL_URL: "certif-scope-revue-2026-fixture-jeason1.vercel.app.other.example" }]) {
    assert.equal(await check({ ...env, ...patch }, never), "SKIPPED_OUTSIDE_REVIEW");
  }
  assert.equal(await check({ ...env, STRIPE_SECRET_KEY: "sk_live_fixture" }, never), "REVIEW_TEST_KEY_REQUIRED");
  assert.equal(await check({ ...env, STRIPE_PRICE_ID: "" }, never), "REVIEW_CONFIGURATION_MISSING");
  assert.equal(await check({ ...env, STRIPE_PRICE_ID: "price_fixture/other" }, never), "REVIEW_PRICE_ID_INVALID");
  const stripe = async (url, opts) => {
    // Capture exact parameters; the helper intentionally reduces errors to safe statuses.
    assert.equal(url, "https://api.stripe.com/v1/prices/price_fixture");
    assert.equal(opts.method, "GET");
    assert.equal(opts.redirect, "error");
    assert.equal(opts.headers.Authorization, "Bearer rk_test_fixture");
    return Response.json(price);
  };
  assert.equal(await check(env, stripe), "REVIEW_TEST_PRICE_89_EUR_CONFIRMED");
  for (const patch of [{ livemode: true }, { unit_amount: 1 }, { id: "price_other" }, { type: "recurring" }, { active: false }, { currency: "usd" }]) {
    assert.equal(await check(env, async () => Response.json({ ...price, ...patch })), "REVIEW_PRICE_MISMATCH");
  }
  assert.equal(await check(env, async () => new Response(null, { status: 401 })), "REVIEW_KEY_REJECTED");
  assert.equal(await check(env, async () => new Response(null, { status: 404 })), "REVIEW_PRICE_NOT_FOUND");
  assert.equal(await check(env, async () => { throw Error("not for logs"); }), "REVIEW_STRIPE_UNAVAILABLE");
  console.log("Stripe review preflight: approved preview, secret scope, GET-only price check and rejections passed.");
})().catch(err => { console.error(err); process.exitCode = 1; });
