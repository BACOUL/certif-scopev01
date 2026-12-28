import type { Calculation } from "./calculate";
import { combustionReview } from "./eligibility";

export const priorMetrics = ["energy","scope1","scope2","electricityRenewable","electricityNonRenewable","electricityTotal","fuelsRenewable","fuelsNonRenewable","fuelsTotal","thermalRenewable","thermalNonRenewable","thermalTotal","energyRenewable","energyNonRenewable"] as const;
export type Metric = typeof priorMetrics[number];
export type Prior = { state:"first" } | {state:"unavailable"} | {state:"provided"; values:Partial<Record<Metric,number>>; comparable:Partial<Record<Metric,boolean>>; firstMetrics?:Metric[]};
export function validatePrior(p:Prior){
 if(!p||typeof p!=="object"||Array.isArray(p)||!["first","unavailable","provided"].includes(p.state))throw Error("INVALID_PRIOR");
 if(Object.keys(p).some(k=>!(p.state==="provided"?["state","values","comparable","firstMetrics"]:["state"]).includes(k)))throw Error("INVALID_PRIOR");
 if(p.state!=="provided")return;
 for(const obj of [p.values,p.comparable])if(!obj||typeof obj!=="object"||Array.isArray(obj)||Object.keys(obj).some(k=>!(priorMetrics as readonly string[]).includes(k)))throw Error("INVALID_PRIOR");
 const first=p.firstMetrics??[];
 if(!Array.isArray(first)||new Set(first).size!==first.length||first.some(k=>!priorMetrics.includes(k)))throw Error("INVALID_PRIOR");
 for(const k of priorMetrics){
  const v=p.values[k],comparable=p.comparable[k];
  if(v!==undefined&&(!Number.isFinite(v)||v<0))throw Error("INVALID_PRIOR_VALUE");
  if(comparable!==undefined&&typeof comparable!=="boolean")throw Error("INVALID_PRIOR");
  if(first.includes(k)&&(v!==undefined||comparable===true)||comparable===true&&v===undefined)throw Error("INVALID_PRIOR_CONFLICT");
 }
 for(const [a,b,t] of [["electricityRenewable","electricityNonRenewable","electricityTotal"],["fuelsRenewable","fuelsNonRenewable","fuelsTotal"],["thermalRenewable","thermalNonRenewable","thermalTotal"],["energyRenewable","energyNonRenewable","energy"]] as const){
  const x=p.values[a],y=p.values[b],z=p.values[t];
  if(z!==undefined&&((x!==undefined&&x>z+0.001)||(y!==undefined&&y>z+0.001)||(x!==undefined&&y!==undefined&&Math.abs(x+y-z)>0.001)))throw Error("INVALID_PRIOR_ENERGY_SPLIT");
 }
}

export function isPrior(p:unknown):p is Prior {
 try{validatePrior(p as Prior);return true;}catch{return false;}
}

// N-1 has declared values, but no independently verified factor version or
// period. Keep the declaration intact, including zero and first disclosure.
// A checkbox cannot resolve an unsuitable emissions factor. Do not
// propagate that limitation to the physical energy readings themselves.
// See docs/refonte/ELECTRICITE_2025.md for the two method transitions.
export function comparisonLimit(c: Calculation, key: Metric) {
  const { year, start, end } = c.assessment;
  if (start !== year + "-01-01" || end !== year + "-12-31") return "partial_period";
  if (key === "scope1" && c.lines.some(line => combustionReview(line.factor.id, end))) return "combustion_review";
  if (key !== "scope2") return null;
  const grid = c.lines.find(line => line.kind === "electricity");
  if (!grid) return null;
  const factor = grid.factor;
  if (factor.selection === "historical_demo_only" || factor.year !== year) return "proxy";
  if (factor.selection === "annual_rte_candidate" || factor.id === "43642") return "method_change";
  return null;
}

export function b3Comparison(c: Calculation, key: Metric, current: number | null,
  previous: Prior | undefined = c.assessment.previous) {
  if (previous?.state === "first" || (previous?.state === "provided" && previous.firstMetrics?.includes(key))) {
    return { value: null, status: "premiere_publication" as const };
  }
  if (previous?.state !== "provided" || previous.values[key] === undefined) {
    return { value: null, status: "non_disponible" as const };
  }
  const comparable = previous.comparable[key] === true && current !== null && comparisonLimit(c, key) === null;
  return { value: previous.values[key],
    status: comparable ? "comparable" as const : "comparabilite_non_etablie" as const };
}
