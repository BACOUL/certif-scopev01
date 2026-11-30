import "server-only";
import { createReviewSnapshot, readReviewSnapshot, replayReviewArithmetic } from "./carbon/snapshot";
import { createReportToken } from "./report-verification-v2";

type Query=(sql:string,params:readonly string[])=>Promise<readonly Record<string,unknown>[]>;
const idFormat=/^[a-f0-9]{48}$/;
// Internal test orchestration only. The caller must authorize the operation.
// No checkout or public route is enabled. Never persist real client data here.
export async function prepareFictionalReviewOrder(query:Query,rawAssessment:string){
 const snapshot=createReviewSnapshot(rawAssessment);
 const parsed=readReviewSnapshot(snapshot.body,snapshot.sha256);
 if(parsed.record.calculation.assessment.identifier!=="TEST-ONLY"||parsed.record.calculation.assessment.locale!=="fr")throw Error("FICTIONAL_FIXTURE_REQUIRED");
 if(parsed.record.eligibility.dataStatus!=="launch_candidate")throw Error("INELIGIBLE_FIXTURE");
 replayReviewArithmetic(snapshot.body,snapshot.sha256);
 const id=createReportToken();
 const rows=await query("SELECT cs_v2.prepare_test_order($1,$2,$3) AS changed",[id,snapshot.body,snapshot.sha256]);
 if(rows.length!==1||rows[0].changed!==true)throw Error("SNAPSHOT_PERSIST_FAILED");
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
 if(parsed.record.calculation.assessment.identifier!=="TEST-ONLY"||parsed.record.calculation.assessment.locale!=="fr"||parsed.record.eligibility.dataStatus!=="launch_candidate")throw Error("FICTIONAL_FIXTURE_REQUIRED");
 replayReviewArithmetic(r.body,r.sha256);
 return {record:parsed.record,snapshotSha256:r.sha256};
}
