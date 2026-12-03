import "server-only";
import { postgresReviewCheckoutStore, type CheckoutQuery } from "./review-checkout-adapters";
import { deliverReviewReport, postgresReviewDeliveryStore, type ReviewSender } from "./review-delivery-v2";
import { issuePaidReviewReport } from "./review-fulfillment-v2";
import { requireReviewOrigin } from "./review-origin";
import { createSingleReviewWebhook } from "./review-webhook-v2";

/** Isolated service composition. Does not expose a route or use live settings. */
export function createFictionalReviewCompletion(options: {
  query: CheckoutQuery;
  sandboxSigningSecret: string;
  reviewOrigin: string;
  render: Parameters<typeof issuePaidReviewReport>[1];
  makeQr: Parameters<typeof issuePaidReviewReport>[2];
  logo: string;
  issuedDate: string;
  sender: ReviewSender;
}) {
  const { query, sandboxSigningSecret, render, makeQr, logo, issuedDate, sender } = options;
  const origin = requireReviewOrigin(options.reviewOrigin);
  const verify = createSingleReviewWebhook(sandboxSigningSecret, postgresReviewCheckoutStore(query));
  const delivery = postgresReviewDeliveryStore(query);
  return async (input: Parameters<typeof verify>[0]) => {
    const payment = await verify(input);
    if (!payment.accepted) return payment;
    // Rendering or sending can fail after payment is recorded. Let the caller
    // retry; issuance reuses the saved PDF and delivery uses a stable key.
    const document = await issuePaidReviewReport(query, render, makeQr, payment.orderId, logo, issuedDate, origin);
    const result = await deliverReviewReport(delivery, sender, payment.orderId);
    if (result.state === "sent") return { accepted: true, reference: document.reference, delivery: "sent" } as const;
    const rows = await query("SELECT state FROM cs_v2.delivery WHERE order_id=$1", [payment.orderId]);
    if (rows.length === 1 && rows[0].state === "sent") {
      return { accepted: true, reference: document.reference, delivery: "already_sent" } as const;
    }
    // A held or exhausted lease is not confirmation of delivery. The caller
    // must not acknowledge webhook success for a pending delivery.
    throw Error("REVIEW_DELIVERY_PENDING");
  };
}
