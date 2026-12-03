import {createHostedReviewOrderQuery} from "@/lib/review-hosted-orders";
import {matchesReportPdf} from "@/lib/report-verification-v2";
import {createReviewTrialOperation} from "@/lib/review-order-trial";

export const runtime="nodejs";
export const POST=createReviewTrialOperation(async({orderId})=>{
  const query=createHostedReviewOrderQuery();
  const delivery=await query("SELECT state FROM cs_v2.delivery WHERE order_id=$1",[orderId]);
  if(delivery[0]?.state!=="sent")return new Response("Rapport pas encore prêt. Réessayez le téléchargement dans un instant, sans recommencer le paiement.",{
    status:409,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"},
  });
  const [report]=await query("SELECT reference,token,pdf,pdf_sha256 FROM cs_v2.reports WHERE order_id=$1",[orderId]);
  if(!report||typeof report.reference!=="string"||!/^CS-TEST-[A-Z0-9-]{1,40}$/.test(report.reference)||
     !Buffer.isBuffer(report.pdf)||report.pdf.subarray(0,5).toString()!=="%PDF-"||
     typeof report.pdf_sha256!=="string"||!matchesReportPdf(report.pdf,report.pdf_sha256))throw Error("REVIEW_DOWNLOAD_INVALID");
  return new Response(new Uint8Array(report.pdf),{headers:{
    "Content-Type":"application/pdf","Content-Disposition":'attachment; filename="'+report.reference+'.pdf"',
    "Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow, noarchive","X-Content-Type-Options":"nosniff",
  }});
});
