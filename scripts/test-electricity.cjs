// Offline cross-checks. The RTE annual figures and rounding assumptions are
// documented in docs/refonte/ELECTRICITE_2025.md. No live factors or payments.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { load, fixture } = require("./test-candidate-dossiers.cjs");
const { selectReviewFactor } = load("carbon/factors");
const { calculate } = load("carbon/calculate");
const { recalculateOnServer, prepareDeclarationOrder } = load("carbon/server-calculation");
const { reviewDeclarationOrder } = load("b3-order-review");
const { simulationCsv } = load("b3-preview-reporting");
const { renderDeclarationV2 } = load("carbon/declaration-report-v2");
const { createReviewSnapshot, replayReviewArithmetic } = load("carbon/snapshot");
const archive = require("../docs/refonte/evidence/B03_ADEME_PHYSICAL_20261127.json");
const input = (year, kWh = 12000) => fixture(year, "Exemple fictif", kWh, 0);
const run = data => recalculateOnServer(JSON.stringify(data));
const context = { kind: "review", reference: "REVIEW-ENERGY", issuedDate: "2026-12-27" };
function prior(scope2) {
  return { state: "provided", values: { energy: 12, scope1: 0, scope2 },
    comparable: { energy: true, scope1: true, scope2: true } };
}
function indicators(c) {
  const [head, ...rows] = simulationCsv(c).trim().split("\r\n").map(row => row.split(";"));
  assert.equal(head.length, 25);
  assert.ok(rows.every(row => row.length === head.length));
  return Object.fromEntries(rows.filter(r => r[0] === "indicateur_b3").map(r =>
    [r[19], Object.fromEntries(head.map((k, i) => [k, r[i]]))]));
}

for (const [year, id, gramsPerKWh, tonnes] of [
  [2023, "43273", 39.4, 0.4728], [2024, "43642", 35, 0.42],
  [2025, "RTE-BE2025-CONSOMMATION", 20, 0.24],
]) test(year + " — direct electricity, 12 MWh, server, simulation and no sale", () => {
  const data = input(year);
  const { calculation: c, eligibility } = run(data);
  const f = c.lines[0].factor;
  assert.equal(f.id, id);
  assert.equal(f.year, year);
  assert.equal(f.unit, "kWh");
  assert.equal(f.scope, 2);
  assert.equal(f.value, gramsPerKWh / 1000);
  assert.equal(f.approvedForIssuance, false);
  if (year === 2025) {
    assert.equal(f.source, "https://analysesetdonnees.rte-france.com/bilan-electrique-2025/emissions");
    assert.equal(f.version, "RTE-BE2025-REVIEW");
    assert.equal(f.selection, "annual_rte_candidate");
    assert.ok(eligibility.releaseBlockers.includes("RTE_2025_METHOD_REVIEW_REQUIRED"));
    assert.match(simulationCsv(c), /RTE_2025_METHOD_REVIEW_REQUIRED/);
  } else {
    const row = [...archive.references, ...archive.candidates].map(x => x.row).find(r => r._id === f.row);
    assert.equal(row["Identifiant_de_l'élément"], id);
    assert.equal(row.Type_Ligne, "Poste");
    assert.equal(row.Type_poste, "Combustion à la centrale");
    assert.equal(row.Localisation_géographique, "France continentale");
    assert.equal(row.Nom_attribut_français, year + " - mix moyen");
    assert.equal(row.Nom_frontière_français, "consommation");
    assert.equal(row.Unité_français, "kgCO2e/kWh");
    assert.equal(row.Total_poste_non_décomposé, f.value);
    assert.equal(f.selection, "exact_year_candidate");
  }
  assert.equal(c.report.energy.value, 12);
  assert.equal(c.report.scope1.value, 0);
  // The engine keeps unrounded binary doubles. Require the exact decimal
  // result in the CSV and allow only machine precision in memory.
  assert.ok(Math.abs(c.report.scope2.value - tonnes) <= Number.EPSILON * tonnes);
  assert.ok(Math.abs(c.report.total.value - tonnes) <= Number.EPSILON * tonnes);
  assert.equal(12000 * gramsPerKWh / 1e6, tonnes);
  assert.equal(indicators(c).scope2.valeur_n, String(tonnes));
  assert.equal(eligibility.canPurchase, false);
  assert.ok(eligibility.releaseBlockers.includes("FACTORS_NOT_APPROVED"));
  assert.throws(() => prepareDeclarationOrder(JSON.stringify(data)), /ISSUANCE_DISABLED/);
  const anonymous = calculate({ ...data, identifier: "", declarant: "", simulationOnly: true });
  assert.equal(simulationCsv(anonymous), simulationCsv(c));
  assert.equal(anonymous.saleEligible, false);
});

test("RTE published aggregates cannot identify the annual denominator", () => {
  // 9.1 Mt and 446.1 TWh, each assumed rounded to the nearest 0.1.
  // Even the lowest possible ratio is outside the rounding bin of 20.0.
  assert.ok(9050 / 446.15 > 20.05);
  assert.equal((9100 / 446.1).toFixed(1), "20.4");
  // Two distinct sensitivity cases match at one decimal. Neither proves
  // which accounting boundary was used. Never feed these into the engine.
  for (const volume of [446.1 + 8.1, 547.5 - 92.3]) {
    assert.equal((9100 / volume).toFixed(1), "20.0");
  }
});

for (const zone of ["FR-CORSE", "FR-GUADELOUPE", "DE", ""]) {
  test("2025 rejects an unsupported site before calculation or purchase: " + (zone || "empty"), () => {
    const data = { ...input(2025), geography: zone };
    assert.throws(() => selectReviewFactor("electricity", 2025, zone), /UNSUPPORTED_GEOGRAPHY/);
    assert.throws(() => calculate(data));
    assert.throws(() => run(data), /INVALID_ASSESSMENT/);
    assert.throws(() => prepareDeclarationOrder(JSON.stringify(data)), /INVALID_ASSESSMENT/);
  });
}
test("a missing location or a client-supplied factor cannot create a server order", () => {
  const data = input(2025);
  assert.throws(() => run({ ...data, geography: undefined }), /GEOGRAPHY_REQUIRED/);
  assert.throws(() => run({ ...data, country: "DE" }), /INVALID_ASSESSMENT/);
  assert.throws(() => run({ ...data, activities: [{ ...data.activities[0], factor: 0.0196 }] }), /INVALID_ASSESSMENT/);
  assert.throws(() => run({ ...data, total: 0 }), /INVALID_ASSESSMENT/);
  assert.throws(() => run({ ...data, activities: [{ ...data.activities[0], unit: "MWh", quantity: 12 }] }), /INVALID_ASSESSMENT/);
});

for (const [year, last, current] of [[2024, 0.4728, 0.42], [2025, 0.42, 0.24]]) {
  test(year + " — a general checkbox cannot override a change of electricity method", () => {
    const data = { ...input(year), previous: prior(last) };
    const { calculation: c } = run(data);
    const rows = indicators(c);
    assert.equal(rows.scope2.statut_n_1, "comparabilite_non_etablie");
    assert.equal(rows.scope2.valeur_n_1, String(last));
    assert.equal(rows.scope2.valeur_n, String(current));
    assert.equal(rows.energy.statut_n_1, "comparable");
    assert.equal(rows.energy.valeur_n, rows.energy.valeur_n_1);
    assert.equal(rows.scope1.statut_n_1, "comparable");
    assert.equal(c.assessment.previous.comparable.scope2, true, "retain the original declaration");
    const html = renderDeclarationV2(c, "AAAA", context);
    const marker = last.toFixed(3).replace(".", ",") + "*";
    assert.ok(html.includes("<td>" + marker + "</td>"), "PDF must mark the previous value");
    const fallback = renderDeclarationV2(run(input(year)).calculation, "AAAA", { ...context, previous: data.previous });
    assert.ok(fallback.includes("<td>" + marker + "</td>"));
    const snapshot = createReviewSnapshot(JSON.stringify(data));
    replayReviewArithmetic(snapshot.body, snapshot.sha256);
  });
}

test("a partial period cannot confirm an annual comparison", () => {
  const { calculation, eligibility } = run({ ...input(2025), start: "2025-03-01", previous: prior(0.42) });
  assert.ok(eligibility.dataBlockers.includes("PERIOD_NOT_FULL_CALENDAR_YEAR"));
  const rows = indicators(calculation);
  for (const k of ["energy", "scope1", "scope2"]) assert.equal(rows[k].statut_n_1, "comparabilite_non_etablie");
});
test("no carry-over to 2026 or promotion of a historical proxy", () => {
  const { calculation, eligibility } = run({ ...input(2026), end: "2026-01-01", previous: prior(0.24) });
  assert.equal(calculation.lines[0].factor.selection, "historical_demo_only");
  assert.ok(eligibility.releaseBlockers.includes("HISTORICAL_ELECTRICITY_PROXY"));
  assert.equal(eligibility.canPurchase, false);
  assert.equal(indicators(calculation).scope2.statut_n_1, "comparabilite_non_etablie");
});
test("zero, absent prior and first disclosure remain distinct", () => {
  const data = input(2025, 0);
  const zero = indicators(run({ ...data, previous: prior(0) }).calculation).scope2;
  assert.equal(zero.valeur_n, "0");
  assert.equal(zero.valeur_n_1, "0");
  assert.equal(zero.statut_n_1, "comparabilite_non_etablie");
  assert.equal(indicators(run(data).calculation).scope2.statut_n_1, "non_disponible");
  const first = { state: "provided", firstMetrics: ["scope2"], comparable: {}, values: {} };
  assert.equal(indicators(run({ ...data, previous: first }).calculation).scope2.statut_n_1, "premiere_publication");
});
test("sum meter readings before display rounding and do not infer missing energy", () => {
  const data = input(2025, 24);
  data.activities.push({ ...data.activities[0], id: "e2", evidence: "FACTURE-FICTIVE-2" });
  const result = run(data).calculation;
  assert.equal(indicators(result).scope2.valeur_n, "0.00096");
  assert.match(renderDeclarationV2(result, "AAAA", context), /0,001 tCO/);
  const partial = run({ ...data, sources: { ...data.sources, purchased_heat: "unknown" } }).calculation;
  assert.equal(partial.report.scope2.value, null);
  assert.equal(partial.report.total.value, null);
  assert.equal(indicators(partial).scope2.valeur_n, "");
});

test("rounded RTE totals do not determine the weighting of hourly intensities", () => {
  // Hypothesis only: a common annual boundary and a quotient of totals.
  const minTWh = 9050 / 20.05, maxTWh = 9150 / 19.95;
  assert.equal(minTWh.toFixed(2), "451.37");
  assert.equal(maxTWh.toFixed(2), "458.65");
  assert.ok(446.15 < minTWh && minTWh < 454.2 && 455.2 < maxTWh);
  // Countercheck on production, independent of the consumption figure.
  assert.equal((10900 / 547.5).toFixed(2), "19.91");
  assert.ok(10850 / 547.55 > 19.65);
  // Two synthetic hours: identical intensity series, different weights.
  assert.equal((10 + 30) / 2, 20);
  assert.equal((10 * 1 + 30 * 3) / (1 + 3), 25);
});

test("order scope checks all meters, geography, versions and periods independently of issuance", () => {
  const { assessOrderScope } = load("b3-order-scope");
  for (const [year, expected] of [[2023, "reference_matched"], [2024, "reference_matched"],
      [2025, "annual_rte_review"], [2026, "year_unavailable"]]) {
    const d = input(year, 5000);
    d.activities.push({ ...d.activities[0], id: "second", quantity: 7000 });
    assert.throws(() => reviewDeclarationOrder(JSON.stringify(d)), /INVALID_ASSESSMENT/);
    d.activities[1].evidence = "FACTURE-FICTIVE-2";
    const raw = JSON.stringify(d);
    const { orderScope, calculation, eligibility } = reviewDeclarationOrder(raw);
    assert.equal(orderScope, expected);
    assert.equal(eligibility.canPurchase, false);
    assert.throws(() => prepareDeclarationOrder(raw), /ISSUANCE_DISABLED/);
    if (expected !== "reference_matched") continue;
    for (const [key, value] of Object.entries({ id: "other", row: "other", year: 2022,
      geography: "DE", version: "future", source: "other", selection: "historical_demo_only",
      scope: 1, unit: "MWh", value: 0.02, boundary: "other", energy: 0, biogenic: 1 })) {
      const altered = structuredClone(calculation);
      altered.lines[1].factor[key] = value;
      assert.equal(assessOrderScope(altered), "reference_mismatch", key);
    }
    assert.equal(assessOrderScope({ ...calculation, methodology: "future" }), "reference_mismatch");
    for (const change of [{ end: year + "-11-30" }, { exclusions: "Autre site" },
      { sources: { ...d.sources, gas: "unknown" } },
      { activities: [{ ...d.activities[0], quality: "estimate" }] }]) {
      assert.equal(reviewDeclarationOrder(JSON.stringify({ ...d, ...change })).orderScope, "needs_review");
    }
    for (const extra of [{ orderScope: expected }, { canPurchase: true }, { scope3: true },
      { perProduct: true }, { geography: "FR-CORSE" }, { country: "DE" }]) {
      assert.throws(() => reviewDeclarationOrder(JSON.stringify({ ...d, ...extra })), /INVALID_ASSESSMENT/);
    }
  }
});
