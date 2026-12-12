import "server-only";
import { postgresReviewCheckoutStore, type CheckoutQuery } from "./review-checkout-adapters";
import { beginReviewCheckout, type ReviewStripe } from "./review-checkout-v2";
import { prepareFictionalReviewOrder } from "./review-order-snapshot";

/**
 * Server-only orchestration for the isolated sandbox. The caller must
 * authenticate the test operator and own the random order ID before calling.
 * The ID is stable across retries for one order; no raw assessment goes to Stripe.
 * No hosted routes or real payments are enabled here.
 */
export async function startFictionalReviewCheckout(
  query: CheckoutQuery,
  stripe: ReviewStripe,
  input: {rawAssessment: string; trustedOrderId: string; priceId: string; reviewOrigin: string},
) {
  const order = await prepareFictionalReviewOrder(query, input.rawAssessment, input.trustedOrderId);
  return beginReviewCheckout(postgresReviewCheckoutStore(query), stripe, order.id, input.priceId, input.reviewOrigin);
}
