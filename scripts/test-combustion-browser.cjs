// Reuse the local server, request restrictions and actual download from the buyer tests.
const assert = require("node:assert/strict");
const form = "#simulation-fournisseur";
const languages = {
  fr: ["/fr/generate/", "Continuer vers mes consommations", "Les autres sources ne concernent pas mon entreprise",
    "Calculer ma simulation gratuite", /fioul domestique date de 2017/, /Comparabilité non établie/, /Conservez le CSV/],
  en: ["/en/generate/", "Continue to consumption", "Other sources do not apply to my company",
    "Calculate my free simulation", /heating oil factor dates from 2017/, /Comparability not established/, /Keep the free CSV/],
  de: ["/de/erstellen/", "Weiter zum Verbrauch", "Weitere Quellen betreffen mein Unternehmen nicht",
    "Kostenlose Simulation berechnen", /Heizölfaktor stammt aus dem Jahr 2017/, /Vergleichbarkeit ungeklärt/, /Bewahren Sie/],
};
async function checkFuels(page, origin, { click, downloadCsv }) {
  let reference;
  for (const [locale, [path, next, other, submit, oil, limit, advice]] of Object.entries(languages)) {
    for (const width of [390, 1280]) {
      await page.setViewport({ width, height: 850, isMobile: width < 600, hasTouch: width < 600 });
      const response = await page.goto(origin + path, { waitUntil: "networkidle2" });
      assert.equal(response.status(), 200);
      assert.match(response.headers()["x-robots-tag"], /noindex/);
      await page.waitForSelector(form + " form", { visible: true });
      await page.select(form + " form select", "2025");
      await page.click(form + " input[aria-describedby=carbon-site-help]");
      await click(page, next, form);
      await page.waitForSelector(form + " [data-source=electricity]");
      for (const [source, quantity] of [["electricity", "12000"], ["gas", "10000"],
        ["other_fuels", "1000"], ["diesel_b7", "100"], ["petrol_e10", "100"]]) {
        await page.select(form + " [data-source=" + source + "]", "known");
        const card = form + " [data-source-card=" + source + "]";
        await page.type(card + " [data-quantity]", quantity);
      }
      await click(page, other, form);
      await page.select(form + " [data-prior-state]", "provided");
      await page.type(form + " [data-prior-metric=scope1]", "3.331");
      await page.click(form + " [data-prior-comparable]");
      await page.click(form + " [data-confirm-assessment]");
      await click(page, submit, form);
      await page.waitForSelector("[data-diagnostic-total]");
      const text = selector => page.$eval(selector, el => el.innerText);
      assert.match(await text("[data-diagnostic-total]"), locale === "en" ? /5\.19947 tCO₂e/ : /5,19947 tCO₂e/);
      assert.match(await text("[data-order-scope=combustion_excluded]"),
        { fr: /gaz.*carburants.*fioul.*CSV gratuit/, en: /gas.*motor fuels.*heating oil.*free CSV/,
          de: /Gas.*Kraftstoffe.*Heizöl.*kostenlosen CSV/ }[locale]);
      await page.click("[data-rte-electricity-note] summary");
      assert.match(await text("[data-rte-electricity-note]"),
        { fr: /inclut la Corse.*exclut.*horaire/, en: /includes Corsica.*excludes.*hourly/,
          de: /Korsika.*nicht.*stündlichen/ }[locale]);
      assert.match(await text("[data-expired-gas-factor]"), /28.*2025/);
      assert.match(await text("[data-archived-road-fuel]"), /18.*2026/);
      assert.match(await text("[data-historical-fuel-oil]"), oil);
      assert.match(await text("[data-combustion-review]"), advice);
      await page.click("[data-b3-comparisons] summary");
      assert.match(await text("[data-comparison-metric=scope1]"), limit);
      assert.equal(await page.$("[data-local-checkout]:enabled, [data-hosted-trial]:enabled"), null);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      const help = await text("#csv-import-help");
      assert.match(help, { fr: /point-virgule/, en: /semicolons/, de: /Semikolon/ }[locale]);
      assert.ok(help.includes("UTF-8") && help.includes("0.24"));
      const csv = await downloadCsv(page);
      const lines = csv.trim().split("\r\n").map(l => l.split(";"));
      assert.ok(lines.every(row => row.length === 25));
      const actual = Object.fromEntries(lines.filter(row => row[0] === "detail").map(row => [row[2], row]));
      // Before rounding the energy total, check all volume estimates in kWh
      // against independent MJ/L conversions, and keep the original fuel units.
      for (const [kind, quantity, unit, kWh, reason] of [
        ["gas_pcs", 10000, "kWh PCS", 9000, "GAS_FACTOR_VALIDITY_EXPIRED"],
        ["fuel_oil_pci", 35490 / 3.6, "kWh PCI", 35490 / 3.6, "HISTORICAL_HEATING_OIL_FACTOR"],
        ["diesel_b7", 100, "L", 3544.32 / 3.6, "ARCHIVED_ROAD_FUEL_FACTOR"],
        ["petrol_e10", 100, "L", 3286.8 / 3.6, "ARCHIVED_ROAD_FUEL_FACTOR"],
      ]) {
        assert.ok(Math.abs(Number(actual[kind][4]) - quantity) < 1e-8);
        assert.equal(actual[kind][5], unit);
        assert.ok(Math.abs(Number(actual[kind][8]) * 1000 - kWh) < 1e-8);
        assert.equal(actual[kind][16], reason);
      }
      assert.equal(Number(lines[1][7]).toFixed(5), "5.19947");
      assert.equal(Number(lines[1][9]).toFixed(5), "32.75587");
      assert.match(csv, /;scope1;[\d.]+;declare;2024;3\.331;comparabilite_non_etablie$/m);
      reference ??= csv;
      assert.equal(csv, reference);
      console.log(locale, width, "px: five sources, conversion, warnings, anonymous B3 CSV OK");
    }
  }
}
module.exports = { checkFuels };
