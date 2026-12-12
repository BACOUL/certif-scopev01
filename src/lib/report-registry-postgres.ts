import { isReportToken, type ReportRegistry } from "./report-verification-v2";

// The existing SQL migration exposes a narrow lookup function. The caller
// supplies a dedicated, read-only database connection, not a general admin key.
// No client data is ever substituted into SQL.
export type RegistryReadQuery = (sql:string,params:readonly string[])=>Promise<readonly unknown[]>;
export function createPostgresReportRegistry(query:RegistryReadQuery):ReportRegistry {
 return {async findByToken(token){
   if(!isReportToken(token))return null;
   const rows=await query("SELECT * FROM cs_v2.lookup_test_report($1)",[token]);
   if(rows.length>1)throw Error("REGISTRY_INCONSISTENT");
   return rows[0]??null;
 }};
}
// No production provider or database has been selected/provisioned yet.
// The review page deliberately fails closed until an isolated connection
// and role have passed the transaction, privacy and operational tests.
export function configuredV2Registry():ReportRegistry | null { return null; }
