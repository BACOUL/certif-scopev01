import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { createRequire } from "node:module";

const buildDir = ".tmp-carbon-engine-check";
const require = createRequire(import.meta.url);

try {
  execFileSync("./node_modules/.bin/tsc", [
    "--target", "ES2022",
    "--module", "commonjs",
    "--moduleResolution", "node",
    "--rootDir", "src/lib",
    "--outDir", buildDir,
    "--esModuleInterop", "--skipLibCheck", "--strict",
    "src/lib/carbon/calculate.ts",
    "src/lib/b3-preview-reporting.ts",
    "src/lib/carbon/declaration-report-v2.ts",
  ], { stdio: "inherit" });
  const { calculate } = require("../" + buildDir + "/carbon/calculate.js");
  const { simulationCsv } = require("../" + buildDir + "/b3-preview-reporting.js");
  const { renderDeclarationV2 } = require("../" + buildDir + "/carbon/declaration-report-v2.js");
  const { CATEGORIES, FACTORS } = require("../" + buildDir + "/carbon/factors.js");
  const near = (actual, expected) =>
    assert.ok(Math.abs(actual - expected) < 1e-9, actual + " != " + expected);
  const base = () => ({
    locale: "fr",
    country: "FR",
    company: "Entreprise Exemple",
    identifier: "000111222",
    year: 2025,
    start: "2025-01-01",
    end: "2025-12-31",
    boundary: "Établissement principal en France",
    declarant: "Service comptabilité",
    exclusions: "",
    confirmed: true,
    sources: Object.fromEntries(CATEGORIES.map((category) => [category, category === "electricity" ? "known" : "not_applicable"])),
    activities: [{
      id: "test-electricity",
      kind: "electricity",
      quantity: 10000,
      unit: "kWh",
      quality: "invoice",
      evidence: "Facture électricité de test",
      renewableEnergyKwh: 4000,
    }],
  });

  const full = calculate(base());
  near(full.scope1T, 0);
  near(full.scope2LocationT, 0.200);
  near(full.totalT, 0.200);
  near(full.energyMwh, 10);
  near(full.energyBreakdown.total.renewableMwh, 4);
  near(full.energyBreakdown.total.nonRenewableMwh, 6);
  assert.equal(full.energyTotalComplete, true);
  assert.equal(full.coverage, "declared_sources_covered");
  assert.ok(full.warnings.includes("RTE_2025_METHOD_REVIEW_REQUIRED"));
  assert.equal(full.lines[0].factor.selection,"annual_rte_candidate");
  assert.equal(full.lines[0].factor.approvedForIssuance,false);
  assert.equal(full.saleEligible,false);
  const old=calculate({...base(),year:2023,start:"2023-01-01",end:"2023-12-31"});
  near(old.scope2LocationT,0.394);
  assert.ok(old.warnings.includes("HISTORICAL_FACTORS"));
  const latestAdeme=calculate({...base(),year:2024,start:"2024-01-01",end:"2024-12-31"});
  near(latestAdeme.scope2LocationT,0.350);
  const example=base();example.activities[0].quantity=1500;delete example.activities[0].renewableEnergyKwh;
  near(calculate(example).scope2LocationT,0.030);

  const unknown = base();
  unknown.sources.gas = "unknown";
  const incomplete = calculate(unknown);
  assert.equal(incomplete.coverage, "partial");
  assert.ok(incomplete.missing.includes("gas"));
  assert.equal(incomplete.energyTotalComplete, false);
  assert.equal(incomplete.energyBreakdown.total.totalComplete, false);
  assert.equal(incomplete.energyBreakdown.total.renewableMwh, null);
  assert.equal(incomplete.saleEligible, false);

  const noLines = base();
  noLines.sources.electricity = "unknown";
  noLines.activities = [];
  const unavailable = calculate(noLines);
  assert.equal(unavailable.lines.length, 0);
  assert.equal(unavailable.saleEligible, false);

  const unsupported = base();
  unsupported.sources.purchased_heat = "known";
  const omitted = calculate(unsupported);
  assert.ok(omitted.missing.includes("purchased_heat"));
  assert.equal(omitted.saleEligible, false);

  // A known thermal reading completes the energy total, not the emissions.
  const heat = base();
  heat.sources.purchased_heat = "known";
  heat.thermalPurchases = [{id:"heat-test",kind:"heat",network:"Réseau test",quantityKwh:5000,evidence:"Facture chaleur test",renewableEnergyKwh:2000}];
  const heatResult = calculate(heat);
  assert.equal(heatResult.report.energy.value, 15);
  assert.equal(heatResult.report.scope1.value, 0);
  assert.equal(heatResult.report.scope2.value, null);
  assert.equal(heatResult.report.total.value, null);
  near(heatResult.report.scope2.knownSum, 0.200);
  assert.equal(heatResult.energyBreakdown.total.renewableMwh, 6);
  assert.equal(heatResult.coverage, "partial");
  assert.ok(!heatResult.missing.includes("purchased_heat"));
  assert.ok(heatResult.warnings.includes("THERMAL_EMISSION_FACTOR_UNAVAILABLE"));
  assert.equal(heatResult.saleEligible, false);
  assert.ok(simulationCsv(heatResult).includes("THERMAL_EMISSION_FACTOR_UNAVAILABLE"));
  const electricOnly = calculate({...base(),activities:base().activities.map(a=>({...a,renewableEnergyKwh:undefined}))});
  assert.equal(electricOnly.report.energy.value,10);
  assert.equal(electricOnly.report.scope1.value,0);
  assert.equal(electricOnly.report.energyMix,null);
  assert.equal(electricOnly.report.total.value,electricOnly.report.scope2.value);

  const fossil = base();
  fossil.sources.gas = "known";
  fossil.sources.diesel_b7 = "known";
  fossil.activities.push(
    { id: "gas", kind: "gas_pcs", quantity: 20000, unit: "kWh PCS", quality: "invoice", evidence: "Gaz test" },
    { id: "diesel", kind: "diesel_b7", quantity: 1000, unit: "L", energyKwh: 10000, quality: "invoice", evidence: "Diesel test" },
  );
  const fossilResult = calculate(fossil);
  near(fossilResult.scope1T, 6.11);
  near(fossilResult.energyMwh, 38);

  const fugitive = base();
  fugitive.sources.refrigerants = "known";
  fugitive.activities.push({
    id: "hfc32", kind: "refrigerant_hfc32", quantity: 0.5,
    unit: "kg", quality: "invoice", evidence: "Rejet HFC-32 documenté",
  });
  near(calculate(fugitive).scope1T, 0.3375);

  const year2026 = base();
  year2026.year = 2026;
  year2026.start = "2026-01-01";
  year2026.end = "2026-10-31";
  const provisional = calculate(year2026);
  assert.equal(provisional.saleEligible, false);
  assert.ok(provisional.warnings.includes("2026_PROVISIONAL"));

  const wrongUnit = base();
  wrongUnit.activities[0].unit = "L";
  assert.throws(() => calculate(wrongUnit));
  const negative = base();
  negative.activities[0].quantity = -1;
  assert.throws(() => calculate(negative));
  const fabricatedZero = base();
  fabricatedZero.activities[0].renewableEnergyKwh = 11000;
  assert.throws(() => calculate(fabricatedZero));
  const duplicate = base();
  duplicate.activities.push({ ...duplicate.activities[0], id: "different-id" });
  assert.throws(() => calculate(duplicate));
  const missingQuantity = base();
  delete missingQuantity.activities[0].quantity;
  assert.throws(() => calculate(missingQuantity));
  const unconfirmed = base();
  unconfirmed.confirmed = false;
  assert.throws(() => calculate(unconfirmed));
  assert.equal(FACTORS.electricity.value, 0.0394);
  assert.equal(FACTORS.refrigerant_hfc32.value, 675);

  const completeCsv = simulationCsv(full);
  const partialCsv = simulationCsv(incomplete);
  const parseCsv = (csv) => csv.replace(/^\uFEFF/, "").trim().split("\r\n").map((line) => line.split(";"));
  const completeRows = parseCsv(completeCsv);
  const partialRows = parseCsv(partialCsv);
  assert.equal(completeRows[0].length, 25);
  assert.ok([...completeRows,...partialRows].every(row=>row.length===25));
  assert.equal(completeRows[1][9], "10", "Full energy total is available when all sources are covered");
  assert.equal(completeRows[1][10], "4");
  assert.equal(completeRows[1][11], "6");
  assert.equal(partialRows[1][8], "10", "Measured subtotal remains traceable");
  assert.equal(partialRows[1][9], "", "Missing source must not become a false company total");
  assert.equal(partialRows[1][12], "partial");
  assert.equal(partialRows[1][13], "gas");
  assert.ok(!completeCsv.includes("Entreprise Exemple"), "No company identity in exported file");
  assert.ok(!completeCsv.includes("Facture électricité de test"), "No entered evidence in exported file");
  assert.ok(completeCsv.includes("RTE_2025_METHOD_REVIEW_REQUIRED"));
  assert.ok(completeCsv.includes("SIMULATION_NON_CERTIFIEE"), "Simulation must be unmistakable");
  // Reproduce the actual user CSV: 12,000 kWh, no renewable split,
  // confirmed absence of other sources, 2025 RTE review factor.
  const userExample=base();
  userExample.activities[0].quantity=12000;
  delete userExample.activities[0].renewableEnergyKwh;
  const userCalculation=calculate(userExample);
  const indicator=(rows,key)=>rows.find(row=>row[0]==="indicateur_b3"&&row[19]===key);
  const userRows=parseCsv(simulationCsv(userCalculation));
  assert.equal(userRows[1][7],"0.24");
  assert.equal(userRows[1][9],"12");
  assert.equal(userRows[1][17],"2025-01-01");
  assert.equal(userRows[1][18],"2025-12-31");
  assert.equal(userRows.filter(row=>row[0]==="indicateur_b3").length,14);
  for(const [key,value] of [["scope1","0"],["scope2","0.24"],["energy","12"],["electricityTotal","12"],["fuelsTotal","0"],["thermalTotal","0"],["energyRenewable",""],["electricityRenewable",""],["electricityNonRenewable",""]]){
   assert.equal(indicator(userRows,key)[20],value,key);
   assert.equal(indicator(userRows,key)[21],value===""?"non_disponible":"declare");
  }
  // Synthetic gas + diesel case: numbers remain numeric, but the B3 export
  // must not expose arithmetic tails from IEEE-754 sums.
  const mixedFixture=base();
  mixedFixture.sources.gas="known";
  mixedFixture.sources.diesel_b7="known";
  mixedFixture.activities.push(
    {id:"fixture-gas",kind:"gas_pcs",quantity:1000,unit:"kWh PCS",quality:"invoice",evidence:"Gaz fictif"},
    {id:"fixture-diesel",kind:"diesel_b7",quantity:700,unit:"L",energyKwh:6930,quality:"invoice",evidence:"Gazole fictif"});
  const mixedCalculation=calculate(mixedFixture);
  near(mixedCalculation.report.scope1.value,1.924);
  const mixedRows=parseCsv(simulationCsv(mixedCalculation));
  assert.equal(indicator(mixedRows,"scope1")[20],"1.924");
  assert.ok(mixedRows.every(row=>row.length===25));
  // Separate regression: the summary and source rows of the earlier
  // 17-column export are reused by the B3 adapter and must be normalized too.
  const sourceFixture=structuredClone(mixedFixture);
  sourceFixture.activities[0].quantity=14000;
  sourceFixture.activities[1].quantity=16000;
  sourceFixture.activities[2].quantity=1500;
  sourceFixture.activities[2].energyKwh=14767.999999999998;
  const sourceRows=parseCsv(simulationCsv(calculate(sourceFixture)));
  const dieselRow=sourceRows.find(row=>row[0]==="detail"&&row[2]==="diesel_b7");
  assert.equal(dieselRow[7],"3.735");
  assert.equal(dieselRow[8],"14.768");
  assert.equal(sourceRows[1][7],"6.911");
  assert.equal(indicator(sourceRows,"scope1")[20],"6.631");
  assert.ok(sourceRows.every(row=>row.length===25));
  assert.equal(indicator(userRows,"scope1")[24],"non_disponible");
  assert.equal(userRows.some(row=>row[0]==="sous_total"),false);
  assert.ok(partialRows.every(row=>row.length===25));
  assert.equal(partialRows.some(row=>row[0]==="sous_total"&&row[19]==="scope1"),false);
  assert.equal(partialRows.find(row=>row[0]==="sous_total"&&row[19]==="energy")?.[20],"10");
  assert.equal(partialRows.find(row=>row[0]==="sous_total"&&row[19]==="scopes12")?.[21],"partiel");
  assert.equal(indicator(partialRows,"scope1")[20],"");
  assert.equal(indicator(partialRows,"fuelsTotal")[20],"");
  assert.equal(indicator(partialRows,"electricityTotal")[20],"10");
  const renewal=calculate({...userExample,previous:{state:"provided",values:{energy:14,scope1:0,scope2:0.4},comparable:{energy:true,scope1:true,scope2:false},firstMetrics:["electricityTotal"]}});
  const priorRows=parseCsv(simulationCsv(renewal));
  // Cross-check the unchanged, approved PDF renderer directly against the CSV.
  const html=renderDeclarationV2(renewal,"AAAA",{kind:"review",reference:"REVIEW-FIXTURE",issuedDate:"2026-12-02"});
  assert.ok(html.includes("Registre des facteurs : RTE et sources associées"));
  assert.ok(html.includes("RTE, Bilan électrique 2025"));
  assert.ok(html.includes("non comparable par défaut au mix lissé ADEME"));
  assert.ok(!html.includes("Registre des facteurs : ADEME Base Carbone"));
  const archived=renderDeclarationV2(calculate({...userExample,year:2024,start:"2024-01-01",end:"2024-12-31"}),"AAAA",{kind:"review",reference:"REVIEW-FIXTURE",issuedDate:"2026-12-02"});
  assert.ok(archived.includes("Registre des facteurs : ADEME Base Carbone"));
  assert.ok(!archived.includes("RTE, Bilan électrique 2025"));
  assert.ok(html.includes("<td>Scope 1 (tCO₂e)</td><td>0,000</td><td>0,000</td>"));
  assert.ok(html.includes("<td>Scope 2 (tCO₂e)</td><td>0,240</td><td>0,400*</td>"));
  assert.ok(html.includes("<td>Total énergie (MWh)</td><td>N/D / N/D / 12,000</td><td>N/D / N/D / 14,000</td>"));
  assert.equal(indicator(priorRows,"scope1")[23],"0");
  assert.equal(indicator(priorRows,"scope1")[24],"comparable");
  assert.equal(indicator(priorRows,"scope2")[24],"comparabilite_non_etablie");
  assert.equal(indicator(priorRows,"electricityTotal")[24],"premiere_publication");
  assert.equal(indicator(priorRows,"energy")[22],"2024");
  assert.equal(indicator(parseCsv(simulationCsv(calculate({...userExample,previous:{state:"first"}}))),"energy")[24],"premiere_publication");
  console.log("Supplier CSV tests passed: energy completeness, renewable split, partial totals and data minimisation.");

  console.log("Supplier engine tests passed: historical factors, scopes 1/2, energy, missing sources, refrigerant, 2026 and invalid inputs.");
} finally {
  rmSync(buildDir, { force: true, recursive: true });
}
