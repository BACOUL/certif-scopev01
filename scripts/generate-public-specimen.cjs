// Build only: one fixed fictional calculation, one HTML layout, four PNG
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
  }).outputText, { module, exports: module.exports, Buffer, require: n => n === "zod" || n === "node:crypto" ? require(n) : n.startsWith("./") ? load(n + ".ts") : (() => { throw Error("DEPENDENCY " + n); })() }, { filename: file });
  return module.exports;
}
async function main() {
  const { calculate } = load("calculate.ts");
  const { CATEGORIES } = load("factors.ts");
  const { REVIEW_GEOGRAPHY } = load("period.ts");
  const { renderDeclarationV2 } = load("declaration-report-v2.ts");
  const {createReviewProof,createReportContent,verifyReviewProof}=load("report-proof-v2.ts");
  const {generateKeyPairSync}=require("node:crypto");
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
    locale: "fr", company: "ATELIER HORIZON — Société fictive",
    identifier: "TEST-ONLY", country: "FR", geography: REVIEW_GEOGRAPHY, year: 2023,
    start: "2023-01-01", end: "2023-12-31", boundary: "Un site administratif",
    declarant: "Responsable fictif", confirmed: true, exclusions: "",
    sources: Object.fromEntries(CATEGORIES.map(k => [k, k === "electricity" || k === "gas" ? "known" : "not_applicable"])),
    activities: [
      { id: "e", kind: "electricity", quantity: 12000, unit: "kWh", renewableEnergyKwh: 8000, quality: "invoice", evidence: "FACTURE-FICTIVE-E" },
      { id: "g", kind: "gas_pci", quantity: 18000, unit: "kWh PCI", renewableEnergyKwh: 0, quality: "invoice", evidence: "FACTURE-FICTIVE-G" }
    ]
  });
  assert.equal(result.report.energy.value, 30);
  assert.ok(result.report.total.value !== null && result.report.total.value > 0);
  const qrDataUrl = await require("qrcode").toDataURL("CERTIF-SCOPE | SPECIMEN FICTIF | CS-SPECIMEN-2023-0001 | NON VALABLE", { errorCorrectionLevel:"M", margin:2, width:240 });
  const html = renderDeclarationV2(result, logo, {kind:"specimen",reference:"CS-SPECIMEN-2023-0001",issuedDate:"2026-11-29",previous:{state:"first"},qrDataUrl});
  const draft = renderDeclarationV2(result, logo, {kind:"review",reference:"REVIEW-2023-0001",issuedDate:"2026-11-29",previous:{state:"first"}});
  assert.ok(draft.includes("PROJET NON SIGNÉ • NON VALABLE"));
  assert.ok(draft.includes("CS-B3") || draft.includes("BILAN CARBONE SIMPLIFIÉ"));
  assert.equal(html.match(/<style>[\s\S]+?<\/style>/)[0],draft.match(/<style>[\s\S]+?<\/style>/)[0],"Specimen and draft must share identical CSS");
  assert.throws(()=>renderDeclarationV2(result,logo,{kind:"review",reference:"REVIEW-2023-0001",issuedDate:"2026-11-29",qrDataUrl}),/ISSUANCE_DISABLED/);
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
    const check=await page.evaluate(()=>[...document.querySelectorAll("section.page")].map(s=>{
      const b=s.getBoundingClientRect(), footer=s.querySelector("footer").getBoundingClientRect();
      const violations=[...s.querySelectorAll("[data-region], td, th, .company, .id-value, .limit")].filter(e=>{
        const r=e.getBoundingClientRect();
        // Content boxes may wrap, but must never extend beyond their region.
        return r.bottom>footer.top+1||r.left<b.left-1||r.right>b.right+1||e.scrollWidth>e.clientWidth+3||e.scrollHeight>e.clientHeight+3;
      }).map(e=>({text:e.textContent.trim().slice(0,90),h:e.clientHeight,scroll:e.scrollHeight,w:e.clientWidth,scrollW:e.scrollWidth}));
      return {logo:s.querySelector(".logo-crop img").naturalWidth>0,label:s.innerText.includes("SPÉCIMEN • DONNÉES FICTIVES • NON VALABLE"),violations};
    }));
    assert.equal(check.length,4);
    assert.ok(check.every(c=>c.logo&&c.label&&!c.violations.length),JSON.stringify(check));
    const {privateKey,publicKey}=generateKeyPairSync("ed25519");
    const context={kind:"review",reference:"REVIEW-2023-0001",issuedDate:"2026-11-29",previous:{state:"first"}};
    const proof=createReviewProof(result,context,privateKey);
    const signedContent=createReportContent(result,context);
    assert.equal(verifyReviewProof(proof.token,publicKey).status,"review_digest_verified");
    assert.equal(verifyReviewProof(proof.token,publicKey,signedContent).status,"review_content_verified");
    assert.equal(verifyReviewProof(proof.token,publicKey,{...signedContent,metrics:{...signedContent.metrics,energy:{...signedContent.metrics.energy,value:999}}}).status,"content_mismatch");
    assert.equal(verifyReviewProof(proof.token,generateKeyPairSync("ed25519").publicKey).status,"invalid");
    const tampered=JSON.parse(Buffer.from(proof.token,"base64url").toString("utf8"));tampered.contentSha256="0".repeat(64);
    assert.equal(verifyReviewProof(Buffer.from(JSON.stringify(tampered)).toString("base64url"),publicKey).status,"invalid");
    const decoded=Buffer.from(proof.token,"base64url").toString("utf8");
    assert.ok(!decoded.includes("ATELIER")&&!decoded.includes("12000")&&!decoded.includes("FACTURE"));
    console.log("PASS V2 Ed25519/SHA-256 proof, digest/content distinction, alteration rejection, privacy-minimal token.");
    console.log("Specimen layout diagnostics: "+JSON.stringify(check));
    const pdf = Buffer.from(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    assert.equal((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length, 4, "Four actual PDF pages required");
    const pdfPath=path.join(out,"bilan-carbone-fr.pdf");
    fs.writeFileSync(pdfPath,pdf);
    // Rasterize the actual final PDF bytes, not a separate HTML screenshot.
    execFileSync("pdftoppm",["-r","120","-png",pdfPath,path.join(out,"bilan-carbone-fr-page")]);
    createManifest();
    verify();
    console.log("Specimen generated: four A4 pages, historical logo, no detected clipping, PNG previews and PDF from the same layout.");
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
