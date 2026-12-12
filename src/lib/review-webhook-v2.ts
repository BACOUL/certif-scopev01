import "server-only";
import Stripe from "stripe";
import { recordReviewPayment, type ReviewCheckoutStore } from "./review-checkout-v2";

const MAX_EVENT_BYTES = 256 * 1024;
type SignedReviewDelivery = {
  rawBody: string | Buffer;
  signature: string | null;
};

/**
 * Signature and payment gate for the isolated single-report test path.
 * Pass the unmodified body and a separately configured sandbox signing secret.
 * This module mounts no route, sends no email and never falls back to legacy.
 */
export function createSingleReviewWebhook(sandboxSigningSecret: string, store: ReviewCheckoutStore) {
  if (!/^whsec_[A-Za-z0-9_]+$/.test(sandboxSigningSecret)) {
    throw Error("STRIPE_SANDBOX_WEBHOOK_SECRET_REQUIRED");
  }
  // The verifier runs locally; it does not need or use an API credential.
  return async ({ rawBody, signature }: SignedReviewDelivery) => {
    if (!signature || Buffer.byteLength(rawBody) > MAX_EVENT_BYTES) {
      return { accepted: false, reason: "INVALID_WEBHOOK" } as const;
    }
    let event: Stripe.Event;
    try {
      event = Stripe.webhooks.constructEvent(rawBody, signature, sandboxSigningSecret);
    } catch {
      return { accepted: false, reason: "INVALID_WEBHOOK" } as const;
    }
    if (event.livemode !== false) {
      return { accepted: false, reason: "NOT_SANDBOX_EVENT" } as const;
    }
    if (event.type !== "checkout.session.completed" &&
        event.type !== "checkout.session.async_payment_succeeded") {
      return { accepted: false, reason: "EVENT_NOT_PAYABLE" } as const;
    }
    const session = event.data?.object;
    if (session?.object !== "checkout.session" || session.livemode !== false) {
      return { accepted: false, reason: "NOT_REVIEW_SESSION" } as const;
    }
    // A temporary store failure propagates so a future route can ask Stripe to retry.
    return recordReviewPayment(store, event.type, session);
  };
}
