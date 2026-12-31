import {createHostedReviewOrderQuery} from "@/lib/review-hosted-orders";
import {createReviewTrialOperation} from "@/lib/review-order-trial";
import {sandboxInvoiceReader} from "@/lib/review-checkout-adapters";
import {privateInvoice} from "@/lib/review-private-download";

export const runtime="nodejs";
const invoice=createReviewTrialOperation(async({orderId})=>
  privateInvoice(createHostedReviewOrderQuery(),orderId,sandboxInvoiceReader(process.env.STRIPE_SECRET_KEY))
);

export async function POST(request:Request){
  const response=await invoice(request);
  // Keep the native POST/303 and its checks. For an explicit fetch, let the
  // browser leave this page only after a verified invoice is available.
  if(response.status!==303||request.headers.get("accept")!=="application/json")return response;
  const headers=new Headers(response.headers);
  const href=headers.get("location");
  headers.delete("location");
  return Response.json({href},{headers});
}
