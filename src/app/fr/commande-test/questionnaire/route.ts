import {createHostedReviewOrderQuery} from "@/lib/review-hosted-orders";
import {createSandboxStripeGateway} from "@/lib/review-checkout-adapters";
import {startFictionalReviewCheckout} from "@/lib/review-start-checkout";
import {createQuestionnaireTrialHandler} from "@/lib/review-order-trial";

export const runtime="nodejs";
export const POST=createQuestionnaireTrialHandler(input=>startFictionalReviewCheckout(
  createHostedReviewOrderQuery(),createSandboxStripeGateway(process.env.STRIPE_SECRET_KEY),input,
));
