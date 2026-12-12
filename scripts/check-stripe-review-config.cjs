// Build-only readiness check. Never expose a route or inspect a live key.
const isolatedHost = /^certif-scope-revue-2026-[a-z0-9-]+-jeason1\.vercel\.app$/;
const sandboxKey = /^(?:sk|rk)_test_[A-Za-z0-9_]+$/;
const stripePrice = /^price_[A-Za-z0-9]+$/;

async function check(env, fetcher = fetch) {
  if (env.VERCEL_ENV !== "preview" || !isolatedHost.test(env.VERCEL_URL ?? "")) return "SKIPPED_OUTSIDE_REVIEW";
  if (!env.STRIPE_SECRET_KEY || !env.STRIPE_PRICE_ID) return "REVIEW_CONFIGURATION_MISSING";
  if (!sandboxKey.test(env.STRIPE_SECRET_KEY)) return "REVIEW_TEST_KEY_REQUIRED";
  if (!stripePrice.test(env.STRIPE_PRICE_ID)) return "REVIEW_PRICE_ID_INVALID";
  try {
    const response = await fetcher(`https://api.stripe.com/v1/prices/${env.STRIPE_PRICE_ID}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` },
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      await response.body?.cancel();
      if (response.status === 401 || response.status === 403) return "REVIEW_KEY_REJECTED";
      if (response.status === 404) return "REVIEW_PRICE_NOT_FOUND";
      return "REVIEW_STRIPE_UNAVAILABLE";
    }
    const p = await response.json();
    if (p?.object !== "price" || p.id !== env.STRIPE_PRICE_ID || p.livemode !== false ||
        p.active !== true || p.type !== "one_time" || p.currency !== "eur" || p.unit_amount !== 8900) {
      return "REVIEW_PRICE_MISMATCH";
    }
    return "REVIEW_TEST_PRICE_89_EUR_CONFIRMED";
  } catch {
    // Stripe/network errors and response data may contain sensitive details.
    return "REVIEW_STRIPE_UNAVAILABLE";
  }
}

if (require.main === module) {
  check(process.env).then((status) => {
    if (status !== "SKIPPED_OUTSIDE_REVIEW") console.log("[Stripe review preflight]", status);
  });
}

module.exports = { check };
