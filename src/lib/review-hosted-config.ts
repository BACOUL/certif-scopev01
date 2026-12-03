import "server-only";
import { requireReviewOrigin } from "./review-origin";

export type ReviewEnvironment = Readonly<Record<string, string | undefined>>;

/**
 * A single configuration boundary for the hosted sandbox only.
 * Never fall back to the historical site's live credentials or base URL.
 * Error messages contain variable names/codes only, not their values.
 * A valid configuration is not proof of database readiness or authorization.
 */
export function readHostedReviewConfig(env: ReviewEnvironment) {
  if (env.VERCEL_ENV !== "preview" || env.CS_REVIEW_CHECKOUT_ENABLED !== "1") {
    throw Error("HOSTED_REVIEW_DISABLED");
  }
  // Vercel injects the exact immutable deployment hostname. No browser
  // Host/Origin header, public domain, or client-supplied return URL is used.
  const host = env.VERCEL_URL;
  if (!host || !/^certif-scope-revue-2026-[a-z0-9-]+-jeason1\.vercel\.app$/.test(host)) {
    throw Error("HOSTED_REVIEW_ORIGIN_REQUIRED");
  }
  const origin = requireReviewOrigin("https://" + host);
  const stripeKey = env.STRIPE_SECRET_KEY;
  if (typeof stripeKey !== "string" || !/^(?:sk|rk)_test_[A-Za-z0-9_]+$/.test(stripeKey)) {
    throw Error("STRIPE_SANDBOX_CREDENTIAL_REQUIRED");
  }
  const priceId = env.STRIPE_PRICE_ID;
  if (typeof priceId !== "string" || !/^price_[A-Za-z0-9]+$/.test(priceId)) {
    throw Error("STRIPE_SANDBOX_PRICE_REQUIRED");
  }
  const webhookSecret = env.STRIPE_WEBHOOK_SECRET;
  if (typeof webhookSecret !== "string" || !/^whsec_[A-Za-z0-9_]+$/.test(webhookSecret)) {
    throw Error("STRIPE_SANDBOX_WEBHOOK_SECRET_REQUIRED");
  }
  return { origin, stripeKey, priceId, webhookSecret } as const;
}
