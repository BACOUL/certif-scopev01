import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import { recalculateOnServer } from "./server-calculation";

export const SNAPSHOT_FORMAT = "CS-B3-REVIEW-SNAPSHOT-1" as const;
export const MAX_SNAPSHOT_BYTES = 512 * 1024;
type CalculationRecord = ReturnType<typeof recalculateOnServer>;
type Snapshot = {
 format: typeof SNAPSHOT_FORMAT;
 purpose: "review_only";
 calculatedAt: string;
 record: CalculationRecord;
};
// JSON canonicalization v1: recursively sorted keys, array order preserved,
// JSON number serialization, UTF-8 bytes. Undefined optional fields omitted
// by the JSON round-trip before hashing. Never change v1 in place.
function canonical(value:unknown):string {
 if(value===null || typeof value==="string" || typeof value==="boolean")return JSON.stringify(value);
 if(typeof value==="number"){
  if(!Number.isFinite(value))throw Error("NONFINITE_SNAPSHOT");
  return JSON.stringify(value);
 }
 if(Array.isArray(value))return "["+value.map(canonical).join(",")+"]";
 if(typeof value==="object"){
  const obj=value as Record<string,unknown>;
  return "{"+Object.keys(obj).sort().map(k=>JSON.stringify(k)+":"+canonical(obj[k])).join(",")+"}";
 }
 throw Error("INVALID_SNAPSHOT_VALUE");
}
function digest(body:string):string {
 return createHash("sha256").update(body,"utf8").digest("hex");
}
// No caller-supplied result, factor, version, date or eligibility accepted.
// Contains private declared data: never expose the body on a public QR URL.
export function createReviewSnapshot(rawAssessment:string){
 const record=recalculateOnServer(rawAssessment);
 const snapshot:Snapshot={format:SNAPSHOT_FORMAT,purpose:"review_only",calculatedAt:new Date().toISOString(),record};
 const body=canonical(JSON.parse(JSON.stringify(snapshot)));
 if(Buffer.byteLength(body,"utf8")>MAX_SNAPSHOT_BYTES)throw Error("SNAPSHOT_TOO_LARGE");
 return {body,sha256:digest(body)};
}
// expectedSha256 MUST come from a trusted independent server-side record,
// not the same untrusted client or storage object as the body. A hash is
// not an electronic signature and does not attest that inputs are true.
export function readReviewSnapshot(body:string,expectedSha256:string):Snapshot {
 if(typeof body!=="string" || Buffer.byteLength(body,"utf8")>MAX_SNAPSHOT_BYTES ||
 typeof expectedSha256!=="string" || !/^[a-f0-9]{64}$/.test(expectedSha256))throw Error("INVALID_SNAPSHOT");
 if(!timingSafeEqual(Buffer.from(digest(body),"hex"),Buffer.from(expectedSha256,"hex")))throw Error("SNAPSHOT_INTEGRITY_FAILURE");
 let parsed:Snapshot;
 try{parsed=JSON.parse(body);}catch{throw Error("INVALID_SNAPSHOT");}
 if(!parsed || parsed.format!==SNAPSHOT_FORMAT || parsed.purpose!=="review_only" ||
 parsed.record?.eligibility?.canPurchase!==false || parsed.record?.calculation?.saleEligible!==false ||
 parsed.record?.calculation?.report?.releaseApproved!==false)throw Error("UNSUPPORTED_SNAPSHOT");
 if(canonical(parsed)!==body)throw Error("NONCANONICAL_SNAPSHOT");
 return parsed;
}
// Arithmetic replay from archived numerical inputs, not today's factors.
// Does not rerun historical coverage/eligibility rules: those are preserved
// verbatim in the snapshot; full historical engine replay remains a release gate.
export function replayReviewArithmetic(body:string,expectedSha256:string){
 const {record:{calculation:c}}=readReviewSnapshot(body,expectedSha256);
 let scope1Kg=0,scope2Kg=0,biogenicKg=0,energyKwh=0;
 for(const line of c.lines){
  const f=line.factor;
  const kg=line.quantity*f.value;
  const bio=line.quantity*f.biogenic;
  const energy=f.energy===null?line.energyKwh:line.quantity*f.energy;
  if(f.scope===1)scope1Kg+=kg;else if(f.scope===2)scope2Kg+=kg;else throw Error("INVALID_ARCHIVED_SCOPE");
  biogenicKg+=bio;energyKwh+=energy;
 }
 const processTCO2e=c.assessment.processEmissions.reduce((sum,p)=>sum+p.grossTCO2e,0);
 scope1Kg+=1000*processTCO2e;
 energyKwh+=c.assessment.thermalPurchases.reduce((sum,p)=>sum+p.quantityKwh,0);
 const replay={scope1T:scope1Kg/1000,scope2LocationT:scope2Kg/1000,totalT:(scope1Kg+scope2Kg)/1000,energyMwh:energyKwh/1000,biogenicCO2T:biogenicKg/1000};
 for(const k of Object.keys(replay) as Array<keyof typeof replay>){
  const v=replay[k],original=c[k];
  if(!Number.isFinite(v)||!Number.isFinite(original)||Math.abs(v-original)>Math.max(1e-9,Math.abs(original)*1e-12))throw Error("ARCHIVED_ARITHMETIC_MISMATCH");
 }
 return {replay,report:c.report,methodology:c.methodology,reviewOnly:true as const};
}
