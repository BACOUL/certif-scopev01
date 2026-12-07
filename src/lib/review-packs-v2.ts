import "server-only";
import {createHmac,createHash} from "node:crypto";
import {createReportToken} from "./report-verification-v2";
import {createTestCheckoutSession,type ReviewStripe} from "./review-checkout-v2";
import {checkV2Payment,v2PriceCents,type V2Product,type ExpectedV2Order} from "./review-payment-v2";
type Pack=Exclude<V2Product,"single">;
const counts={pack5:5,pack10:10,pack50:50} as const;
const isPack=(x:unknown):x is Pack=>typeof x==="string"&&Object.hasOwn(counts,x);
type Query=(sql:string,params:readonly string[])=>Promise<readonly Record<string,unknown>[]>;
const orderId=(id:string)=>/^[A-Za-z0-9_-]{1,80}$/.test(id);
// Review-only. Stable voucher generation makes retry safe; plaintext keys
// are not stored in the database. Keep the dedicated key secret for all
// outstanding packs. Never reuse historical KEY_SECRET.
export function testPackKeys(id:string,sku:Pack,secret:string){
 if(!orderId(id)||!isPack(sku)||!/^[a-f0-9]{64}$/.test(secret))throw Error("INVALID_PACK_CONFIGURATION");
 return Array.from({length:counts[sku]},(_,i)=>"CS2-TEST-"+createHmac("sha256",Buffer.from(secret,"hex")).update("cs-v2-pack-test:"+id+":"+sku+":"+(i+1)).digest("hex"));
}
export function testPackKeyDigest(key:string){
 if(!/^CS2-TEST-[a-f0-9]{64}$/.test(key))throw Error("INVALID_REVIEW_CREDIT");
 return createHash("sha256").update(key).digest("hex");
}
export async function activatePaidTestPack(query:Query,eventType:string,session:Parameters<typeof checkV2Payment>[1],expected:ExpectedV2Order,secret:string){
 if(!isPack(expected.product)||expected.environment!=="test"||!orderId(expected.id))throw Error("INVALID_TEST_PACK");
 const verified=checkV2Payment(eventType,session,expected);
 if(!verified.accepted)return verified;
 const keys=testPackKeys(expected.id,expected.product,secret),digests=keys.map(testPackKeyDigest);
 const rows=await query("SELECT cs_v2.activate_test_pack($1,$2,$3,$4::integer,ARRAY(SELECT jsonb_array_elements_text($5::jsonb))) AS changed",[expected.id,expected.checkoutSessionId,expected.product,String(v2PriceCents(expected.product)),JSON.stringify(digests)]);
 if(rows.length!==1||typeof rows[0].changed!=="boolean")throw Error("PACK_ACTIVATION_FAILED");
 // Internal result for the delivery worker, never public without authorization.
 return {accepted:true,keys,changed:rows[0].changed} as const;
}
export async function redeemFictionalPackCredit(query:Query,key:string,id:string,snapshotSha256:string){
 if(!/^[a-f0-9]{48}$/.test(id)||!/^[a-f0-9]{64}$/.test(snapshotSha256))throw Error("INVALID_REVIEW_ORDER");
 const rows=await query("SELECT cs_v2.redeem_test_pack_key($1,$2,$3) AS changed",[testPackKeyDigest(key),id,snapshotSha256]);
 if(rows.length!==1||typeof rows[0].changed!=="boolean")throw Error("CREDIT_REDEMPTION_FAILED");
 return {funded:true,changed:rows[0].changed} as const;
}

// Internal sandbox checkout; no customer-facing endpoint is enabled.
export async function prepareTestPack(query:Query,sku:unknown){
 if(!isPack(sku))throw Error("INVALID_PACK");
 const id=createReportToken();
 const rows=await query("INSERT INTO cs_v2.pack_orders(id,sku,amount_cents,credits) VALUES($1,$2,$3::integer,$4::integer) RETURNING id",[id,sku,String(v2PriceCents(sku)),String(counts[sku])]);
 if(rows.length!==1||rows[0].id!==id)throw Error("PACK_ORDER_PERSIST_FAILED");
 return {id,sku};
}
async function readTestPack(query:Query,id:string){
 if(!orderId(id))throw Error("INVALID_PACK_ORDER");
 const rows=await query("SELECT id,sku,amount_cents,credits,checkout_session_id,paid_at FROM cs_v2.pack_orders WHERE id=$1",[id]);
 if(!rows.length)return null;
 const r=rows[0];
 if(rows.length!==1||r.id!==id||!isPack(r.sku)||r.amount_cents!==v2PriceCents(r.sku)||r.credits!==counts[r.sku]||(r.checkout_session_id!==null&&(typeof r.checkout_session_id!=="string"||!/^cs_test_[A-Za-z0-9_]+$/.test(r.checkout_session_id))))throw Error("PACK_ORDER_INCONSISTENT");
 return {id,sku:r.sku,sessionId:r.checkout_session_id as string|null,paid:r.paid_at!==null};
}
export async function beginTestPackCheckout(query:Query,stripe:ReviewStripe,id:string,priceId:string,reviewOrigin:string){
 const p=await readTestPack(query,id);
 if(!p||p.paid)throw Error("PACK_NOT_PENDING");
 return createTestCheckoutSession(stripe,{id:p.id,product:p.sku},priceId,reviewOrigin,async(orderId,sessionId)=>{
   const rows=await query("SELECT cs_v2.bind_test_pack($1,$2) AS changed",[orderId,sessionId]);
   if(rows.length!==1||typeof rows[0].changed!=="boolean")throw Error("PACK_BIND_FAILED");
 },p.sessionId);
}
// Call exclusively after verifying the raw Stripe webhook signature.
export async function recordTestPackPayment(query:Query,eventType:string,session:Parameters<typeof checkV2Payment>[1],secret:string){
 const id=session.metadata?.orderId;
 if(typeof id!=="string"||!orderId(id)||session.livemode||session.metadata?.product!=="certif-scope-v2")return {accepted:false,reason:"NOT_REVIEW_PACK"} as const;
 const p=await readTestPack(query,id);
 if(!p||!p.sessionId)return {accepted:false,reason:"PACK_NOT_FOUND"} as const;
 return activatePaidTestPack(query,eventType,session,{id:p.id,product:p.sku,environment:"test",checkoutSessionId:p.sessionId},secret);
}
