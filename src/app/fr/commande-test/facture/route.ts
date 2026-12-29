import {createHostedReviewOrderQuery} from "@/lib/review-hosted-orders";
import {createReviewTrialOperation} from "@/lib/review-order-trial";
import {sandboxInvoiceReader} from "@/lib/review-checkout-adapters";
import {privateInvoice} from "@/lib/review-private-download";

export const runtime="nodejs";
export const POST=createReviewTrialOperation(async({orderId})=>
  privateInvoice(createHostedReviewOrderQuery(),orderId,sandboxInvoiceReader(process.env.STRIPE_SECRET_KEY))
);
