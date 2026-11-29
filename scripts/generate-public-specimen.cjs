// Build only: one fixed fictional calculation, one HTML layout, two PNG
// previews and the PDF. No network, customer data, payment or signing.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const puppeteer = require("puppeteer-core");
const {execFileSync}=require("node:child_process");
const {createManifest,verify}=require("./verify-public-specimen.cjs");
const root = path.resolve(__dirname, "../src/lib/carbon");
const cache = new Map();
function load(file) {
  file = path.resolve(root, file);
  assert.ok(file.startsWith(root + path.sep));
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} };
  cache.set(file, module);
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
  }).outputText, { module, exports: module.exports, require: n => n === "zod" ? require("zod") : n.startsWith("./") ? load(n + ".ts") : (() => { throw Error("DEPENDENCY " + n); })() }, { filename: file });
  return module.exports;
}
async function main() {
  const { calculate } = load("calculate.ts");
  const { CATEGORIES } = load("factors.ts");
  const { REVIEW_GEOGRAPHY } = load("period.ts");
  const { renderDeclarationReportHtml } = load("declaration-report-template.ts");
  const template = fs.readFileSync(path.resolve(__dirname, "../src/lib/attestation-pdf-template.ts"), "utf8");
  const marker = "const RAW_CERTIF_SCOPE_LOGO_BASE64 = " + String.fromCharCode(96);
  const start = template.indexOf(marker);
  assert.ok(start >= 0);
  const rawLogo = template.slice(start + marker.length).split(String.fromCharCode(96))[0].trim();
  const match = rawLogo.match(/^([A-Za-z0-9+/=\s]+?)(?:";)?$/);
  assert.ok(match);
  const logo = match[1].replace(/\s/g, "");
  const png = Buffer.from(logo, "base64");
  assert.equal(png.toString("base64"), logo);
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  const result = calculate({
    locale: "fr", company: "ATELIER HORIZON — SOCIÉTÉ FICTIVE",
    identifier: "TEST-ONLY", country: "FR", geography: REVIEW_GEOGRAPHY, year: 2023,
    start: "2023-01-01", end: "2023-12-31", boundary: "Un site administratif fictif — France continentale",
    declarant: "Responsable fictif", confirmed: true, exclusions: "",
    sources: Object.fromEntries(CATEGORIES.map(k => [k, k === "electricity" || k === "gas" ? "known" : "not_applicable"])),
    activities: [
      { id: "e", kind: "electricity", quantity: 12000, unit: "kWh", renewableEnergyKwh: 8000, quality: "invoice", evidence: "FACTURE-FICTIVE-E" },
      { id: "g", kind: "gas_pci", quantity: 18000, unit: "kWh PCI", renewableEnergyKwh: 0, quality: "invoice", evidence: "FACTURE-FICTIVE-G" }
    ]
  });
  assert.equal(result.report.energy.value, 30);
  assert.ok(result.report.total.value !== null && result.report.total.value > 0);
  const qrDataUrl = await require("qrcode").toDataURL("CERTIF-SCOPE | SPECIMEN FICTIF | SPECIMEN-2023-0001 | NON VALABLE", { errorCorrectionLevel:"M", margin:2, width:240 });
  const html = renderDeclarationReportHtml(result, logo, {kind:"specimen",reference:"SPECIMEN-2023-0001",issuedDate:"2026-11-29",qrDataUrl});
  const draft = renderDeclarationReportHtml(result, logo, {kind:"review",reference:"REVIEW-2023-0001",issuedDate:"2026-11-29"});
  assert.ok(draft.includes("PROJET NON SIGNÉ — NON VALABLE"));
  assert.ok(draft.includes("CS-B3") || draft.includes("Bilan carbone simplifié"));
  assert.equal(html.match(/<style>[\s\S]+?<\/style>/)[0],draft.match(/<style>[\s\S]+?<\/style>/)[0],"Specimen and draft must share identical CSS");
  assert.throws(()=>renderDeclarationReportHtml(result,logo,{kind:"review",reference:"REVIEW-2023-0001",issuedDate:"2026-11-29",qrDataUrl}),/ISSUANCE_DISABLED/);
  const out = path.resolve(__dirname, "../public/specimens");
  fs.mkdirSync(out, { recursive: true });
  const chromiumImport = require("@sparticuz/chromium");
  const chromium = chromiumImport.default || chromiumImport;
  const system = [process.env.CHROMIUM_EXECUTABLE_PATH, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => p && fs.existsSync(p));
  const executablePath = system || await chromium.executablePath();
  const browser = await puppeteer.launch({
    executablePath, headless: true, pipe: true,
    args: system ? ["--no-sandbox", "--no-zygote", "--disable-gpu"] : chromium.args
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1.5 });
    await page.setRequestInterception(true);
    page.on("request", req => req.url().startsWith("data:") || req.url() === "about:blank" ? req.continue() : req.abort());
    await page.setContent(html, { waitUntil: "load" });
    await page.emulateMediaType("print");
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(img => img.decode())); });
    const check = await page.evaluate(() => [...document.querySelectorAll("section.page")].map(s => {
      const b = s.getBoundingClientRect(), footer = s.querySelector("footer").getBoundingClientRect();
      const elements = [...s.querySelectorAll("header,.specimen,h1,article,table,td,.kpi,.note,.verification")];
      const violations = elements.filter(e => {
        const r = e.getBoundingClientRect(); return r.bottom > footer.top - 4 || r.left < b.left - 1 || r.right > b.right + 1 || e.scrollWidth > e.clientWidth + 2;
      }).map(e => ({ tag: e.tagName, text: e.textContent.trim().slice(0, 60), bottom: Math.round(e.getBoundingClientRect().bottom - b.top), scroll: e.scrollWidth, width: e.clientWidth }));
      const used = Math.max(...elements.map(e => e.getBoundingClientRect().bottom));
      return { logo: s.querySelector("img").naturalWidth > 0, label: s.innerText.includes("SPÉCIMEN FICTIF"), overflow: violations.length > 0, violations, bottomGap: Math.round(footer.top - used) };
    }));
    assert.equal(check.length, 2);
    assert.ok(check.every(c => c.logo && c.label && !c.overflow), JSON.stringify(check));
    assert.ok(check[0].bottomGap < 140, "Excessive blank area on first page: " + JSON.stringify(check));
    console.log("Specimen layout diagnostics: " + JSON.stringify(check));
    const pdf = Buffer.from(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    assert.equal((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length, 2, "Two actual PDF pages required");
    const pdfPath=path.join(out,"bilan-carbone-fr.pdf");
    fs.writeFileSync(pdfPath,pdf);
    // Rasterize the actual final PDF bytes, not a separate HTML screenshot.
    execFileSync("pdftoppm",["-r","144","-png",pdfPath,path.join(out,"bilan-carbone-fr-page")]);
    createManifest();
    verify();
    console.log("Specimen generated: two A4 pages, historical logo, no detected clipping, PNG previews and PDF from the same layout.");
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
