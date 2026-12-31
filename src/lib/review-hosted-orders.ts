import "server-only";
import { Buffer } from "node:buffer";
import { confirmedReviewSql, type CheckoutQuery } from "./review-checkout-adapters";
import { requireReviewOrigin } from "./review-origin";

// The server transport accepts only the static statements already used by the
// local orchestration. Neither SQL nor operation names come from a browser.
const operations = new Map([
  ["SELECT * FROM cs_v2.lookup_test_report($1)","lookup"],
  ["SELECT id,snapshot_sha256,checkout_session_id FROM cs_v2.pending_checkout WHERE id=$1","pending"],
  ["SELECT cs_v2.prepare_test_order($1,$2,$3) AS changed","prepare"],
  ["SELECT body,sha256 FROM cs_v2.checkout_snapshot WHERE order_id=$1","snapshot"],
  ["SELECT cs_v2.bind_test_checkout($1,$2) AS changed","bind"],
  ["SELECT cs_v2.record_test_payment($1,$2,$3) AS changed","paid"],
  [confirmedReviewSql,"confirmed"],
  ["SELECT * FROM cs_v2.read_paid_test_snapshot($1)","paid_snapshot"],
  ["SELECT reference,token,pdf,pdf_sha256 FROM cs_v2.reports WHERE order_id=$1","report"],
  ["SELECT * FROM cs_v2.issue_test_report($1,$2,$3,$4,$5,$6,$7::date,$8::date,$9::date,decode($10,'hex'))","issue"],
  ["SELECT * FROM cs_v2.claim_test_delivery($1,$2)","claim"],
  ["SELECT cs_v2.finish_test_delivery($1,$2,$3) AS changed","finish"],
  ["SELECT state FROM cs_v2.delivery WHERE order_id=$1","delivery"],
]);

// Kept separate from the health-only token and any service-role credential.
export function createHostedReviewOrderQuery(env:NodeJS.ProcessEnv=process.env, request:typeof fetch=fetch){
  if(env.VERCEL_ENV!=="preview"||!env.VERCEL_URL)throw Error("REVIEW_PREVIEW_REQUIRED");
  requireReviewOrigin("https://"+env.VERCEL_URL);
  const registry=env.CS_REVIEW_REGISTRY_URL;
  const key=env.CS_REVIEW_REGISTRY_PUBLISHABLE_KEY;
  const token=env.CS_REVIEW_REGISTRY_ORDER_TOKEN;
  if(registry!=="https://ruuyieypopvyxmmylsyy.supabase.co"||!key||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)||!token||!(/^[a-f0-9]{64}$/.test(token)))throw Error("REVIEW_ORDER_REGISTRY_CONFIG");
  const call=async(operation:string,parameters:readonly string[])=>{
    const response=await request(registry+"/rest/v1/rpc/cs_review_orders",{
      method:"POST",headers:{apikey:key,"x-cs-registry-orders":token,"content-type":"application/json"},
      body:JSON.stringify({operation,parameters}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000),
    });
    if(!response.ok){
      const error:unknown=await response.json().catch(()=>null);
      // Do not surface keys, database diagnostic details, or the input snapshot.
      if(operation==="prepare"&&error&&typeof error==="object"&&"message" in error&&error.message==="SNAPSHOT_CONFLICT")throw Error("SNAPSHOT_CONFLICT");
      throw Error("REVIEW_ORDER_REGISTRY_UNAVAILABLE");
    }
    const rows:unknown=await response.json();
    if(!Array.isArray(rows)||rows.length>1)throw Error("REVIEW_ORDER_RESPONSE_INVALID");
    return rows.map((row:unknown)=>{
      if(!row||typeof row!=="object"||Array.isArray(row))throw Error("REVIEW_ORDER_RESPONSE_INVALID");
      const data={...row} as Record<string,unknown>;
      if(operation==="report"||operation==="claim"){
        const encoded=data.pdf_base64;
        if(typeof encoded!=="string"||encoded.length>3_000_000||!/^[A-Za-z0-9+/=\n]+$/.test(encoded))throw Error("REVIEW_ORDER_RESPONSE_INVALID");
        data.pdf=Buffer.from(encoded,"base64");
        delete data.pdf_base64;
      }
      return data;
    });
  };
  const query:CheckoutQuery=async(sql,parameters)=>{
    const operation=operations.get(sql);
    if(!operation)throw Error("REVIEW_ORDER_OPERATION_NOT_ALLOWED");
    return call(operation,parameters);
  };
  query.reserveRender=async(id,digest,token)=>{
    const [row]=await call("reserve_render",[id,digest,token]);
    if(row?.state==="issued"||row?.state==="busy")return row.state;
    if(row?.state!=="reserved")throw Error("RENDER_RESERVATION_INVALID");
    return async()=>{await call("release_render",[id,token]);};
  };
  return Object.assign(query,{
    async progress(id:string){
      const [row]=await call("progress",[id]);
      const state=row?.state;
      if(state==="missing"||state==="waiting"||state==="confirmed"||
         state==="preparing"||state==="ready"||state==="unavailable")return state;
      throw Error("REVIEW_ORDER_PROGRESS_INVALID");
    },
  });
}
