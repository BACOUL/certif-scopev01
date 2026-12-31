import {createHostedReviewOrderQuery} from "@/lib/review-hosted-orders";
import {createReviewTrialOperation} from "@/lib/review-order-trial";

export const runtime="nodejs";
// Only an authenticated operator can inspect their own synthetic order.
// No public order lookup, provider call or delivery side effect.
export const POST=createReviewTrialOperation(async({orderId})=>{
  const state=await createHostedReviewOrderQuery().progress(orderId);
  return Response.json({state},{headers:{
    "Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow, noarchive",
    "Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff",
  }});
});
