import type { Calculation } from "./carbon/calculate";
import { CATEGORIES } from "./carbon/factors";
import { REVIEW_GEOGRAPHY } from "./carbon/period";
import { priorMetrics } from "./carbon/prior";

// No raw text, evidence, identities, line IDs, factors or browser totals.
// Full-calendar, documented synthetic exercises only. The operator's code
// never enters this projection or either fingerprint.
export function trialPayload(a: Calculation["assessment"]): string | null {
  if (a.locale !== "fr" || a.country !== "FR" || a.geography !== REVIEW_GEOGRAPHY ||
      !a.confirmed || a.exclusions || a.thermalPurchases.length || a.processEmissions.length) return null;
  const prior = a.previous;
  const previous = prior?.state === "provided" ? {
    state: prior.state,
    values: Object.fromEntries(priorMetrics.map(k => [k, prior.values[k]])),
    comparable: Object.fromEntries(priorMetrics.map(k => [k, prior.comparable[k]])),
    firstMetrics: prior.firstMetrics ?? [],
  } : prior;
  return JSON.stringify({
    locale: a.locale, country: a.country, geography: a.geography,
    year: a.year, start: a.start, end: a.end, confirmed: a.confirmed, previous,
    sources: Object.fromEntries(CATEGORIES.map(k => [k, a.sources[k]])),
    activities: a.activities.map(line => ({
      kind: line.kind, quantity: line.quantity, unit: line.unit, quality: line.quality,
      energyKwh: line.energyKwh, renewableEnergyKwh: line.renewableEnergyKwh,
      generatedKwh: line.generatedKwh, exportedKwh: line.exportedKwh,
    })),
  });
}

// Independent allowlist of the two reviewed anonymous input/CSV pairs.
// These digests cannot supply the actual readings, which must arrive from
// the form. A changed input, method or CSV requires a new fixture review.
const samples = [
  { company: "Atelier Tamaris", input: "6869c0c82bdbb018a50d2fe3e57a0c4174833fabbdaaa1315e4b6fe4e7d4ae9e", csv: "fdfcbecddb9194356b0ebaf893107489bee49e491a2cee1c20f5a2d6fb57be18" },
  { company: "Bureau Nacre", input: "78f3e09bb4c03d455f52ef41c7069d631779bfd04ca59b0fcc3a9f251a2b7cf0", csv: "c4c51eb177007a885d4c3490c931a983f8c3a266656d9ebf75d5f97dd56713a5" },
] as const;

export function trialSample(input: string, csv: string) {
  return samples.find(s => s.input === input && s.csv === csv);
}
