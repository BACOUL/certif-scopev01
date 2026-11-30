import type Stripe from "stripe";
import { checkV2Payment, v2PriceCents, type ExpectedV2Order, type V2Product } from "./review-payment-v2";

export type ReviewCheckoutOrder = {
 id:string;
 snapshotSha256:string;
 product:"single";
 environment:"test";
};
type CatalogPrice = Pick<Stripe.Price,"id"|"active"|"livemode"|"currency"|"unit_amount"|"type">;
type Session = Pick<Stripe.Checkout.Session,"id"|"url"|"livemode"|"mode"|"status"|"currency"|"amount_total"|"payment_status"|"client_reference_id"|"metadata">;
export interface ReviewCheckoutStore {
 // Implement with an immutable order row, persisted before any Stripe call.
 findPending(id:string):Promise<ReviewCheckoutOrder|null>;
 bindSession(id:string,sessionId:string):Promise<void>;
 findExpected(id:string):Promise<ExpectedV2Order|null>;
 recordPaid(id:string,sessionId:string,snapshotSha256:string):Promise<void>;
}
export interface ReviewStripe {
 getPrice(id:string):Promise<CatalogPrice>;
 createSession(params:Stripe.Checkout.SessionCreateParams,options:{idempotencyKey:string}):Promise<Session>;
}
const orderId=(id:unknown):id is string=>typeof id==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(id);
function validateOrder(o:ReviewCheckoutOrder|null,id:string):ReviewCheckoutOrder{
 if(!o||o.id!==id||!orderId(o.id)||o.product!=="single"||o.environment!=="test"||!/^[a-f0-9]{64}$/.test(o.snapshotSha256))throw Error("INVALID_REVIEW_ORDER");
 return o;
}
// No client total, price ID, metadata, callback URL or recipient accepted.
// This is an isolated sandbox contract, not a public endpoint.
export async function beginReviewCheckout(store:ReviewCheckoutStore,stripe:ReviewStripe,id:string,priceId:string,reviewOrigin:string){
 if(!orderId(id))throw Error("INVALID_ORDER_ID");
 const o=validateOrder(await store.findPending(id),id);
 return createTestCheckoutSession(stripe,o,priceId,reviewOrigin,(id,sessionId)=>store.bindSession(id,sessionId));
}
// Shared by single and pack checkouts. The order and binder must originate
// from the trusted store; this function is never a browser endpoint.
export async function createTestCheckoutSession(stripe:ReviewStripe,o:{id:string;product:V2Product},priceId:string,reviewOrigin:string,bind:(id:string,sessionId:string)=>Promise<void>){
 if(!orderId(o.id))throw Error("INVALID_ORDER_ID");
 const origin=new URL(reviewOrigin);
 // No arbitrary redirects: only local CI or the isolated Vercel review deployment.
 const local=origin.protocol==="http:"&&origin.hostname==="127.0.0.1"&&origin.port==="35874";
 const preview=origin.protocol==="https:"&&/^certif-scope-revue-2026-[a-z0-9-]+-jeason1\.vercel\.app$/.test(origin.hostname)&&!origin.port;
 if((!local&&!preview)||origin.username||origin.password||origin.pathname!=="/"||origin.search||origin.hash)throw Error("INVALID_REVIEW_ORIGIN");
 if(!/^price_[A-Za-z0-9]+$/.test(priceId))throw Error("INVALID_PRICE_ID");
 const price=await stripe.getPrice(priceId);
 if(price.id!==priceId||!price.active||price.livemode||price.currency!=="eur"||price.unit_amount!==v2PriceCents(o.product)||price.type!=="one_time")throw Error("INVALID_CATALOG_PRICE");
 const metadata={product:"certif-scope-v2",orderId:o.id,sku:o.product};
 const session=await stripe.createSession({
  mode:"payment",line_items:[{price:price.id,quantity:1}],
  customer_creation:"always",invoice_creation:{enabled:true},
  locale:"fr",client_reference_id:o.id,metadata,
  success_url:origin.origin+"/fr/success/?session_id={CHECKOUT_SESSION_ID}",
  cancel_url:origin.origin+"/fr/generate/",
 },{idempotencyKey:"cs-v2-test-checkout:"+o.id});
 if(session.livemode||!/^cs_test_[A-Za-z0-9_]+$/.test(session.id)||session.mode!=="payment"||session.currency!=="eur"||session.amount_total!==v2PriceCents(o.product)||session.client_reference_id!==o.id||session.metadata?.orderId!==o.id||session.metadata?.product!==metadata.product||session.metadata?.sku!==o.product||!session.url)throw Error("INVALID_CHECKOUT_SESSION");
 const url=new URL(session.url);
 if(url.protocol!=="https:"||url.hostname!=="checkout.stripe.com"||url.username||url.password||url.port)throw Error("INVALID_CHECKOUT_URL");
 await bind(o.id,session.id);
 return {sessionId:session.id,url:session.url};
}
// Invoke only after Stripe SDK constructEvent has verified the raw signed body.
// Reject all live events and foreign products; never invoke legacy fulfillment.
export async function recordReviewPayment(store:ReviewCheckoutStore,eventType:string,session:Session){
 const id=session.metadata?.orderId;
 if(!orderId(id)||session.livemode||session.metadata?.product!=="certif-scope-v2")return {accepted:false,reason:"NOT_REVIEW_PAYMENT"} as const;
 const expected=await store.findExpected(id);
 if(!expected||expected.environment!=="test"||expected.product!=="single")return {accepted:false,reason:"ORDER_NOT_FOUND"} as const;
 const check=checkV2Payment(eventType,session,expected);
 if(!check.accepted)return check;
 const pending=validateOrder(await store.findPending(id),id);
 await store.recordPaid(id,check.sessionId,pending.snapshotSha256);
 return {accepted:true,orderId:id} as const;
}
