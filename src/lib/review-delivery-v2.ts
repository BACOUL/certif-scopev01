import { createReportToken, matchesReportPdf } from "./report-verification-v2";
import { v2DeliveryKey } from "./review-payment-v2";
import { hostedReviewWebhookOrigin } from "./review-order-trial-state";

type Claim={reference:string;pdf:Uint8Array;pdfSha256:string;attempts:number};
type Query=(sql:string,params:readonly string[])=>Promise<readonly Record<string,unknown>[]>;
export interface ReviewDeliveryStore {
 claim(orderId:string,claimId:string):Promise<Claim|null>;
 finish(orderId:string,claimId:string,messageId:string):Promise<boolean>;
}
export type ReviewSender=(document:{reference:string;pdf:Uint8Array;idempotencyKey:string})=>Promise<string>;
export function postgresReviewDeliveryStore(query:Query):ReviewDeliveryStore{
 return {
  async claim(orderId,claimId){
   const rows=await query("SELECT * FROM cs_v2.claim_test_delivery($1,$2)",[orderId,claimId]);
   if(!rows.length)return null;
   const r=rows[0];
   if(rows.length!==1||typeof r.reference!=="string"||!/^CS-TEST-[A-Z0-9-]{1,40}$/.test(r.reference)||!Buffer.isBuffer(r.pdf)||typeof r.pdf_sha256!=="string"||typeof r.attempts!=="number"||!Number.isInteger(r.attempts)||r.attempts<1||r.attempts>5)throw Error("DELIVERY_RECORD_INVALID");
   return {reference:r.reference,pdf:r.pdf,pdfSha256:r.pdf_sha256,attempts:r.attempts};
  },
  async finish(orderId,claimId,messageId){
   const rows=await query("SELECT cs_v2.finish_test_delivery($1,$2,$3) AS changed",[orderId,claimId,messageId]);
   if(rows.length!==1||typeof rows[0].changed!=="boolean")throw Error("DELIVERY_ACK_INVALID");
   return rows[0].changed;
  }
 };
}
// Only the persisted PDF can be delivered. Lease expiry allows recovery,
// but the same stable provider key and exact message must be used every time.
export async function deliverReviewReport(store:ReviewDeliveryStore,sender:ReviewSender,orderId:string,expected:Pick<Claim,"reference"|"pdfSha256">){
 const key="review:"+v2DeliveryKey(orderId);
 const claimId=createReportToken();
 const document=await store.claim(orderId,claimId);
 if(!document)return {state:"not_claimed"} as const;
 // Bind the claimed bytes to the document already read for this order.
 if(!expected||document.reference!==expected.reference||document.pdfSha256!==expected.pdfSha256)throw Error("DELIVERY_INTEGRITY_FAILURE");
 if(!/^CS-TEST-[A-Z0-9-]{1,40}$/.test(document.reference)||document.pdf.byteLength<5||document.pdf.byteLength>20*1024*1024||Buffer.from(document.pdf.subarray(0,5)).toString()!=="%PDF-"||!matchesReportPdf(document.pdf,document.pdfSha256))throw Error("DELIVERY_INTEGRITY_FAILURE");
 const messageId=await sender({reference:document.reference,pdf:document.pdf,idempotencyKey:key});
 if(typeof messageId!=="string"||!messageId.trim()||messageId.length>200)throw Error("PROVIDER_ACK_INVALID");
 if(!await store.finish(orderId,claimId,messageId))throw Error("DELIVERY_ACK_LOST");
 return {state:"sent",messageId} as const;
}
// Test-only Resend adapter. The provider test sink is fixed; a customer
// address cannot be passed to it. Caller must inject a review key and transport.
// The existing production Resend webhook is deliberately unchanged.
export function reviewResendSender(apiKey:string,transport:typeof fetch):ReviewSender{
 if(!/^re_[A-Za-z0-9_-]+$/.test(apiKey))throw Error("REVIEW_EMAIL_CONFIG_INVALID");
 return async({reference,pdf,idempotencyKey})=>{
  if(!/^CS-TEST-[A-Z0-9-]{1,40}$/.test(reference)||!idempotencyKey.startsWith("review:cs-v2-delivery:"))throw Error("REVIEW_EMAIL_INVALID");
  const response=await transport("https://api.resend.com/emails",{
    method:"POST",headers:{Authorization:"Bearer "+apiKey,"Content-Type":"application/json","Idempotency-Key":idempotencyKey},
    body:JSON.stringify({from:"Certif-Scope <onboarding@resend.dev>",to:["delivered@resend.dev"],subject:"TEST — Bilan carbone Certif-Scope "+reference,text:"Document fictif de recette. Non valable. Aucun achat réel.",attachments:[{filename:reference+".pdf",content:Buffer.from(pdf).toString("base64") }]}),
    redirect:"error",cache:"no-store",signal:AbortSignal.timeout(15000)
  });
  if(!response.ok)throw Error("REVIEW_EMAIL_PROVIDER_FAILURE");
  const result=await response.json();
  if(typeof result?.id!=="string"||!result.id.trim()||result.id.length>200)throw Error("PROVIDER_ACK_INVALID");
  return result.id;
 };
}

/** Hosted sandbox only. Select the existing email transport explicitly with a
 * dedicated test key. The default retains private download, not email delivery.
 * Use a fresh trial code/order when switching modes; keep the deployment and
 * its delivery configuration fixed for all retries of that order. */
export function hostedReviewSender(env:NodeJS.ProcessEnv,transport:typeof fetch):ReviewSender{
 if(!hostedReviewWebhookOrigin(env))throw Error("REVIEW_EMAIL_CONFIG_INVALID");
 const mode=env.CS_REVIEW_DELIVERY_MODE??"download";
 if(mode==="download")return async({idempotencyKey})=>"sandbox-download:"+idempotencyKey;
 if(mode!=="resend"||!env.CS_REVIEW_RESEND_API_KEY)throw Error("REVIEW_EMAIL_CONFIG_INVALID");
 // Never implicitly fall back to the historical production Resend key.
 return reviewResendSender(env.CS_REVIEW_RESEND_API_KEY,transport);
}
