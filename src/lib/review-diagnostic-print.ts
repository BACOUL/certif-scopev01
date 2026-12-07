import type { Calculation } from "./carbon/calculate";
import { LAUNCH_SOURCE_CANDIDATES } from "./carbon/eligibility";
import { renderDeclarationV2 } from "./carbon/declaration-report-v2";
import { reportingToday } from "./carbon/period";
import { REVIEW_LOGO_BASE64 } from "./review-diagnostic-logo";

// Client-side print preview only: no purchase, persistence, valid QR or issuance.
export function canPreviewDiagnosticDraft(c:Calculation):boolean{
 return c.lines.length>0&&c.report.total.value!==null&&c.report.energy.value!==null&&
  c.assessment.thermalPurchases.length===0&&c.assessment.processEmissions.length===0&&
  c.lines.every(l=>(LAUNCH_SOURCE_CANDIDATES as readonly string[]).includes(l.kind));
}
export function renderDiagnosticDraft(c:Calculation):string{
 if(!canPreviewDiagnosticDraft(c))throw Error("DIAGNOSTIC_DRAFT_UNSUPPORTED");
 // Omit the simulation-only marker in this ephemeral review display copy only.
 // Never change the actual calculation, factor approval, or purchase eligibility.
 const {simulationOnly:_simulationOnly,...assessment}=c.assessment;
 return renderDeclarationV2({...c,assessment},REVIEW_LOGO_BASE64,{kind:"review",reference:"REVIEW-"+assessment.year+"-LOCAL",issuedDate:reportingToday()});
}
