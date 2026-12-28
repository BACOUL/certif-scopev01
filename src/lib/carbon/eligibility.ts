import type { Calculation } from "./calculate";
import { REVIEW_GEOGRAPHY } from "./period";
import type { SourceKind } from "./factors";

// Proposed launch scope, not an approved registry of emission factors.
// Keep the broader research engine available in the isolated simulator.
export const LAUNCH_SOURCE_CANDIDATES = ["electricity","gas_pcs","gas_pci","diesel_b7","petrol_e10","fuel_oil_pci"] as const satisfies readonly SourceKind[];
export const LAUNCH_POLICY_VERSION = "CS-B3-P0-REVIEW-2";
const launchKinds = new Set<string>(LAUNCH_SOURCE_CANDIDATES);
type DataBlocker = "GEOGRAPHY_UNCONFIRMED"|"PERIOD_NOT_FULL_CALENDAR_YEAR"|"MISSING_REQUIRED_TOTAL"|"DECLARED_EXCLUSIONS"|"SOURCE_OUTSIDE_LAUNCH_SCOPE"|"NO_DOCUMENTED_ACTIVITY"|"ACTIVITY_NOT_DOCUMENTED";
// Direct combustion rows only. See B03 §§17–19. The reporting period is
// validated before selection. A historical reference is not an approval.
export function combustionReview(id: string, end: string) {
 switch (id) {
  case "25775": case "13988": return "ARCHIVED_ROAD_FUEL_FACTOR" as const;
  case "37133": case "37132": return end > "2025-02-28" ? "GAS_FACTOR_VALIDITY_EXPIRED" as const : null;
  case "14085": return "HISTORICAL_HEATING_OIL_FACTOR" as const;
  default: return null;
 }
}
type ReleaseBlocker = NonNullable<ReturnType<typeof combustionReview>>|"FACTORS_NOT_APPROVED"|"HISTORICAL_ELECTRICITY_PROXY"|"RTE_2025_METHOD_REVIEW_REQUIRED"|"METHOD_RELEASE_NOT_APPROVED"|"COMPARATIVE_REVIEW_PENDING"|"SERVER_ISSUANCE_DISABLED";

export function evaluateLaunch(result:Calculation) {
 const a=result.assessment;
 const dataBlockers:DataBlocker[]=[];
 const releaseBlockers:ReleaseBlocker[]=[];
 if(a.geography!==REVIEW_GEOGRAPHY) dataBlockers.push("GEOGRAPHY_UNCONFIRMED");
 // Conservative initial commercial policy, not a legal requirement.
 if(a.start!==a.year+"-01-01" || a.end!==a.year+"-12-31") dataBlockers.push("PERIOD_NOT_FULL_CALENDAR_YEAR");
 if([result.report.energy.value,result.report.scope1.value,result.report.scope2.value].some(v=>v===null||!Number.isFinite(v)||v<0)) dataBlockers.push("MISSING_REQUIRED_TOTAL");
 if(a.exclusions) dataBlockers.push("DECLARED_EXCLUSIONS");
 if(a.thermalPurchases.length || a.processEmissions.length || result.lines.some(l=>!launchKinds.has(l.kind))) dataBlockers.push("SOURCE_OUTSIDE_LAUNCH_SCOPE");
 // Avoid a zero from an entirely empty inventory being mistaken for a
 // documented zero. Explicit zero lines can be reviewed normally.
 if(!result.lines.length) dataBlockers.push("NO_DOCUMENTED_ACTIVITY");
 if(result.lines.some(l=>l.quality!=="invoice")) dataBlockers.push("ACTIVITY_NOT_DOCUMENTED");
 if(result.lines.some(l=>!l.factor.approvedForIssuance)) releaseBlockers.push("FACTORS_NOT_APPROVED");
 for (const line of result.lines) {
  const reason=combustionReview(line.factor.id,a.end);
  if(reason && !releaseBlockers.includes(reason)) releaseBlockers.push(reason);
 }
 if(result.lines.some(l=>l.kind==="electricity"&&l.factor.selection==="historical_demo_only")) releaseBlockers.push("HISTORICAL_ELECTRICITY_PROXY");
 if(result.lines.some(l=>l.kind==="electricity"&&l.factor.selection==="annual_rte_candidate")) releaseBlockers.push("RTE_2025_METHOD_REVIEW_REQUIRED");
 // Never infer approval from a complete simulation. No toggle, client field
 // or environment flag can activate issuance from this research module.
 releaseBlockers.push("METHOD_RELEASE_NOT_APPROVED","COMPARATIVE_REVIEW_PENDING","SERVER_ISSUANCE_DISABLED");
 return {
  policy:LAUNCH_POLICY_VERSION,
  dataStatus:dataBlockers.length?"needs_review" as const:"launch_candidate" as const,
  dataBlockers,releaseBlockers,
  // Optional mix does not independently block the B3 totals.
  renewableSplitAvailable:result.report.energyMix!==null,
  canPurchase:false as const,
 };
}
