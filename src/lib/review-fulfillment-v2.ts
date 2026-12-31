import "server-only";
import { requireReviewOrigin } from "./review-origin";
import { loadPaidFictionalReviewOrder } from "./review-order-snapshot";
import { createReportToken,pdfSha256,matchesReportPdf } from "./report-verification-v2";
import { renderDeclarationV2 } from "./carbon/declaration-report-v2";
import type { CheckoutQuery } from "./review-checkout-adapters";

export class ReviewRenderPending extends Error {
 constructor(readonly busy:boolean,cause?:unknown){
  super(busy?"REVIEW_RENDER_BUSY":"REVIEW_RENDER_UNAVAILABLE",{cause});
 }
}
type Render=(html:string)=>Promise<Uint8Array>;
type Qr=(url:string)=>Promise<string>;
// Only internal fictional order processing, never a public endpoint.
export async function issuePaidReviewReport(query:CheckoutQuery,render:Render,makeQr:Qr,id:string,logo:string,issuedDate:string,reviewOrigin:string){
 const origin=requireReviewOrigin(reviewOrigin);
 const paid=await loadPaidFictionalReviewOrder(query,id);
 if(!paid)throw Error("PAYMENT_REQUIRED");
 const a=paid.record.calculation.assessment;
 if(a.identifier!=="TEST-ONLY"||!["fr","en","de"].includes(a.locale))throw Error("FICTIONAL_FIXTURE_REQUIRED");
 if(!/^\d{4}-\d{2}-\d{2}$/.test(issuedDate)||new Date(issuedDate).toISOString().slice(0,10)!==issuedDate||issuedDate<a.end)throw Error("INVALID_ISSUE_DATE");
 // If an earlier delivery already committed, reuse those exact bytes.
 // The hash authenticates neither the order nor the reference. A complete
 // row for a different order must fail before returning anything on a retry.
 const reference="CS-TEST-"+id.slice(0,24).toUpperCase();
 const read=async()=>{
  const rows=await query("SELECT reference,token,pdf,pdf_sha256 FROM cs_v2.reports WHERE order_id=$1",[id]);
  if(!rows.length)return null;
  const r=rows[0];
  if(rows.length!==1||r.reference!==reference||typeof r.token!=="string"||!/^[a-f0-9]{48}$/.test(r.token)||!Buffer.isBuffer(r.pdf)||typeof r.pdf_sha256!=="string"||!matchesReportPdf(r.pdf,r.pdf_sha256))throw Error("PERSISTED_REPORT_INVALID");
  return {reference:r.reference,token:r.token,pdf:r.pdf,pdfSha256:r.pdf_sha256};
 };
 const previous=await read();
 if(previous)return previous;
 const token=createReportToken();
 const reservation=await query.reserveRender?.(id,paid.snapshotSha256,token);
 if(reservation==="busy")throw new ReviewRenderPending(true);
 if(reservation==="issued"){
  const saved=await read();
  if(!saved)throw Error("ISSUANCE_COMMIT_MISMATCH");
  return saved;
 }
 let pdf,rows;
 try{
  const qrUrl=origin+"/fr/verify/bilan/?id="+token;
  const qrDataUrl=await makeQr(qrUrl);
  const html=renderDeclarationV2(paid.record.calculation,logo,{kind:"test",reference,issuedDate,qrDataUrl});
  pdf=Buffer.from(await render(html));
  if(pdf.length<2500||pdf.length>20*1024*1024||pdf.subarray(0,5).toString()!=="%PDF-"||(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length!==4)throw Error("INVALID_FOUR_PAGE_PDF");
  rows=await query("SELECT * FROM cs_v2.issue_test_report($1,$2,$3,$4,$5,$6,$7::date,$8::date,$9::date,decode($10,'hex'))",[id,paid.snapshotSha256,token,reference,a.company,"000000000",a.start,a.end,issuedDate,pdf.toString("hex")]);
 }catch(error){
  // A crash or failed cleanup is bounded by the SQL expiry. Never unlock
  // another worker or hide the initial failure from the signed webhook.
  if(reservation){
   await reservation().catch(()=>{});
   throw new ReviewRenderPending(false,error);
  }
  throw error;
 }
 if(rows.length!==1)throw Error("ISSUANCE_FAILED");
 const committed=await read();
 if(!committed||committed.reference!==rows[0].reference||committed.token!==rows[0].token||committed.pdfSha256!==rows[0].pdf_sha256)throw Error("ISSUANCE_COMMIT_MISMATCH");
 // A concurrent worker may have won. Only the committed bytes may be sent.
 if(committed.token===token&&committed.pdfSha256!==pdfSha256(pdf))throw Error("PDF_COMMIT_MISMATCH");
 return committed;
}
