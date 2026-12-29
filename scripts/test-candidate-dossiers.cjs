// Local regression fixtures only. No checkout, registry, mail or approved factors.
// Requires Poppler and either zbarimg or Python with Pillow and zxing-cpp.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");
const ts = require("typescript");
const puppeteer = require("puppeteer-core");

const cache = new Map();
function load(name) {
  const file = path.resolve("src/lib", name + ".ts");
  if (cache.has(file)) return cache.get(file).exports;
  const box = { exports: {} };
  cache.set(file, box);
  const source = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  vm.runInNewContext(source.outputText, {
    module: box, exports: box.exports, Buffer, URL,
    require(id) {
      if (id === "server-only") return {};
      if (["zod", "node:buffer", "node:crypto", "qrcode"].includes(id)) return require(id);
      assert.ok(id.startsWith("./"));
      return load(path.join(path.dirname(name), id));
    },
  }, { filename: file });
  return box.exports;
}

const { calculate } = load("carbon/calculate");
// Exercise the exact 25-column download used by the free simulator and checkout.
const { simulationCsv } = load("b3-preview-reporting");
const { recalculateOnServer } = load("carbon/server-calculation");
const { renderDeclarationV2 } = load("carbon/declaration-report-v2");
const { CATEGORIES } = load("carbon/factors");
const { REVIEW_GEOGRAPHY } = load("carbon/period");
const { REVIEW_LOGO_BASE64 } = load("review-diagnostic-logo");

function fixture(year, company, kWh, gas) {
  const activities = [{ id: "e", kind: "electricity", quantity: kWh, unit: "kWh",
    quality: "invoice", evidence: "FACTURE-FICTIVE-E" }];
  if (gas) activities.push({ id: "g", kind: "gas_pci", quantity: gas, unit: "kWh PCI",
    quality: "invoice", evidence: "FACTURE-FICTIVE-G" });
  return {
    locale: "fr", company, identifier: "TEST-ONLY", country: "FR", geography: REVIEW_GEOGRAPHY,
    year, start: year + "-01-01", end: year + "-12-31", boundary: "Un site administratif",
    declarant: "Responsable fictif", confirmed: true, exclusions: "", activities,
    sources: Object.fromEntries(CATEGORIES.map(k => [
      k, k === "electricity" || (gas && k === "gas") ? "known" : "not_applicable",
    ])),
  };
}

function readQr(pdf, dpi = 300) {
  const png = execFileSync("pdftoppm", ["-f", "1", "-l", "1", "-r", String(dpi), "-png", "-singlefile", pdf],
    { maxBuffer: 16 * 1024 * 1024 });
  try {
    return execFileSync("zbarimg", ["--quiet", "--raw", "-"], { input: png, encoding: "utf8" }).trim();
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
    const script = [
      "import io, sys, zxingcpp",
      "from PIL import Image",
      "codes = zxingcpp.read_barcodes(Image.open(io.BytesIO(sys.stdin.buffer.read())))",
      "assert len(codes) == 1 and codes[0].format == zxingcpp.BarcodeFormat.QRCode",
      "print(codes[0].text)",
    ].join("\n");
    return execFileSync("python3", ["-c", script], { input: png, encoding: "utf8" }).trim();
  }
}

// The synthetic data has no quoted fields. Reject format changes instead of
// silently picking a different column. Compare the PDF at its displayed precision.
function verifySummary(csv, front) {
  const lines = csv.trim().split("\r\n");
  assert.ok(lines.every(row => !row.includes('"')));
  const columns = lines[0].split(";");
  const rows = lines.slice(1).map(row => {
    const cells = row.split(";");
    assert.equal(cells.length, columns.length);
    return Object.fromEntries(columns.map((key, i) => [key, cells[i]]));
  });
  assert.equal(columns.length, 25);
  const [summary, ...rest] = rows;
  const details = rest.filter(row => row.type_ligne === "detail");
  const b3 = rest.filter(row => row.type_ligne === "indicateur_b3");
  assert.equal(b3.length, 14);
  assert.equal(rest.length, details.length + b3.length);
  assert.ok(rest.every(row => row.exercice === summary.exercice));
  const metricsById = new Map(b3.map(row => [row.indicateur_b3, row]));
  assert.equal(metricsById.size, 14);
  assert.equal(summary.type_ligne, "resume");
  assert.match(summary.avertissement, /SIMULATION_NON_CERTIFIEE/);
  assert.ok(details.length > 0);
  const num = s => { assert.ok(s && Number.isFinite(Number(s))); return Number(s); };
  const display = x => x.toFixed(3).replace(".", ",");
  const sum = scope => details.filter(row => row.scope === scope)
    .reduce((n, row) => n + num(row.emissions_tco2e), 0);
  for (const [key, expected] of [["scope1", sum("1")], ["scope2", sum("2")],
    ["energy", num(summary.energie_totale_mwh)]]) {
    const row = metricsById.get(key);
    assert.equal(row.statut_n, "declare");
    assert.equal(num(row.valeur_n), expected);
  }
  if (summary.exercice === "2025") {
    const previous = metricsById.get("scope2");
    assert.equal(previous.exercice_n_1, "2024");
    assert.equal(previous.valeur_n_1, "0.42");
    assert.equal(previous.statut_n_1, "comparabilite_non_etablie");
    assert.equal(metricsById.get("energy").statut_n_1, "comparable");
  }
  const total = display(num(summary.emissions_tco2e));
  assert.equal(display(sum("1") + sum("2")), total);
  assert.ok(front.includes("01/01/" + summary.exercice) && front.includes("31/12/" + summary.exercice));
  assert.ok(front.includes(total + " tCO"), "incorrect PDF total");
  const metrics = front.split("\n").find(line => line.includes(display(sum("1"))) &&
    line.includes(display(sum("2"))) && line.includes(display(num(summary.energie_totale_mwh))));
  assert.ok(metrics, "missing PDF scope and energy values");
  assert.deepEqual(metrics.match(/\d+,\d{3}/g),
    [display(sum("1")), display(sum("2")), display(num(summary.energie_totale_mwh))]);
  return total;
}

async function run(out) {
  const chromium = (await import("@sparticuz/chromium")).default;
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || await chromium.executablePath(),
    args: chromium.args, headless: true,
  });
  try {
    const page = await browser.newPage();
    await page.setOfflineMode(true);
    await page.emulateMediaType("print");
    const cases = [
      [fixture(2023, "Atelier Orme — Société fictive", 12000, 18000), "4,091"],
      [fixture(2025, "Bureau Silex — Société fictive", 12000, 0), "0,240"],
    ];
    const records = [];
    for (const [input, expected] of cases) {
      // Two independent dossiers. Only the second declares its own N-1.
      input.previous = input.year === 2025
        ? { state: "provided", values: { energy: 12, scope2: 0.42 }, comparable: { energy: true, scope2: true } }
        : { state: "first" };
      const csv = simulationCsv(calculate(structuredClone(input)));
      const { calculation, eligibility } = recalculateOnServer(JSON.stringify(input));
      assert.equal(eligibility.canPurchase, false);
      assert.equal(simulationCsv(calculation), csv);
      for (const field of [input.company, input.declarant, input.identifier, "FACTURE-FICTIVE"]) {
        assert.ok(!csv.includes(field));
      }
      const reference = "CS-SPECIMEN-" + input.year + "-0001";
      const destination = "http://127.0.0.1:35874/fr/verify/bilan/?id=" + reference;
      const qrDataUrl = await require("qrcode").toDataURL(destination, { margin: 4, width: 360 });
      const html = renderDeclarationV2(calculation, REVIEW_LOGO_BASE64, {
        kind: "specimen", reference, issuedDate: "2026-12-27", qrDataUrl,
      });
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map(img => img.decode()));
      });
      const base = path.join(out, "Specimen-" + input.year);
      const pdf = base + ".pdf";
      await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
      const pages = execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" })
        .split("\f").filter(s => s.trim());
      assert.equal(pages.length, 4);
      assert.ok(pages.every(text => text.includes("NON VALABLE")));
      const front = pages[0];
      assert.ok(front.includes(input.company) && front.includes(reference));
      assert.equal(verifySummary(csv, front), expected);
      if (input.year === 2025) {
        assert.match(pages[3], /Scope 2[^\n]*0,240\s+0,420\*/);
        assert.match(pages[3], /comparabilité non établie/i);
        assert.match(pages[2], /RTE, Bilan électrique 2025/);
        assert.equal(await page.evaluate(() => [...document.querySelectorAll(".page-4 td")].some(
          el => el.scrollWidth > el.clientWidth + 3 || el.scrollHeight > el.clientHeight + 3)), false);
      }
      assert.equal(readQr(pdf), destination);
      fs.writeFileSync(base + ".csv", csv);
      records.push({ csv, front });
      console.log("PASS", input.year, expected, "tCO2e, CSV, server, four-page PDF and local QR");
    }
    assert.throws(() => verifySummary(records[0].csv, records[1].front), assert.AssertionError);
    assert.throws(() => verifySummary(records[1].csv, records[0].front), assert.AssertionError);
    console.log("PASS swapped dossier checks, both directions. No commercial issuance.");
  } finally { await browser.close(); }
}

module.exports = { run, load, fixture, verifySummary, readQr };
if (require.main === module) {
  const out = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "cs-dossiers-"));
  run(out).catch(err => { console.error(err); process.exitCode = 1; })
    .finally(() => fs.rmSync(out, { recursive: true, force: true }));
}
