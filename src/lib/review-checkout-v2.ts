import { requireReviewOrigin } from "./review-origin";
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
 getSession(id:string):Promise<Session>;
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
 const existing=await store.findExpected(id);
 if(existing&&(existing.id!==id||existing.product!==o.product||existing.environment!=="test"))throw Error("INVALID_REVIEW_ORDER");
 return createTestCheckoutSession(stripe,o,priceId,reviewOrigin,(id,sessionId)=>store.bindSession(id,sessionId),existing?.checkoutSessionId??null);
}
// Shared by single and pack checkouts. The order and binder must originate
// from the trusted store; this function is never a browser endpoint.
export async function createTestCheckoutSession(stripe:ReviewStripe,o:{id:string;product:V2Product},priceId:string,reviewOrigin:string,bind:(id:string,sessionId:string)=>Promise<void>,existingSessionId:string|null=null){
 if(!orderId(o.id))throw Error("INVALID_ORDER_ID");
 const origin=requireReviewOrigin(reviewOrigin);
 if(!/^price_[A-Za-z0-9]+$/.test(priceId))throw Error("INVALID_PRICE_ID");
 const price=await stripe.getPrice(priceId);
 if(price.id!==priceId||!price.active||price.livemode||price.currency!=="eur"||price.unit_amount!==v2PriceCents(o.product)||price.type!=="one_time")throw Error("INVALID_CATALOG_PRICE");
 const metadata={product:"certif-scope-v2",orderId:o.id,sku:o.product};
 // Stripe may remove idempotency keys after 24 hours. Never create a new
 // session for an order that is already bound, even if its session expired.
 if(existingSessionId!==null&&!/^cs_test_[A-Za-z0-9_]+$/.test(existingSessionId))throw Error("INVALID_CHECKOUT_SESSION");
 const session=existingSessionId!==null?await stripe.getSession(existingSessionId):await stripe.createSession({
  mode:"payment",line_items:[{price:price.id,quantity:1}],
  customer_creation:"always",invoice_creation:{enabled:true,...(o.product==="single"?{invoice_data:{metadata}}:{})},
  locale:"fr",client_reference_id:o.id,metadata,
  // Do not send B3 testers to the historical success page or put a
  // session ID in the return URL. Only the webhook can confirm payment.
  success_url:origin+"/fr/retour-commande-test/",
  cancel_url:origin+"/fr/generate/#simulation-fournisseur",
 },{idempotencyKey:"cs-v2-test-checkout:"+o.id});
 if((existingSessionId!==null&&session.id!==existingSessionId)||session.livemode||!/^cs_test_[A-Za-z0-9_]+$/.test(session.id)||session.mode!=="payment"||session.currency!=="eur"||session.amount_total!==v2PriceCents(o.product)||session.client_reference_id!==o.id||session.metadata?.orderId!==o.id||session.metadata?.product!==metadata.product||session.metadata?.sku!==o.product||!session.url)throw Error("INVALID_CHECKOUT_SESSION");
 if(session.status!=="open"||session.payment_status!=="unpaid")throw Error("CHECKOUT_NOT_OPEN");
 const url=new URL(session.url);
 // Validate the exact provider session before binding it to an order. Both
 // Stripe sandbox checkout paths are supported; no unrelated path or session.
 if(url.origin!=="https://checkout.stripe.com"||url.username||url.password||
    !["/c/pay/","/g/pay/"].some(prefix=>url.pathname===prefix+session.id))throw Error("INVALID_CHECKOUT_URL");
 if(existingSessionId===null)await bind(o.id,session.id);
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

// Operator-authenticated sandbox recovery: retrieve only the session already
// bound to the private order. A browser return or supplied session ID is never
// evidence of payment. Validate the authoritative Stripe response before writes.
export async function reconcileReviewPayment(store:ReviewCheckoutStore,stripe:Pick<ReviewStripe,"getSession">,id:string){
 if(!orderId(id))throw Error("INVALID_ORDER_ID");
 const expected=await store.findExpected(id);
 if(!expected||expected.id!==id||expected.product!=="single"||expected.environment!=="test"||!/^cs_test_[A-Za-z0-9_]+$/.test(expected.checkoutSessionId))return {accepted:false,reason:"ORDER_NOT_FOUND"} as const;
 const session=await stripe.getSession(expected.checkoutSessionId);
 const check=checkV2Payment("checkout.session.completed",session,expected);
 if(!check.accepted)return check;
 return recordReviewPayment(store,"checkout.session.completed",session);
}
