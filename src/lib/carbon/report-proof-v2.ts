import { createHash, createPublicKey, sign, verify, type KeyObject } from "node:crypto";
import type { Calculation } from "./calculate";
import { REPORT_TEMPLATE_V2, type ReportV2Context } from "./declaration-report-v2";

// Independent version. Do not modify the historical CS-SB-v1 canonical payload,
// keys or QR routes. No production key lookup, DB write or paid issuance.
export const PROOF_VERSION = "CS-B3-PROOF-REVIEW-1";
const algorithm = "Ed25519" as const;
const hash=(value:string|Buffer)=>createHash("sha256").update(value).digest("hex");
function canonical(value:unknown):string {
 if(value===null||typeof value==="string"||typeof value==="boolean")return JSON.stringify(value);
 if(typeof value==="number"){if(!Number.isFinite(value))throw Error("NONFINITE_VALUE");return JSON.stringify(value);}
 if(Array.isArray(value))return "["+value.map(canonical).join(",")+"]";
 if(typeof value==="object"){
  const obj=value as Record<string,unknown>;
  return "{"+Object.keys(obj).sort().map(k=>JSON.stringify(k)+":"+canonical(obj[k])).join(",")+"}";
 }
 throw Error("INVALID_CANONICAL_VALUE");
}
const keyId=(key:KeyObject)=>hash((key.type==="public"?key:createPublicKey(key)).export({type:"spki",format:"der"})).slice(0,32);
export function createReportContent(c:Calculation,doc:ReportV2Context) {
 if(doc.kind!=="review"||!/^REVIEW-[A-Z0-9-]{1,41}$/.test(doc.reference)||!/^\d{4}-\d{2}-\d{2}$/.test(doc.issuedDate))throw Error("REVIEW_ONLY");
 const a=c.assessment;
 // Bind the numerical and methodological content to a single digest. Raw
 // evidence names, invoices and declarant details are not part of this proof.
 // No raw client data is placed in the QR URL.
 return {version:REPORT_TEMPLATE_V2,purpose:"review_only",issuer:"Certif-Scope",reference:doc.reference,issuedDate:doc.issuedDate,
 entity:{name:a.company,identifier:a.identifier,country:a.country,geography:a.geography??null,year:a.year,start:a.start,end:a.end,boundary:a.boundary},
 methodology:c.methodology,metrics:c.report,energyBreakdown:c.energyBreakdown,biogenicCO2T:c.biogenicCO2T,
 activities:c.lines.map(l=>({kind:l.kind,quantity:l.quantity,unit:l.unit,energyKwh:l.energyKwh,renewableEnergyKwh:l.renewableEnergyKwh??null,quality:l.quality,kgCO2e:l.kgCO2e,factor:{id:l.factor.id,year:l.factor.year,unit:l.factor.unit,value:l.factor.value,scope:l.factor.scope,boundary:l.factor.boundary,source:l.factor.source,version:l.factor.version,retrieved:l.factor.retrieved,selection:l.factor.selection,geography:l.factor.geography}})),
 coverage:{status:c.coverage,missing:c.missing,sources:a.sources,exclusions:a.exclusions,warnings:c.warnings},
 previous:doc.previous??{state:"unavailable"}};
}
type ProofEnvelope = {version:typeof PROOF_VERSION;algorithm:typeof algorithm;purpose:"review_only";reference:string;contentSha256:string;keyId:string};
type ProofToken = ProofEnvelope & {signature:string};
const body=(t:ProofToken):ProofEnvelope=>({version:t.version,algorithm:t.algorithm,purpose:t.purpose,reference:t.reference,contentSha256:t.contentSha256,keyId:t.keyId});
export function createReviewProof(c:Calculation,doc:ReportV2Context,ephemeralPrivateKey:KeyObject){
 if(ephemeralPrivateKey.type!=="private"||ephemeralPrivateKey.asymmetricKeyType!=="ed25519")throw Error("INVALID_REVIEW_KEY");
 const content=createReportContent(c,doc),contentSha256=hash(canonical(content));
 const envelope:ProofEnvelope={version:PROOF_VERSION,algorithm,purpose:"review_only",reference:doc.reference,contentSha256,keyId:keyId(ephemeralPrivateKey)};
 const signature=sign(null,Buffer.from(hash(canonical(envelope)),"hex"),ephemeralPrivateKey).toString("base64url");
 const token=Buffer.from(canonical({...envelope,signature}),"utf8").toString("base64url");
 return {token,contentSha256,reviewOnly:true as const};
}
export function verifyReviewProof(token:string,trustedPublicKey:KeyObject,content?:ReturnType<typeof createReportContent>) {
 // A trusted key is supplied by the verifier, never by the token.
 // A valid envelope proves a signature on a digest, not a particular PDF.
 if(typeof token!=="string"||token.length>4096||!/^[A-Za-z0-9_-]+$/.test(token)||trustedPublicKey.type!=="public"||trustedPublicKey.asymmetricKeyType!=="ed25519")return {status:"invalid" as const};
 try{
  const raw=Buffer.from(token,"base64url");if(raw.toString("base64url")!==token)return {status:"invalid" as const};
  const t=JSON.parse(raw.toString("utf8")) as ProofToken;
  if(!t||Object.keys(t).sort().join(",")!=="algorithm,contentSha256,keyId,purpose,reference,signature,version"||canonical(t)!==raw.toString("utf8")||t.version!==PROOF_VERSION||t.algorithm!==algorithm||t.purpose!=="review_only"||!/^REVIEW-[A-Z0-9-]{1,41}$/.test(t.reference)||!/^[a-f0-9]{64}$/.test(t.contentSha256)||t.keyId!==keyId(trustedPublicKey)||typeof t.signature!=="string"||!/^[A-Za-z0-9_-]{86}$/.test(t.signature))return {status:"invalid" as const};
  const signature=Buffer.from(t.signature,"base64url");
  if(signature.length!==64||signature.toString("base64url")!==t.signature||!verify(null,Buffer.from(hash(canonical(body(t))),"hex"),trustedPublicKey,signature))return {status:"invalid" as const};
  if(content&&hash(canonical(content))!==t.contentSha256)return {status:"content_mismatch" as const};
  return {status:content?"review_content_verified" as const:"review_digest_verified" as const,reference:t.reference,contentSha256:t.contentSha256,reviewOnly:true as const};
 }catch{return {status:"invalid" as const};}
}
