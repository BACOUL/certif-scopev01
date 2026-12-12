import "server-only";
import { createReviewSnapshot, readReviewSnapshot, replayReviewArithmetic } from "./carbon/snapshot";
import { createReportToken } from "./report-verification-v2";

type Query=(sql:string,params:readonly string[])=>Promise<readonly Record<string,unknown>[]>;
const idFormat=/^[a-f0-9]{48}$/;
// Internal test orchestration only. The caller must authorize the operation.
// No checkout or public route is enabled. Never persist real client data here.
export async function prepareFictionalReviewOrder(query:Query,rawAssessment:string, trustedOrderId?:string){
 if(trustedOrderId!==undefined&&!idFormat.test(trustedOrderId))throw Error("INVALID_ORDER_ID");
 const snapshot=createReviewSnapshot(rawAssessment);
 const parsed=readReviewSnapshot(snapshot.body,snapshot.sha256);
 if(parsed.record.calculation.assessment.identifier!=="TEST-ONLY"||!["fr","en","de"].includes(parsed.record.calculation.assessment.locale))throw Error("FICTIONAL_FIXTURE_REQUIRED");
 if(parsed.record.eligibility.dataStatus!=="launch_candidate")throw Error("INELIGIBLE_FIXTURE");
 replayReviewArithmetic(snapshot.body,snapshot.sha256);
 const id=trustedOrderId??createReportToken();
 let rows;
 try{
  rows=await query("SELECT cs_v2.prepare_test_order($1,$2,$3) AS changed",[id,snapshot.body,snapshot.sha256]);
 }catch(error){
  if(trustedOrderId===undefined||typeof error!=="object"||error===null||!("message" in error)||typeof error.message!=="string"||!error.message.includes("SNAPSHOT_CONFLICT"))throw error;
  // A retry can have a new calculation timestamp. Only the exact same
  // normalized calculation is allowed to reuse the original private snapshot.
  const saved=await query("SELECT body,sha256 FROM cs_v2.checkout_snapshot WHERE order_id=$1",[id]);
  const existing=saved[0];
  if(saved.length!==1||typeof existing.body!=="string"||typeof existing.sha256!=="string")throw error;
  const previous=readReviewSnapshot(existing.body,existing.sha256);
  if(JSON.stringify(previous.record)!==JSON.stringify(parsed.record))throw error;
  replayReviewArithmetic(existing.body,existing.sha256);
  return {id,snapshotSha256:existing.sha256,environment:"test" as const};
 }
 if(rows.length!==1||typeof rows[0].changed!=="boolean"||(!rows[0].changed&&trustedOrderId===undefined))throw Error("SNAPSHOT_PERSIST_FAILED");
 // No raw carbon data returned to browser or Stripe.
 return {id,snapshotSha256:snapshot.sha256,environment:"test" as const};
}
export async function loadPaidFictionalReviewOrder(query:Query,id:string){
 if(!idFormat.test(id))throw Error("INVALID_ORDER_ID");
 const rows=await query("SELECT * FROM cs_v2.read_paid_test_snapshot($1)",[id]);
 if(!rows.length)return null;
 const r=rows[0];
 if(rows.length!==1||typeof r.body!=="string"||typeof r.sha256!=="string")throw Error("SNAPSHOT_INVALID");
 const parsed=readReviewSnapshot(r.body,r.sha256);
 if(parsed.record.calculation.assessment.identifier!=="TEST-ONLY"||!["fr","en","de"].includes(parsed.record.calculation.assessment.locale)||parsed.record.eligibility.dataStatus!=="launch_candidate")throw Error("FICTIONAL_FIXTURE_REQUIRED");
 replayReviewArithmetic(r.body,r.sha256);
 return {record:parsed.record,snapshotSha256:r.sha256};
}
