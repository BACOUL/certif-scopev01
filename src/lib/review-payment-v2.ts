// V2 payment boundary. No network calls, no Stripe session creation, no live issuance.
// The caller must validate the provider webhook and retrieve the authoritative order
// from a transactional store. Never construct the expected order from browser input.
export const V2_PRICE_CENTS = Object.freeze({single:8900,pack5:34900,pack10:59000,pack50:245000});
export type V2Product = keyof typeof V2_PRICE_CENTS;
export type ExpectedV2Order = {
  id:string;
  product:V2Product;
  checkoutSessionId:string;
  environment:"test"|"live";
};
type PaymentSession = {
  id?:unknown;
  mode?:unknown;
  livemode?:unknown;
  currency?:unknown;
  amount_total?:unknown;
  payment_status?:unknown;
  status?:unknown;
  client_reference_id?:unknown;
  metadata?:Record<string,unknown>|null;
};
export function v2PriceCents(product: unknown): number {
  if(typeof product!=="string" || !Object.hasOwn(V2_PRICE_CENTS,product)) throw Error("INVALID_PRODUCT");
  return V2_PRICE_CENTS[product as V2Product];
}
// Full-price policy for the reviewed offer; tax, discounts or other currency
// require explicit policy changes, not silent acceptance of unequal totals.
export function checkV2Payment(eventType:unknown,session:PaymentSession,order:ExpectedV2Order) {
  if(eventType!=="checkout.session.completed" && eventType!=="checkout.session.async_payment_succeeded")
    return {accepted:false,reason:"EVENT_NOT_PAYABLE"} as const;
  if(!order || !order.id || !order.checkoutSessionId || !["test","live"].includes(order.environment)) 
    return {accepted:false,reason:"ORDER_NOT_FOUND"} as const;
  if(session.id!==order.checkoutSessionId || session.client_reference_id!==order.id ||
     session.metadata?.product!=="certif-scope-v2" || session.metadata?.orderId!==order.id ||
     session.metadata?.sku!==order.product)
    return {accepted:false,reason:"ORDER_MISMATCH"} as const;
  if(session.livemode!==(order.environment==="live"))
    return {accepted:false,reason:"ENVIRONMENT_MISMATCH"} as const;
  if(session.mode!=="payment" || session.status!=="complete" || session.payment_status!=="paid")
    return {accepted:false,reason:"NOT_PAID"} as const;
  if(session.currency!=="eur" || session.amount_total!==v2PriceCents(order.product))
    return {accepted:false,reason:"PRICE_MISMATCH"} as const;
  return {accepted:true,orderId:order.id,sessionId:order.checkoutSessionId} as const;
}
// A successful validation is not a license to send the PDF twice.
// The durable order/registry transaction must atomically claim this key.
export function v2DeliveryKey(orderId:string) {
  if(!/^[a-zA-Z0-9_-]{1,80}$/.test(orderId)) throw Error("INVALID_ORDER_ID");
  return "cs-v2-delivery:"+orderId;
}
