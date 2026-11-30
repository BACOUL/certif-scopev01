import "server-only";
import {createHmac,createHash} from "node:crypto";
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
