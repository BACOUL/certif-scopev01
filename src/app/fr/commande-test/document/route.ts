import {createHostedReviewOrderQuery} from "@/lib/review-hosted-orders";
import {privateReport} from "@/lib/review-private-download";
import {createReviewTrialOperation} from "@/lib/review-order-trial";
import {createSandboxStripeGateway} from "@/lib/review-checkout-adapters";
import {createFictionalReviewRecovery,ReviewDeliveryPending} from "@/lib/review-finish-checkout";
import {renderReviewPdfWithPdfShift} from "@/lib/review-pdfshift";
import {renderReportQr} from "@/lib/report-qr";
import {REVIEW_LOGO_BASE64} from "@/lib/review-diagnostic-logo";
import {reportingToday} from "@/lib/carbon/period";
import {hostedReviewSender} from "@/lib/review-delivery-v2";

export const runtime="nodejs";
export const maxDuration=60;
export const POST=createReviewTrialOperation(async({orderId,origin})=>{
  const query=createHostedReviewOrderQuery();
  const delivery=await query("SELECT state FROM cs_v2.delivery WHERE order_id=$1",[orderId]);
  // Both states refer to a committed report tied to a paid order. A retry
  // reads that report without contacting Stripe or competing for a mail lease.
  if(delivery.length>1||(delivery.length===1&&delivery[0].state!=="sent"&&delivery[0].state!=="pending"))
    throw Error("REVIEW_DELIVERY_INVALID");
  if(!delivery.length){
    // When the protected preview cannot receive the sandbox webhook, verify
    // the existing private order directly with Stripe. Same issuance and
    // delivery transaction; never start a second payment.
    const recover=createFictionalReviewRecovery({
      query,reviewOrigin:origin,render:renderReviewPdfWithPdfShift,
      makeQr:renderReportQr,logo:REVIEW_LOGO_BASE64,issuedDate:reportingToday(),
      sender:hostedReviewSender(process.env,fetch),
    },createSandboxStripeGateway(process.env.STRIPE_SECRET_KEY));
    try{
      const result=await recover(orderId);
      if(!result.accepted)return new Response("Paiement de test non confirmé. Ne recommencez pas le paiement pour vérifier son état.",{
        status:409,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"},
      });
    }catch(error){
      // A late acknowledgment must not block the first private download either.
      // Keep payment, storage and integrity failures fatal. Re-read the registry below.
      if(!(error instanceof ReviewDeliveryPending))throw error;
    }
  }
  return privateReport(query,orderId);
});
