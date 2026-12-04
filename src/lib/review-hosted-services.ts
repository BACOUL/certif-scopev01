import "server-only";
import { readHostedReviewConfig, type ReviewEnvironment } from "./review-hosted-config";
import { createSandboxStripeGateway, type CheckoutQuery } from "./review-checkout-adapters";
import { startFictionalReviewCheckout } from "./review-start-checkout";
import { createFictionalReviewCompletion } from "./review-finish-checkout";

type CompletionOptions = Parameters<typeof createFictionalReviewCompletion>[0];

/**
 * Compose the already tested start/completion pipeline with one validated
 * configuration. The caller must supply a dedicated transactional test
 * connection and authenticated test-operator/order ownership checks.
 * No route is opened here. No production service or recipient is selected.
 */
export function createHostedReviewServices(
  options: Pick<CompletionOptions, "render" | "makeQr" | "logo" | "issuedDate" | "sender"> & { query: CheckoutQuery },
  env: ReviewEnvironment = process.env,
) {
  const config = readHostedReviewConfig(env);
  const gateway = createSandboxStripeGateway(config.stripeKey);
  const completion = createFictionalReviewCompletion({
    ...options,
    sandboxSigningSecret: config.webhookSecret,
    reviewOrigin: config.origin,
  });
  return {
    start(input: { rawAssessment: string; trustedOrderId: string }) {
      return startFictionalReviewCheckout(options.query, gateway, {
        rawAssessment: input.rawAssessment,
        trustedOrderId: input.trustedOrderId,
        priceId: config.priceId,
        reviewOrigin: config.origin,
      });
    },
    complete: completion,
  };
}
