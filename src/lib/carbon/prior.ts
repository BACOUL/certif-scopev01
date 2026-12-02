import type { Calculation } from "./calculate";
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

/** Common B3 display/export contract. The report's totals, not raw subtotals,
 * are the current values. Missing data remain null; declared absences may
 * produce an explicit zero. This does not change arithmetic or sale eligibility. */
export function currentB3Metrics(c:Calculation):Record<Metric,number|null>{
 const r=c.report,s=c.energyBreakdown;
 return {
  energy:r.energy.value,scope1:r.scope1.value,scope2:r.scope2.value,
  electricityRenewable:s.electricity.complete?s.electricity.renewableMwh:null,electricityNonRenewable:s.electricity.complete?s.electricity.nonRenewableMwh:null,electricityTotal:s.electricity.totalComplete?s.electricity.totalMwh:null,
  fuelsRenewable:s.fuels.complete?s.fuels.renewableMwh:null,fuelsNonRenewable:s.fuels.complete?s.fuels.nonRenewableMwh:null,fuelsTotal:s.fuels.totalComplete?s.fuels.totalMwh:null,
  thermalRenewable:s.thermal.complete?s.thermal.renewableMwh:null,thermalNonRenewable:s.thermal.complete?s.thermal.nonRenewableMwh:null,thermalTotal:s.thermal.totalComplete?s.thermal.totalMwh:null,
  energyRenewable:r.energy.value!==null&&s.total.complete?s.total.renewableMwh:null,energyNonRenewable:r.energy.value!==null&&s.total.complete?s.total.nonRenewableMwh:null
 };
}
export function b3Comparison(previous:Prior|undefined,key:Metric,current:number|null){
 const p=previous??{state:"unavailable"};
 if(p.state==="first"||(p.state==="provided"&&p.firstMetrics?.includes(key)))return {value:null,status:"premiere_publication" as const};
 if(p.state!=="provided"||p.values[key]===undefined)return {value:null,status:"non_disponible" as const};
 return {value:p.values[key],status:p.comparable[key]===true&&current!==null?"comparable" as const:"comparabilite_non_etablie" as const};
}
