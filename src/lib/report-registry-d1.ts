import { isReportRecord, isReportToken, type ReportVerificationRecord, type ReportRegistry } from "./report-verification-v2";

// Server-only adapter; dedicated D1 database and scoped token, NEVER historical KV.
// No configuration is read from the request. Never expose the credentials or SQL errors.
export type RegistryQuery = (sql:string,params:string[])=>Promise<Record<string,unknown>[]>;
const columns="token, reference, company, siren, period_start AS periodStart, period_end AS periodEnd, issued_date AS issuedDate, status, pdf_sha256 AS pdfSha256";
const select="SELECT "+columns+" FROM v2_reports";
export function createRegistry(query:RegistryQuery):ReportRegistry {
 return {async findByToken(token){
  if(!isReportToken(token))return null;
  const rows=await query(select+" WHERE token=? LIMIT 1",[token]);
  if(rows.length>1)throw Error("REGISTRY_INCONSISTENT");
  return rows[0]??null;
 }};
}
export async function registerV2Report(query:RegistryQuery,orderId:string,record:ReportVerificationRecord){
 if(!/^[a-zA-Z0-9_-]{1,80}$/.test(orderId)||!isReportRecord(record,record.token)||record.status!=="valid")throw Error("INVALID_REPORT");
 // One atomic insert; no read-then-write race, no overwrite. A retry must reuse
 // the same document, token and digest from the persisted issuance job.
 await query("INSERT INTO v2_reports (token,order_id,reference,company,siren,period_start,period_end,issued_date,status,pdf_sha256) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(order_id) DO NOTHING",
 [record.token,orderId,record.reference,record.company,record.siren,record.periodStart,record.periodEnd,record.issuedDate,record.status,record.pdfSha256]);
 const rows=await query(select+" WHERE order_id=? LIMIT 1",[orderId]);
 const saved=rows[0];
 if(rows.length!==1||!isReportRecord(saved,record.token)||Object.keys(record).some(k=>saved[k]!==record[k as keyof ReportVerificationRecord]))throw Error("ISSUANCE_CONFLICT");
 return saved;
}
export async function revokeV2Report(query:RegistryQuery,token:string){
 if(!isReportToken(token))throw Error("INVALID_TOKEN");
 const rows=await query("UPDATE v2_reports SET status='revoked' WHERE token=? AND status='valid' RETURNING token",[token]);
 return rows.length===1;
}
export async function replaceV2Report(query:RegistryQuery,token:string,replacement:string){
 if(!isReportToken(token)||!isReportToken(replacement)||token===replacement)throw Error("INVALID_TOKEN");
 // The new report must already exist, be valid and concern the same entity
 // and reporting period. Atomic conditional update, no public admin endpoint.
 const rows=await query("UPDATE v2_reports SET status='replaced', replaced_by=? WHERE token=? AND status='valid' AND EXISTS (SELECT 1 FROM v2_reports AS n WHERE n.token=? AND n.status='valid' AND n.siren=v2_reports.siren AND n.period_start=v2_reports.period_start AND n.period_end=v2_reports.period_end AND n.issued_date>=v2_reports.issued_date) RETURNING token",[replacement,token,replacement]);
 return rows.length===1;
}
export function dedicatedD1Query(config:{accountId:string;databaseId:string;apiToken:string},fetcher:typeof fetch=fetch):RegistryQuery{
 if(!/^[a-f0-9]{32}$/i.test(config.accountId)||!/^[a-f0-9-]{36}$/i.test(config.databaseId)||!config.apiToken)throw Error("REGISTRY_CONFIGURATION_INVALID");
 const endpoint="https://api.cloudflare.com/client/v4/accounts/"+config.accountId+"/d1/database/"+config.databaseId+"/query";
 return async(sql,params)=>{
  const response=await fetcher(endpoint,{method:"POST",headers:{Authorization:"Bearer "+config.apiToken,"Content-Type":"application/json"},body:JSON.stringify({sql,params}),cache:"no-store",signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error("REGISTRY_UNAVAILABLE");
  const payload=await response.json();
  if(payload?.success!==true||!Array.isArray(payload.result)||payload.result.length!==1||payload.result[0]?.success!==true||!Array.isArray(payload.result[0].results))throw Error("REGISTRY_UNAVAILABLE");
  return payload.result[0].results;
 };
}

// Deployment configuration is intentionally absent from the review project.
// No public input, no automatic fallback to the legacy KV namespace.
export function configuredV2Registry():ReportRegistry | null {
 const accountId=process.env.CS_V2_D1_ACCOUNT_ID;
 const databaseId=process.env.CS_V2_D1_DATABASE_ID;
 const apiToken=process.env.CS_V2_D1_API_TOKEN;
 if(process.env.VERCEL_ENV!=="production"||process.env.VERCEL_PROJECT_ID==="prj_uB8VwMP9wnONmHvVbrTPxyqYXD65"||process.env.CS_V2_REGISTRY_READ_ENABLED!=="1"||!accountId||!databaseId||!apiToken)return null;
 return createRegistry(dedicatedD1Query({accountId,databaseId,apiToken}));
}
