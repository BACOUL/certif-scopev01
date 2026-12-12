import "server-only";
import { recalculateOnServer } from "./server-calculation";
import { renderDeclarationV2, type ReportV2Context } from "./declaration-report-v2";

/**
 * Internal document review only. The same template is used by the public
 * fixed specimen. No payment, storage, signature, verification or issuance.
 * The caller must enforce authorization before supplying declared data.
 */
export function prepareDeclarationReportReview(rawAssessment: string, historicalLogoBase64: string, previous?:ReportV2Context["previous"]) {
 const record = recalculateOnServer(rawAssessment);
 return {
   html: renderDeclarationV2(record.calculation,historicalLogoBase64,{
     kind:"review",reference:"REVIEW-NON-ISSUED",issuedDate:new Date().toISOString().slice(0,10),previous
   }),
   eligibility:record.eligibility,
   reviewOnly:true as const,
   canIssue:false as const
 };
}
