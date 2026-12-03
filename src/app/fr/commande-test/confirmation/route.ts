import {readFile} from "node:fs/promises";
import {join} from "node:path";
import QRCode from "qrcode";
import {hostedReviewWebhookOrigin} from "@/lib/review-order-trial-state";
import {createHostedReviewOrderQuery} from "@/lib/review-hosted-orders";
import {createFictionalReviewCompletion} from "@/lib/review-finish-checkout";
import {createReviewWebhookHttpHandler} from "@/lib/review-webhook-http";
import {renderReviewPdfWithPdfShift} from "@/lib/review-pdfshift";
import {reportingToday} from "@/lib/carbon/period";

export const runtime="nodejs";
export const maxDuration=60;
export async function POST(request:Request){
  const reviewOrigin=hostedReviewWebhookOrigin();
  const sandboxSigningSecret=process.env.STRIPE_REVIEW_WEBHOOK_SECRET;
  const empty=(status:number)=>new Response(null,{status,headers:{"Cache-Control":"no-store"}});
  if(!reviewOrigin||!sandboxSigningSecret)return empty(404);
  try{
    const query=createHostedReviewOrderQuery();
    const logo=(await readFile(join(process.cwd(),"public","logo.png"))).toString("base64");
    const complete=createFictionalReviewCompletion({
      query,sandboxSigningSecret,reviewOrigin,logo,issuedDate:reportingToday(),
      render:renderReviewPdfWithPdfShift,
      makeQr:url=>QRCode.toDataURL(url,{errorCorrectionLevel:"M",margin:2}),
      // In this isolated trial the persisted PDF is released for private
      // download. No provider email, recipient, or real delivery is involved.
      sender:async({idempotencyKey})=>"sandbox-download:"+idempotencyKey,
    });
    return createReviewWebhookHttpHandler(complete)(request);
  }catch{return empty(503);}
}
