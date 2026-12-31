import type { Calculation } from "./carbon/calculate";
import { evaluateLaunch } from "./carbon/eligibility";
import { category, SOURCE } from "./carbon/factors";
import { REVIEW_GEOGRAPHY } from "./carbon/period";

// A match permits further review only. Pin the reviewed rows independently of
// the simulator so a data refresh cannot silently expand the order perimeter.
const references = {
  2023: { id: "43273", row: "JF-Ssewkm48XeLYhjMd0C", version: "ADEME-V23.6", value: 0.0394 },
  2024: { id: "43642", row: "4a-V7kBU5QVSOA-uwyHZp", version: "ADEME-API-2026-11-27", value: 0.035 },
} as const;

// Keep this outside the immutable calculations replayed for existing documents.
export function assessOrderScope(result: Calculation) {
  const { assessment, lines } = result;
  const { year } = assessment;
  // Retain every activity (including a documented zero) in the free export.
  if (lines.some(line => ["gas", "diesel_b7", "petrol_e10", "other_fuels"].includes(category(line.kind)))) {
    return "combustion_excluded";
  }
  if (!lines.length || lines.some(line => line.kind !== "electricity") ||
      assessment.thermalPurchases.length || assessment.processEmissions.length ||
      assessment.geography !== REVIEW_GEOGRAPHY || assessment.country !== "FR") return "needs_review";
  if (year === 2025) return "annual_rte_review";
  if (year !== 2023 && year !== 2024) return "year_unavailable";
  if (evaluateLaunch(result).dataStatus !== "launch_candidate") return "needs_review";

  const ref = references[year];
  if (result.methodology !== "CS-ENERGY-1.9.0-REVIEW" || !lines.every(({ factor: f, unit }) =>
    unit === "kWh" && f.unit === unit && f.scope === 2 && f.source === SOURCE &&
    f.year === year && f.geography === REVIEW_GEOGRAPHY && f.selection === "exact_year_candidate" &&
    f.id === ref.id && f.row === ref.row && f.version === ref.version && f.value === ref.value &&
    f.boundary === "Combustion à la centrale" && f.energy === 1 && f.biogenic === 0
  )) return "reference_mismatch";
  return "reference_matched";
}
