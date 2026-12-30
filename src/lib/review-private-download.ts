import "server-only";
import {postgresReviewCheckoutStore, type CheckoutQuery, type sandboxInvoiceReader} from "./review-checkout-adapters";
import {checkV2Payment, v2PriceCents} from "./review-payment-v2";
import {createPostgresReportRegistry} from "./report-registry-postgres";
import {lookupReport, matchesReportPdf} from "./report-verification-v2";

const headers={
  "Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow, noarchive",
  "Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff",
};
function pending(){
  return new Response("Facture de test indisponible. Réessayez avec le même code sans relancer le paiement.",{
    status:409,headers,
  });
}

// Read only. An invoice delay must not replay payment, issuance or delivery.
export async function privateInvoice(query:CheckoutQuery,id:string,reader:ReturnType<typeof sandboxInvoiceReader>){
  if(!/^[a-f0-9]{48}$/.test(id))return pending();
  const order=await postgresReviewCheckoutStore(query).findExpected(id);
  if(!order)return pending();
  const session=await reader.session(order.checkoutSessionId);
  if(!checkV2Payment("checkout.session.completed",session,order).accepted ||
     typeof session.invoice!=="string"||!/^in_[A-Za-z0-9]+$/.test(session.invoice)||
     typeof session.customer!=="string"||!/^cus_[A-Za-z0-9]+$/.test(session.customer))return pending();
  const bill=await reader.invoice(session.invoice);
  const price=v2PriceCents("single");
  if(bill.id!==session.invoice||bill.livemode!==false||bill.status!=="paid"||
     bill.customer!==session.customer||bill.metadata?.orderId!==id||
     bill.metadata?.product!=="certif-scope-v2"||bill.metadata?.sku!=="single"||
     bill.currency!=="eur"||bill.total!==price||bill.amount_paid!==price||
     bill.amount_remaining!==0||!bill.hosted_invoice_url)return pending();
  const target=new URL(bill.hosted_invoice_url);
  if(target.origin!=="https://invoice.stripe.com"||target.username||target.password||
     !/^\/i\/acct_[A-Za-z0-9]+\/test_[A-Za-z0-9_-]+$/.test(target.pathname))return pending();
  // 303 consumes the original POST locally. Never forward the operator code.
  return new Response(null,{status:303,headers:{...headers,Location:target.href}});
}

export async function readPrivateReport(query:CheckoutQuery,id:string){
  if(!/^[a-f0-9]{48}$/.test(id))throw Error("REVIEW_DOWNLOAD_INVALID");
  const rows=await query("SELECT reference,token,pdf,pdf_sha256 FROM cs_v2.reports WHERE order_id=$1",[id]);
  const report=rows[0];
  if(rows.length!==1||report.reference!=="CS-TEST-"+id.slice(0,24).toUpperCase()||
     !Buffer.isBuffer(report.pdf)||report.pdf.subarray(0,5).toString()!=="%PDF-"||
     typeof report.pdf_sha256!=="string"||!matchesReportPdf(report.pdf,report.pdf_sha256))
    throw Error("REVIEW_DOWNLOAD_INVALID");
  const check=await lookupReport(createPostgresReportRegistry(query),report.token);
  if(check.state!=="found"||check.record.status!=="valid"||
     check.record.reference!==report.reference||check.record.pdfSha256!==report.pdf_sha256)
    throw Error("REVIEW_DOWNLOAD_INVALID");
  return {reference:report.reference,pdfSha256:report.pdf_sha256,pdf:report.pdf};
}

export async function privateReport(query:CheckoutQuery,id:string){
  const report=await readPrivateReport(query,id);
  return new Response(new Uint8Array(report.pdf),{headers:{
    ...headers,"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="'+report.reference+'.pdf"',
  }});
}
