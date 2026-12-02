import type { Calculation } from "./calculate";
import { currentB3Metrics, b3Comparison, priorMetrics } from "./prior";

/**
 * Non-contractual simulation export only. No identifying company information,
 * evidence text, document signature or order reference is included.
 *
 * Stable machine-readable columns; never substitute known activity subtotals
 * for an unknown enterprise-wide energy total.
 */
type Cell = string | number | boolean | null | undefined;
function csvRow(cells: Cell[]): string {
  return cells.map((cell) => {
    const raw = cell === null || cell === undefined ? "" : String(cell);
    // Protect spreadsheet consumers from formula evaluation even if a future
    // code change introduces user-supplied text.
    const safe = /^[\s\u0000-\u001f]*[=+@-]/.test(raw) ? "'" + raw : raw;
    return /[;"\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
  }).join(";");
}

export function simulationCsv(result: Calculation): string {
  const report = result.report;
  const header = [
    "type_ligne", "exercice", "source", "scope", "quantite", "unite",
    "facteur_kgco2e_unite", "emissions_tco2e", "energie_relevee_mwh",
    "energie_totale_mwh", "energie_renouvelable_mwh",
    "energie_non_renouvelable_mwh", "couverture", "sources_manquantes",
    "version_facteur", "methodologie", "avertissement",
    "debut_periode", "fin_periode", "indicateur_b3", "valeur_n", "statut_n", "exercice_n_1", "valeur_n_1", "statut_n_1",
  ];
  const rows: Cell[][] = [
    [
      "resume", result.assessment.year, "", "1+2", "", "", "",
      report.total.value, result.energyMwh,
      report.energy.value,
      report.energyMix?.renewableMwh, report.energyMix?.nonRenewableMwh, result.coverage,
      result.missing.join("|"), "", result.methodology,
      result.warnings.includes("RTE_2025_METHOD_REVIEW_REQUIRED")?"SIMULATION_NON_CERTIFIEE_RTE_2025_METHODE_A_VALIDER":"SIMULATION_NON_CERTIFIEE_FACTEURS_HISTORIQUES",
    ],
    ...result.lines.map((line): Cell[] => [
      "detail", result.assessment.year, line.kind, line.factor.scope,
      line.quantity, line.unit, line.factor.value, line.kgCO2e / 1000,
      line.energyKwh / 1000, null, null, null, "source_declaree", "",
      line.factor.version, result.methodology, line.factor.selection==="annual_rte_candidate"?"RTE_2025_METHOD_REVIEW_REQUIRED":"FACTEUR_NON_REVALIDE",
    ]),
    ...result.assessment.thermalPurchases.map((line):Cell[]=>[
      "detail_energie",result.assessment.year,line.kind,"2",line.quantityKwh,"kWh",
      null,null,line.quantityKwh/1000,null,null,null,"facteur_indisponible","purchased_heat",
      null,result.methodology,"THERMAL_EMISSION_FACTOR_UNAVAILABLE",
    ]),
    ...result.assessment.processEmissions.map((line):Cell[]=>[
      "detail_procede",result.assessment.year,"processes","1",null,"tCO2e",
      null,line.grossTCO2e,null,null,null,null,"declare_non_verifie","",
      null,result.methodology,"DECLARED_PROCESS_TOTALS_UNVERIFIED_GWP_REVIEW_REQUIRED",
    ]),
  ];
  // Preserve all 17 legacy columns in their original positions.
  // Period is provided on every row; B3 indicators have their own rows
  // so an explicit zero and an unavailable number cannot be confused.
  const datedRows=rows.map(row=>[...row,result.assessment.start,result.assessment.end,null,null,null,null,null,null]);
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
  // BOM makes the UTF-8 French headers readable in common spreadsheet apps.
  return "\uFEFF" + [csvRow(header), ...[...datedRows,...indicatorRows].map(csvRow)].join("\r\n") + "\r\n";
}
