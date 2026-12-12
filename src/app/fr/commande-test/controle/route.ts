import {hostedReviewWebhookOrigin,reviewOrderTrialOrigin} from "@/lib/review-order-trial-state";
import {createHostedReviewOrderQuery} from "@/lib/review-hosted-orders";
import {createSandboxStripeGateway} from "@/lib/review-checkout-adapters";
export const runtime="nodejs";
export const dynamic="force-dynamic";

// Read-only check of the actual deployed credentials. Never open a checkout,
// write an order, expose a key, or return a customer record.
export async function GET(){
 const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow, noarchive"};
 if(!hostedReviewWebhookOrigin())return new Response(null,{status:404,headers});
 const trialOpen=reviewOrderTrialOrigin()!==null;
 let registry=false, stripe=false;
 try{
  const query=createHostedReviewOrderQuery();
  await query("SELECT id,snapshot_sha256,checkout_session_id FROM cs_v2.pending_checkout WHERE id=$1",["0".repeat(48)]);
  registry=true;
 }catch{/* No exception details or credentials returned. */}
 try{
  const id=process.env.STRIPE_PRICE_ID??"";
  if(!/^price_[A-Za-z0-9]+$/.test(id))throw Error("INVALID_PRICE");
  const price=await createSandboxStripeGateway(process.env.STRIPE_SECRET_KEY).getPrice(id);
  stripe=price.id===id&&price.active&&!price.livemode&&price.currency==="eur"&&price.unit_amount===8900&&price.type==="one_time";
 }catch{/* No exception details or credentials returned. */}
 return Response.json({trialOpen,registry,stripe,ready:trialOpen&&registry&&stripe},{status:trialOpen&&registry&&stripe?200:503,headers});
}
