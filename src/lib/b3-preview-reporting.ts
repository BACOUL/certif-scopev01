// B3 preview display and CSV adapter. The approved PDF source is unchanged.
import { category } from "./carbon/factors";
import type { Calculation } from "./carbon/calculate";
import { simulationCsv as legacySimulationCsv } from "./carbon/export";
import { priorMetrics, type Prior, type Metric } from "./carbon/prior";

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

type Cell = string | number | boolean | null | undefined;
const exportNumber = (value: number) => String(Number(value.toPrecision(15)));

/** The source CSV has a stable schema. Normalize only its numeric measure
 * columns, leaving codes, blanks, quoting and the standalone legacy export
 * unchanged. The splitter keeps quoted semicolons in the same field. */
function normalizeSimulationMeasures(row: string): string {
  const cells = row.split(/;(?=(?:[^"]*"[^"]*")*[^"]*$)/);
  for (const column of [4, 6, 7, 8, 9, 10, 11]) {
    const cell = cells[column];
    if (/^(?:\d+\.\d+|\d+(?:\.\d+)?e[+-]?\d+)$/i.test(cell ?? "")) {
      const n = Number(cell);
      if (Number.isFinite(n)) cells[column] = exportNumber(n);
    }
  }
  return cells.join(";");
}
function csvRow(cells: Cell[]): string {
  return cells.map((cell) => {
    // Keep CSV values numeric and suppress binary floating-point tails in
    // display/export only, with up to 15 significant decimal digits.
    const raw = cell === null || cell === undefined
      ? ""
      : typeof cell === "number" && Number.isFinite(cell)
        ? exportNumber(cell)
        : String(cell);
    // Protect spreadsheet consumers from formula evaluation even if a future
    // code change introduces user-supplied text.
    const safe = /^[\s\u0000-\u001f]*[=+@-]/.test(raw) ? "'" + raw : raw;
    return /[;"\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
  }).join(";");
}


/** Append the B3 indicators to the existing simulation CSV without duplicating
 * the calculation or changing the legacy export itself. That export contains only
 * fixed codes, numbers and dates, never user-supplied text or embedded newlines. */
export function simulationCsv(result:Calculation):string {
 const legacy=legacySimulationCsv(result).replace(/^\uFEFF/,"").trimEnd().split("\r\n");
 const header=legacy.shift()!;
 const datedRows=legacy.map(row=>normalizeSimulationMeasures(row)+";"+csvRow([result.assessment.start,result.assessment.end,null,null,null,null,null,null]));
  const current=currentB3Metrics(result);
  const indicatorRows=priorMetrics.map(key=>{
    const value=current[key];
    const previous=b3Comparison(result.assessment.previous,key,value);
    const unit=key==="scope1"||key==="scope2"?"tCO2e":"MWh";
    const scope=key==="scope1"?"1":key==="scope2"?"2":null;
    return [
      "indicateur_b3",result.assessment.year,null,scope,null,unit,null,
      null,null,null,null,null,null,null,null,result.methodology,"SIMULATION_NON_CERTIFIEE",
      result.assessment.start,result.assessment.end,key,value,value===null?"non_disponible":"declare",
      result.assessment.year-1,previous.value,previous.status,
    ];
  });

 // The screen already shows documented subtotals for incomplete results.
 // Export these on their own rows without filling an unknown B3 total.
 const report=result.report, activities=result.assessment;
 const known=[
  {key:"energy",metric:report.energy,hasData:result.lines.some(line=>category(line.kind)!=="refrigerants")||activities.thermalPurchases.length>0,unit:"MWh",scope:null},
  {key:"scope1",metric:report.scope1,hasData:result.lines.some(line=>line.factor.scope===1)||activities.processEmissions.length>0,unit:"tCO2e",scope:"1"},
  {key:"scope2",metric:report.scope2,hasData:result.lines.some(line=>line.factor.scope===2),unit:"tCO2e",scope:"2"},
  {key:"scopes12",metric:report.total,hasData:result.lines.length>0||activities.processEmissions.length>0,unit:"tCO2e",scope:"1+2"},
 ];
 const subtotals=known.filter(row=>row.hasData&&row.metric.value===null).map(row=>csvRow([
  "sous_total",activities.year,null,row.scope,null,row.unit,null,
  null,null,null,null,null,"partial",null,null,result.methodology,"SOUS_TOTAL_DONNEES_RENSEIGNEES_NON_CERTIFIE",
  activities.start,activities.end,row.key,row.metric.knownSum,"partiel",null,null,null,
 ]));
 return "\uFEFF"+[header+";"+csvRow(["debut_periode","fin_periode","indicateur_b3","valeur_n","statut_n","exercice_n_1","valeur_n_1","statut_n_1"]),...datedRows,...indicatorRows.map(csvRow),...subtotals].join("\r\n")+"\r\n";
}
