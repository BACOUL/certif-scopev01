// Fixed synthetic readings. No invoice, online API, checkout or external service.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { load, fixture } = require("./test-candidate-dossiers.cjs");
const { calculate } = load("carbon/calculate");
const { recalculateOnServer, prepareDeclarationOrder } = load("carbon/server-calculation");
const { reviewDeclarationOrder } = load("b3-order-review");
const { simulationCsv } = load("b3-preview-reporting");
const legacy = load("carbon/export");
const { renderDeclarationV2 } = load("carbon/declaration-report-v2");
const { REVIEW_LOGO_BASE64 } = load("review-diagnostic-logo");
const archive = require("../docs/refonte/evidence/B03_ADEME_PHYSICAL_20261127.json");
const server = data => recalculateOnServer(JSON.stringify(data));
const context = { kind: "review", reference: "REVIEW-TEST", issuedDate: "2026-12-28" };
const gas = "GAS_FACTOR_VALIDITY_EXPIRED", oil = "HISTORICAL_HEATING_OIL_FACTOR";
const road = "ARCHIVED_ROAD_FUEL_FACTOR";
const cases = {
  // source category, quantity, unit, documented kWh if needed, ADEME ID, kg per unit, source date, warning
  gas_pcs: ["gas", 10000, "kWh PCS", undefined, "37133", 0.181, "28/02/2025", gas],
  gas_pci: ["gas", 9000, "kWh PCI", undefined, "37132", 0.201, "28/02/2025", gas],
  fuel_oil_pci: ["other_fuels", 5000, "kWh PCI", undefined, "14085", 0.272, "déc-17", oil],
  diesel_b7: ["diesel_b7", 100, "L", 1000, "25775", 2.49, "déc-20", road],
  petrol_e10: ["petrol_e10", 100, "L", 900, "13988", 2.19, "déc-20", road],
};
function dossier(kinds, year = 2025) {
  const d = fixture(year, "Bureau Tilleul fictif", 12000, 0);
  d.previous = { state: "provided", values: { energy: 27.5, scope1: 3.331, scope2: 0.42 },
    comparable: { energy: true, scope1: true, scope2: true } };
  for (const kind of kinds) {
    const [category, quantity, unit, energyKwh] = cases[kind];
    d.sources[category] = "known";
    d.activities.push({ id: kind, evidence: "TEST-" + kind, quality: "invoice", kind, quantity, unit, energyKwh });
  }
  return d;
}
function csvRows(c) {
  const [head, ...rows] = simulationCsv(c).trim().split("\r\n").map(l => l.split(";"));
  assert.equal(head.length, 25);
  assert.ok(rows.every(row => row.length === head.length));
  assert.equal(rows.filter(row => row[0] === "indicateur_b3").length, 14);
  return Object.fromEntries(rows.map(row => [row[2] || row[19] || row[0],
    Object.fromEntries(head.map((key, index) => [key, row[index]]))]));
}

for (const [kind, [, , unit, , id, value, validity, warning]] of Object.entries(cases)) {
  test(kind + " — mainland France, direct combustion record and isolated exclusion", () => {
    const d = dossier([kind]);
    const { calculation: c, eligibility: e } = server(d);
    const f = c.lines[1].factor;
    const r = [...archive.references, ...archive.candidates].map(x => x.row).find(x => x._id === f.row);
    assert.equal(r["Identifiant_de_l'élément"], id);
    assert.equal(f.id, id);
    assert.equal(f.scope, 1);
    assert.equal(r.Type_Ligne, "Poste");
    assert.equal(r.Type_poste, "Combustion");
    assert.equal(r.Localisation_géographique, "France continentale");
    assert.equal(r.Période_de_validité, validity);
    assert.equal(f.validity, validity);
    assert.equal(r.Unité_français, "kgCO2e/" + (unit === "L" ? "litre" : unit));
    assert.equal(f.unit, unit);
    assert.equal(r.Total_poste_non_décomposé, value);
    assert.equal(f.value, value);
    assert.equal(f.approvedForIssuance, false);
    assert.equal(e.canPurchase, false);
    for (const code of [gas, oil, road]) assert.equal(e.releaseBlockers.includes(code), code === warning);
    const rows = csvRows(c);
    assert.equal(rows[kind].avertissement, warning);
    assert.equal(rows.scope1.statut_n_1, "comparabilite_non_etablie");
    assert.equal(rows.energy.statut_n_1, "comparable");
    assert.ok(!legacy.simulationCsv(c).includes(warning));
    assert.throws(() => prepareDeclarationOrder(JSON.stringify(d)), /ISSUANCE_DISABLED/);
    d.activities[1].unit = unit === "kWh PCI" ? "kWh PCS" : "kWh PCI";
    assert.throws(() => server(d), /INVALID_ASSESSMENT/);
  });
}

for (const kind of ["gas_pcs", "gas_pci"]) {
  test(kind + " — inclusive source date and no sale even before expiry", () => {
    for (const end of ["2024-12-31", "2025-02-28", "2025-03-01"]) {
      const d = { ...dossier([kind], Number(end.slice(0, 4))), end };
      const { eligibility, calculation } = server(d);
      assert.equal(eligibility.canPurchase, false);
      assert.equal(eligibility.releaseBlockers.includes(gas), end === "2025-03-01");
      assert.equal(csvRows(calculation)[kind].avertissement, end === "2025-03-01" ? gas : "FACTEUR_NON_REVALIDE");
      assert.equal(eligibility.dataBlockers.includes("PERIOD_NOT_FULL_CALENDAR_YEAR"), end !== "2024-12-31");
    }
  });
  test(kind + " — 12 MWh grid, four fuels, independent subtotals and no double conversion", () => {
    const d = dossier([kind, "fuel_oil_pci", "diesel_b7", "petrol_e10"]);
    const { calculation: c, eligibility: e } = server(d);
    const rows = csvRows(c), gasKg = kind === "gas_pcs" ? 1810 : 1809;
    assert.equal(c.lines[1].energyKwh, 9000);
    assert.equal(c.lines[1].kgCO2e, gasKg);
    const direct = (gasKg + 1360 + 249 + 219) / 1000;
    assert.equal(c.report.scope1.value, direct);
    assert.equal(c.report.scope2.value, 0.24);
    assert.equal(c.report.total.value, (gasKg + 2068) / 1000);
    assert.equal(c.report.energy.value, 27.9);
    assert.equal(c.biogenicCO2T.toFixed(7), "0.0307768");
    assert.equal(rows.resume.emissions_tco2e, kind === "gas_pcs" ? "3.878" : "3.877");
    assert.equal(rows.scope1.valeur_n, String(direct));
    assert.equal(rows.scope1.valeur_n_1, "3.331");
    assert.equal(rows.scope1.statut_n_1, "comparabilite_non_etablie");
    assert.equal(c.assessment.previous.comparable.scope1, true);
    assert.equal(rows.scope2.statut_n_1, "comparabilite_non_etablie");
    assert.equal(rows.energy.valeur_n, "27.9");
    assert.equal(rows.fuelsTotal.valeur_n, "15.9");
    assert.equal(rows.energy.statut_n_1, "comparable");
    assert.equal(rows.electricity.avertissement, "RTE_2025_METHOD_REVIEW_REQUIRED");
    for (const code of [gas, oil, road]) assert.equal(e.releaseBlockers.filter(s => s === code).length, 1);
    assert.equal(e.canPurchase, false);
    const anon = calculate({ ...d, identifier: "", declarant: "", simulationOnly: true });
    assert.equal(simulationCsv(anon), simulationCsv(c));
    assert.doesNotMatch(simulationCsv(c), /Tilleul|TEST-|Responsable/);
    assert.throws(() => prepareDeclarationOrder(JSON.stringify(d)), /ISSUANCE_DISABLED/);
    d.activities.reverse();
    assert.equal(csvRows(server(d).calculation).resume.emissions_tco2e, rows.resume.emissions_tco2e);
  });
}

test("no duplicate gas reading, no implicit or implausible server-side road energy", () => {
  const d = dossier(["gas_pcs", "gas_pci"]);
  d.activities[2].evidence = d.activities[1].evidence.toUpperCase();
  assert.throws(() => server(d), /INVALID_ASSESSMENT/);
  for (const kind of ["diesel_b7", "petrol_e10"]) {
    for (const energy of [undefined, 0, 25, 1800]) {
      const bad = dossier([kind]);
      bad.activities[1].energyKwh = energy;
      assert.throws(() => server(bad), /INVALID_ASSESSMENT/);
    }
  }
});

test("incomplete scope 1 stays unavailable, even with zero declared for the prior period", () => {
  const d = dossier(["fuel_oil_pci"]);
  d.sources.gas = "unknown";
  d.previous.values.scope1 = 0;
  const { calculation, eligibility } = server(d);
  assert.ok(eligibility.dataBlockers.includes("MISSING_REQUIRED_TOTAL"));
  assert.equal(calculation.report.total.value, null);
  const csv = simulationCsv(calculation);
  assert.match(csv, /;scope1;;non_disponible;2024;0;comparabilite_non_etablie/m);
  assert.match(csv, /;scope1;1\.36;partiel;/m);
});

for (const [locale, terms] of Object.entries({
  fr: ["Vente exclue", "Gaz hors validité", "Fioul historique", "Facteur routier archivé", "3,331*", "3,878 tCO₂e"],
  en: ["Sale disabled", "Gas validity ended", "Historical heating oil", "Archived road fuel", "3.331*", "3.878 tCO₂e"],
  de: ["Kein Verkauf", "Gas gültig bis", "Historischer Heizölfaktor", "Kraftstofffaktor archiviert", "3,331*", "3,878 tCO₂e"],
})) test("review " + locale + " — exact warnings, previous values qualified and four pages", () => {
  const d = dossier(["gas_pcs", "fuel_oil_pci", "diesel_b7", "petrol_e10"]);
  const html = renderDeclarationV2(server({ ...d, locale }).calculation, REVIEW_LOGO_BASE64, context);
  assert.equal(html.match(/<section class="page page-/g).length, 4);
  for (const s of [...terms, "37133 / 2022", "14085 / 2017", "25775 / 2021", "13988 / 2021"]) {
    assert.ok(html.includes(s), locale + ": " + s);
  }
  assert.ok(!html.includes("TEST-gas_pcs"));
});

test("print — five sources and six distinct readings stay within the page 3 grid", async () => {
  const { execFileSync } = require("node:child_process");
  const chromium = (await import("@sparticuz/chromium")).default;
  const browser = await require("puppeteer-core").launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || await chromium.executablePath(),
    args: chromium.args, headless: true,
  });
  try {
    const page = await browser.newPage();
    await page.setOfflineMode(true);
    await page.emulateMediaType("print");
    for (const locale of ["fr", "en", "de"]) {
      // The sixth row is a different meter with a different evidence ID.
      for (const secondMeter of [false, true]) {
        const d = dossier(Object.keys(cases).filter(k => secondMeter || k !== "gas_pci"));
        const c = server({ ...d, locale }).calculation;
        await page.setContent(renderDeclarationV2(c, REVIEW_LOGO_BASE64, context));
        const overflows = await page.evaluate(async () => {
          await document.fonts.ready;
          const footer = document.querySelector(".page-3 footer").getBoundingClientRect().top;
          return [...document.querySelectorAll(".page-3 [data-region]")].filter(el => {
            const box = el.getBoundingClientRect();
            return box.bottom > footer || el.scrollWidth > el.clientWidth + 1 ||
              [...el.children].some(child => child.getBoundingClientRect().bottom > box.bottom + 1.5);
          }).map(el => el.innerText.slice(0, 40));
        });
        assert.deepEqual(overflows, [], locale);
        const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
        const pages = execFileSync("pdftotext", ["-layout", "-", "-"], { input: pdf, encoding: "utf8" })
          .split("\f").filter(s => s.trim());
        assert.equal(pages.length, 4);
        const total = (secondMeter ? "5.687" : "3.878").replace(".", locale === "en" ? "." : ",");
        assert.ok(pages[0].includes(total + " tCO₂e"));
        assert.ok(pages[1].includes(total) && pages[2].includes(total + "0"));
        assert.match(pages[2], /RTE-BE2025-CONSOMMATION/);
        assert.equal(pages[2].includes("37132 / 2022"), secondMeter);
        assert.match(pages[3], /3[,.]331\*/);
        assert.match(pages[3], /0[,.]420\*/);
      }
    }
  } finally { await browser.close(); }
});

// Each case starts with a matching electricity reference in 2023 and 2024.
// Prove the exclusion is independent of gas validity and of the global lock.
for (const kind of Object.keys(cases)) {
  test(kind + " — order scope excludes mixed, reversed, zero and fuel-only dossiers", () => {
    for (const year of [2023, 2024, 2025]) {
      for (const variant of ["mixed", "reversed", "zero", "alone"]) {
        const d = dossier([kind], year);
        delete d.previous;
        if (variant === "reversed") d.activities.reverse();
        if (variant === "zero") {
          d.activities[1].quantity = 0;
          if (d.activities[1].energyKwh !== undefined) d.activities[1].energyKwh = 0;
        }
        if (variant === "alone") {
          d.activities.shift();
          d.sources.electricity = "not_applicable";
        }
        const raw = JSON.stringify(d);
        const { orderScope, eligibility, calculation } = reviewDeclarationOrder(raw);
        assert.equal(eligibility.dataStatus, "launch_candidate");
        assert.equal(eligibility.canPurchase, false);
        assert.equal(orderScope, "combustion_excluded");
        assert.ok(csvRows(calculation)[kind]);
        assert.throws(() => prepareDeclarationOrder(raw), /ISSUANCE_DISABLED/);
      }
    }
  });
}

test("every additional fuel in the simulator stays out of the paid scope", () => {
  const { FACTORS, category } = load("carbon/factors");
  const extra = Object.keys(FACTORS).filter(k => category(k) === "other_fuels" && !(k in cases));
  assert.deepEqual(extra.sort(), ["butane_pci", "propane_pci", "wood_commercial_pci", "wood_industrial_pci"]);
  for (const kind of extra) {
    const d = fixture(2024, "Atelier fictif", 12000, 0);
    d.sources.other_fuels = "known";
    d.activities.push({ id: "fuel", evidence: "FACTURE-FICTIVE-F", quality: "invoice",
      kind, quantity: 500, unit: "kWh PCI" });
    const { orderScope, eligibility, calculation } = reviewDeclarationOrder(JSON.stringify(d));
    assert.equal(orderScope, "combustion_excluded");
    assert.equal(eligibility.canPurchase, false);
    assert.ok(csvRows(calculation)[kind]);
  }
});
