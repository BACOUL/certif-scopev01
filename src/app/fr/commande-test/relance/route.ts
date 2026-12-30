import {createHostedReviewOrderQuery} from "@/lib/review-hosted-orders";
import {readPrivateReport} from "@/lib/review-private-download";
import {createReviewTrialOperation} from "@/lib/review-order-trial";
import {deliverReviewReport,hostedReviewSender,postgresReviewDeliveryStore} from "@/lib/review-delivery-v2";

export const runtime="nodejs";

function reply(status:number,text:string){
  return new Response(text,{status,headers:{
    "Content-Type":"text/plain; charset=utf-8","Cache-Control":"private, no-store",
    "X-Robots-Tag":"noindex, nofollow, noarchive","Referrer-Policy":"no-referrer",
  }});
}

// No checkout, Stripe lookup, rendering or client-provided destination.
// A pending row can be claimed only under the existing delivery lease and budget.
export const POST=createReviewTrialOperation(async({orderId})=>{
  if(process.env.CS_REVIEW_DELIVERY_MODE!=="resend")return reply(404,"Relance de test désactivée.");
  const query=createHostedReviewOrderQuery();
  const rows=await query("SELECT state FROM cs_v2.delivery WHERE order_id=$1",[orderId]);
  if(!rows.length)return reply(409,"Téléchargez d’abord le rapport pour vérifier la commande de test.");
  if(rows.length!==1)throw Error("REVIEW_DELIVERY_INVALID");
  if(rows[0].state==="sent")return reply(200,"Livraison déjà traitée. Aucun nouvel envoi.");
  if(rows[0].state!=="pending")throw Error("REVIEW_DELIVERY_INVALID");
  const document=await readPrivateReport(query,orderId);
  const result=await deliverReviewReport(postgresReviewDeliveryStore(query),
    hostedReviewSender(process.env,fetch),orderId,document);
  if(result.state==="not_claimed")
    return reply(409,"Aucun nouvel envoi. Livraison en cours, déjà traitée ou limite de reprise atteinte.");
  return reply(200,"Le service d’envoi a confirmé la prise en charge du courriel de test.");
});
