import "server-only";
import {createHash,createHmac,timingSafeEqual} from "node:crypto";

// No live KV access or migration from this module. The caller must take a
// complete frozen export and preserve it in a separately protected backup.
type Entry={key:string;value:unknown};
export type LegacyCreditRow={digest:string;credits:number;usedCredits:number;expiresAt:string|null;remaining:number;blocked:boolean};
export function legacyCreditDigest(key:string,secret:string):string{
 if(!secret||!/^CS-(?:[0-9A-F]{4}-){4}[0-9A-F]{8}$/.test(key))throw Error("LEGACY_KEY_INVALID");
 const body=key.slice(0,-9),actual=key.slice(-8);
 const expected=createHmac("sha256",secret).update(body).digest("hex").slice(0,8).toUpperCase();
 if(!timingSafeEqual(Buffer.from(actual),Buffer.from(expected)))throw Error("LEGACY_KEY_INVALID");
 return createHash("sha256").update("certif-scope-legacy:"+key).digest("hex");
}
export function legacyCreditRow(entry:Entry,secret:string):LegacyCreditRow{
 const digest=legacyCreditDigest(entry.key,secret);
 if(typeof entry.value!=="object"||!entry.value||Array.isArray(entry.value))throw Error("LEGACY_VALUE_INVALID");
 const v=entry.value as Record<string,unknown>;
 const integer=(n:unknown)=>typeof n==="number"?n:typeof n==="string"&&/^\d+$/.test(n)?Number(n):NaN;
 const credits=integer(v.credits),usedCredits=integer(v.usedCredits);
 if(!Number.isSafeInteger(credits)||credits<1||!Number.isSafeInteger(usedCredits)||usedCredits<0||usedCredits>credits||v.used!==undefined&&typeof v.used!=="boolean")throw Error("LEGACY_BALANCE_INVALID");
 let expiresAt:string|null=null;
 if(v.expiresAt!==undefined&&v.expiresAt!==null&&v.expiresAt!==""){
   if(typeof v.expiresAt!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(v.expiresAt)||!Number.isFinite(Date.parse(v.expiresAt)))throw Error("LEGACY_EXPIRY_INVALID");
   expiresAt=new Date(v.expiresAt).toISOString();
   if(expiresAt!==v.expiresAt&&expiresAt!==v.expiresAt.replace(/Z$/,".000Z"))throw Error("LEGACY_EXPIRY_INVALID");
 }
 const blocked=v.used===true;
 return {digest,credits,usedCredits,expiresAt,remaining:blocked?0:credits-usedCredits,blocked};
}
// Audit uses only hashes and aggregate counts; malformed/duplicate rows block
// the entire import. Never drop, normalize, or silently recreate unknown rights.
export function planLegacyCreditImport(entries:readonly Entry[],secret:string,asOf:string){
 if(!Number.isFinite(Date.parse(asOf)))throw Error("INVALID_AUDIT_DATE");
 const rows:LegacyCreditRow[]=[],seen=new Set<string>();
 let skippedNonCredit=0,invalid=0;
 for(const entry of entries){
  // processed: Stripe session markers are not access keys.
  if(entry.key.startsWith("processed:")){skippedNonCredit++;continue;}
  try{
   const row=legacyCreditRow(entry,secret);
   if(seen.has(row.digest))throw Error("DUPLICATE_KEY");
   seen.add(row.digest);rows.push(row);
  }catch{invalid++;}
 }
 const totals=rows.reduce((t,r)=>({credits:t.credits+r.credits,used:t.used+r.usedCredits,
  remaining:t.remaining+r.remaining,usable:t.usable+(r.expiresAt&&Date.parse(r.expiresAt)<Date.parse(asOf)?0:r.remaining)}),{credits:0,used:0,remaining:0,usable:0});
 return {rows,totals,invalid,skippedNonCredit,canImport:false as const,readyForManualReconciliation:invalid===0};
}
