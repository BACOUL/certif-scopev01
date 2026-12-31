import "server-only";
import { confirmedReviewSql, postgresReviewCheckoutStore, type CheckoutQuery } from "./review-checkout-adapters";
import { reconcileReviewPayment, type ReviewStripe } from "./review-checkout-v2";
import { deliverReviewReport, postgresReviewDeliveryStore, type ReviewSender } from "./review-delivery-v2";
import { issuePaidReviewReport } from "./review-fulfillment-v2";
import { requireReviewOrigin } from "./review-origin";
import { createSingleReviewWebhook } from "./review-webhook-v2";

type CompletionOptions={
  query: CheckoutQuery;
  reviewOrigin: string;
  render: Parameters<typeof issuePaidReviewReport>[1];
  makeQr: Parameters<typeof issuePaidReviewReport>[2];
  logo: string;
  issuedDate: string;
  sender: ReviewSender;
};
// Only errors raised after a verified, committed issue may signal this condition.
// The signed webhook must still fail so the provider can retry delivery.
export class ReviewDeliveryPending extends Error {
  constructor(cause?:unknown){super("REVIEW_DELIVERY_PENDING",{cause});}
}
// Both verified payment paths share exactly the same document/delivery logic.
function createPaidCompletion(options:CompletionOptions){
  const {query,render,makeQr,logo,issuedDate,sender}=options;
  const origin=requireReviewOrigin(options.reviewOrigin);
  const delivery=postgresReviewDeliveryStore(query);
  return async(orderId:string)=>{
    const document=await issuePaidReviewReport(query,render,makeQr,orderId,logo,issuedDate,origin);
    const result=await deliverReviewReport(delivery,async message=>{
      try{return await sender(message);}
      catch(error){throw new ReviewDeliveryPending(error);}
    },orderId,document);
    if(result.state==="sent")return {accepted:true,reference:document.reference,delivery:"sent"} as const;
    const rows=await query("SELECT state FROM cs_v2.delivery WHERE order_id=$1",[orderId]);
    if(rows.length===1&&rows[0].state==="sent")return {accepted:true,reference:document.reference,delivery:"already_sent"} as const;
    throw new ReviewDeliveryPending();
  };
}
/** Existing signed webhook path: no live settings or public issuance. */
export function createFictionalReviewCompletion(options:CompletionOptions&{sandboxSigningSecret:string}){
 const verify=createSingleReviewWebhook(options.sandboxSigningSecret,postgresReviewCheckoutStore(options.query));
 const complete=createPaidCompletion(options);
 return async(input:Parameters<typeof verify>[0])=>{
  const payment=await verify(input);
  if(!payment.accepted)return payment;
  return complete(payment.orderId);
 };
}
/** Private test recovery only, called after the operator code is validated.
 * A previously verified single payment survives a failed render. If there
 * is no such receipt, only the server-side sandbox SDK can confirm payment.
 */
export function createFictionalReviewRecovery(options:CompletionOptions,stripe:Pick<ReviewStripe,"getSession">){
 const store=postgresReviewCheckoutStore(options.query);
 const complete=createPaidCompletion(options);
 return async(orderId:string)=>{
  if(!/^[a-f0-9]{48}$/.test(orderId))throw Error("INVALID_ORDER_ID");
  const receipt=await options.query(confirmedReviewSql,[orderId]);
  if(receipt.length){
   if(receipt.length!==1||receipt[0].id!==orderId)throw Error("INVALID_PAYMENT_RECEIPT");
   // Completion still reloads the immutable snapshot, checks its digest
   // against the paid order and replays the calculation before issuance.
   return complete(orderId);
  }
  const payment=await reconcileReviewPayment(store,stripe,orderId);
  if(!payment.accepted)return payment;
  return complete(payment.orderId);
 };
}
