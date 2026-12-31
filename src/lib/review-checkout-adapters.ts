import Stripe from "stripe";
import type { ReviewCheckoutOrder, ReviewCheckoutStore, ReviewStripe } from "./review-checkout-v2";
import type { ExpectedV2Order } from "./review-payment-v2";

type Row=Record<string,unknown>;
export type CheckoutQuery={
 (sql:string,params:readonly string[]):Promise<readonly Row[]>;
 // Hosted workers reserve the first render in the database. The direct
 // single-process SQL fixture has no external rendering service.
 reserveRender?:(id:string,digest:string,token:string)=>Promise<"busy"|"issued"|(()=>Promise<void>)>;
};
export const confirmedReviewSql="SELECT o.id FROM cs_v2.orders o JOIN cs_v2.pending_checkout p ON p.id=o.id "+
 "WHERE o.id=$1 AND o.checkout_session_id=p.checkout_session_id AND o.snapshot_sha256=p.snapshot_sha256 "+
 "AND o.sku='single' AND o.amount_cents=8900 AND o.currency='eur'";
// Use a trusted dedicated database role. SQL is static and parameters bound.
// This adapter targets only the test schema; no production activation.
export function postgresReviewCheckoutStore(query:CheckoutQuery):ReviewCheckoutStore{
 async function row(id:string){
   const rows=await query("SELECT id,snapshot_sha256,checkout_session_id FROM cs_v2.pending_checkout WHERE id=$1",[id]);
   if(rows.length>1)throw Error("ORDER_INCONSISTENT");
   return rows[0]??null;
 }
 return {
  async findPending(id){
   const r=await row(id);
   if(!r)return null;
   if(r.id!==id||typeof r.snapshot_sha256!=="string"||!/^[a-f0-9]{64}$/.test(r.snapshot_sha256))throw Error("ORDER_INCONSISTENT");
   return {id,snapshotSha256:r.snapshot_sha256,product:"single",environment:"test"} satisfies ReviewCheckoutOrder;
  },
  async bindSession(id,sessionId){
   const rows=await query("SELECT cs_v2.bind_test_checkout($1,$2) AS changed",[id,sessionId]);
   if(rows.length!==1||typeof rows[0].changed!=="boolean")throw Error("SESSION_BIND_FAILED");
  },
  async findExpected(id){
   const r=await row(id);
   if(!r||r.checkout_session_id===null)return null;
   if(r.id!==id||typeof r.checkout_session_id!=="string"||!/^cs_test_[A-Za-z0-9_]+$/.test(r.checkout_session_id))throw Error("ORDER_INCONSISTENT");
   return {id,checkoutSessionId:r.checkout_session_id,product:"single",environment:"test"} satisfies ExpectedV2Order;
  },
  async recordPaid(id,sessionId,snapshotSha256){
   const rows=await query("SELECT cs_v2.record_test_payment($1,$2,$3) AS changed",[id,sessionId,snapshotSha256]);
   if(rows.length!==1||typeof rows[0].changed!=="boolean")throw Error("PAYMENT_RECORD_FAILED");
  },
 };
}
// Reuses the same Stripe SDK as the existing checkout. A separate sandbox
// key and database are required before calling this from a test server.
export function stripeReviewGateway(stripe:Stripe):ReviewStripe{
 return {
  getPrice:id=>stripe.prices.retrieve(id),
  getSession:id=>stripe.checkout.sessions.retrieve(id),
  createSession:(params,options)=>stripe.checkout.sessions.create(params,options),
 };
}


// The future hosted review can use a dedicated Stripe sandbox credential.
// Reject live and public credentials before constructing an SDK client.
function sandboxClient(key: unknown, createClient: (key:string)=>Stripe = value=>new Stripe(value)): Stripe {
 if(typeof key!=="string"||!/^(?:sk|rk)_test_[A-Za-z0-9_]+$/.test(key))throw Error("STRIPE_SANDBOX_CREDENTIAL_REQUIRED");
 return createClient(key);
}

export function createSandboxStripeGateway(key: unknown, createClient?: (key:string)=>Stripe): ReviewStripe {
 return stripeReviewGateway(sandboxClient(key,createClient));
}

export function sandboxInvoiceReader(key:unknown, createClient?: (key:string)=>Stripe){
 const stripe=sandboxClient(key,createClient);
 return {
   session:(id:string)=>stripe.checkout.sessions.retrieve(id),
   invoice:(id:string)=>stripe.invoices.retrieve(id),
 };
}
