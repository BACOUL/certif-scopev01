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
  const qrDataUrl = await require("qrcode").toDataURL("https://www.certif-scope.com/fr/verify/bilan/?id=CS-SPECIMEN-2023-0001", { errorCorrectionLevel:"M", margin:4, width:360 });
  const html = renderDeclarationV2(result, logo, {kind:"specimen",reference:"CS-SPECIMEN-2023-0001",issuedDate:"2026-11-29",previous:{state:"first"},qrDataUrl});
  const draft = renderDeclarationV2(result, logo, {kind:"review",reference:"REVIEW-2023-0001",issuedDate:"2026-11-29",previous:{state:"first"}});
  assert.ok(draft.includes("PROJET DE REVUE • NON VALABLE"));
  assert.ok(draft.includes("ATTESTATION INDICATIVE D’ÉMISSIONS DE CARBONE"));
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
      return {logo:s.querySelector(".logo-crop img").naturalWidth>0,site:s.querySelector(".issuer-site a")?.getAttribute("href")==="https://www.certif-scope.com",label:s.innerText.includes("SPÉCIMEN • DONNÉES FICTIVES • NON VALABLE"),violations};
    }));
    assert.equal(check.length,4);
    assert.match(await page.$eval(".page-1 .identity",el=>el.innerText),/DÉCLARANT[\s\S]*Responsable fictif/);
    assert.ok(check.every(c=>c.logo&&c.site&&c.label&&!c.violations.length),JSON.stringify(check));
    console.log("PASS V2 non-commercial specimen, no electronic signature, QR URL and four-page layout.");
    console.log("Specimen layout diagnostics: "+JSON.stringify(check));

    // Exercise renewal with per-metric first disclosure, missing previous values,
    // a genuine zero, and explicitly non-comparable data. No customer PDF input.
    const renewal={kind:"specimen",reference:"CS-SPECIMEN-2023-0001",issuedDate:"2026-11-29",qrDataUrl,previous:{
      state:"provided",values:{energy:28,electricityRenewable:7,electricityNonRenewable:4,electricityTotal:11,fuelsTotal:17,scope1:3.417,scope2:0,thermalTotal:0},
      comparable:{energy:true,electricityRenewable:true,electricityNonRenewable:true,electricityTotal:true,fuelsTotal:true,scope1:false,scope2:true,thermalTotal:true},
      firstMetrics:["fuelsRenewable"]
    }};
    const comparison=renderDeclarationV2(result,logo,renewal);
    assert.throws(()=>renderDeclarationV2(result,logo,{...renewal,previous:{state:"provided",values:{electricityRenewable:20,electricityTotal:12},comparable:{}}}),/INVALID_PRIOR_ENERGY_SPLIT/);
    assert.throws(()=>renderDeclarationV2(result,logo,{...renewal,previous:{state:"provided",values:{scope1:0},comparable:{},firstMetrics:["scope1"]}}),/INVALID_PRIOR_CONFLICT/);
    assert.throws(()=>renderDeclarationV2(result,logo,{...renewal,previous:{state:"provided",values:{},comparable:{scope1:true}}}),/INVALID_PRIOR_CONFLICT/);
    await page.setContent(comparison,{waitUntil:"load"});
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()));});
    const renewalCheck=await page.evaluate(()=>{
      const p=document.querySelector(".page-4"),footer=p.querySelector("footer").getBoundingClientRect();
      const bounds=p.getBoundingClientRect();
      const regions=[...p.querySelectorAll("[data-region]")];
      const violations=[...regions,...p.querySelectorAll("td,th,.limit,.id-value")].filter(e=>{
       const b=e.getBoundingClientRect();return b.bottom>footer.top+1||b.left<bounds.left-1||b.right>bounds.right+1||e.scrollWidth>e.clientWidth+3||e.scrollHeight>e.clientHeight+3;
      }).map(e=>({text:e.textContent.slice(0,100),h:e.clientHeight,scroll:e.scrollHeight}));
      return {pages:document.querySelectorAll(".page").length,rows:[...p.querySelectorAll("tbody tr")].map(r=>[...r.cells].map(c=>c.textContent)),violations,text:p.innerText};
    });
    assert.equal(renewalCheck.pages,4);
    assert.equal(renewalCheck.rows.length,6);
    assert.deepEqual(renewalCheck.rows[0],["Électricité (MWh)","8,000 / 4,000 / 12,000","7,000 / 4,000 / 11,000"]);
    assert.equal(renewalCheck.rows[1][2],"1re / N/D / 17,000");
    assert.equal(renewalCheck.rows[4][2],"3,417*");assert.equal(renewalCheck.rows[5][2],"0,000");
    assert.equal(renewalCheck.violations.length,0,JSON.stringify(renewalCheck.violations));
    const renewalPdf=Buffer.from(await page.pdf({preferCSSPageSize:true,printBackground:true}));
    assert.equal((renewalPdf.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length,4);
    console.log("PASS V2 renewal: B3 energy breakdown comparisons, first-disclosed metric, missing and zero values, non-comparable marker, four-page PDF without clipping.");
    const electric=result.assessment.activities.find(a=>a.kind==="electricity");
    const gas=result.assessment.activities.find(a=>a.kind==="gas_pci");
    const many=calculate({...result.assessment,activities:[...Array.from({length:8},(_,i)=>({...electric,id:"e"+i,evidence:"RELEVE-FICTIF-"+i,quantity:1500,renewableEnergyKwh:1000})),gas]});
    assert.equal(many.lines.length,9);assert.ok(Math.abs(many.report.total.value-result.report.total.value)<1e-10);assert.equal(many.report.energy.value,result.report.energy.value);
    await page.setContent(renderDeclarationV2(many,logo,{...renewal,previous:{state:"first"}}),{waitUntil:"load"});
    const grouped=await page.evaluate(()=>{
      const p=document.querySelector(".page-3");
      return {tables:[...p.querySelectorAll("tbody")].map(t=>[...t.rows].map(r=>[...r.cells].map(c=>c.textContent))),violations:[...p.querySelectorAll("[data-region],td,th")].filter(e=>e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+3).map(e=>e.textContent.slice(0,100)),text:p.innerText};
    });
    assert.equal(grouped.tables[0].length,3);assert.equal(grouped.tables[1].length,2);
    assert.equal(grouped.tables[0][0][1].replace(/\s/g,""),"12000");
    assert.equal(grouped.tables[0][0][3],"0,4728");
    assert.match(grouped.text,/relevés regroupés par facteur/);assert.equal(grouped.violations.length,0,JSON.stringify(grouped.violations));
    console.log("PASS V2 aggregation: nine readings preserved as two source/factor rows; identical energy and emissions.");
    // Same calculation/layout, translated labels and locale-specific numbers.
    // These are fictional PDF reviews; the FR public specimen remains canonical.
    for(const locale of ["en","de"]){
      const local=calculate({...result.assessment,locale,company:"ATELIER HORIZON",boundary:locale==="en"?"Administrative site":"Verwaltungsstandort",declarant:"Fixture"});
      assert.equal(local.report.total.value,result.report.total.value);
      assert.equal(local.report.energy.value,result.report.energy.value);
      const marker=locale==="en"?"SPECIMEN • FICTIONAL DATA • NOT VALID":"MUSTER • FIKTIVE DATEN • UNGÜLTIG";
      for(const scenario of [{state:"first"},{state:"unavailable"},renewal.previous]){
        const localHtml=renderDeclarationV2(local,logo,{...renewal,previous:scenario});
        assert.ok(localHtml.includes('<html lang="'+locale+'">'));
        assert.ok(localHtml.includes(marker));
        assert.ok(localHtml.includes(locale==="en"?"INDICATIVE CARBON EMISSIONS ATTESTATION":"INDIKATIVE CO₂-EMISSIONSBESCHEINIGUNG"));
        await page.setContent(localHtml,{waitUntil:"load"});
        await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()));});
        const violations=await page.evaluate(()=>[...document.querySelectorAll("section.page")].flatMap(s=>{
          const b=s.getBoundingClientRect(), footer=s.querySelector("footer").getBoundingClientRect();
          return [...s.querySelectorAll("[data-region], td, th, .company, .id-value, .limit")].filter(e=>{
            const r=e.getBoundingClientRect();
            return r.bottom>footer.top+1||r.left<b.left-1||r.right>b.right+1||e.scrollWidth>e.clientWidth+3||e.scrollHeight>e.clientHeight+3;
          }).map(e=>e.textContent.slice(0,100));
        }));
        assert.equal(violations.length,0,locale+" "+scenario.state+" "+JSON.stringify(violations));
        const localPdf=Buffer.from(await page.pdf({preferCSSPageSize:true,printBackground:true}));
    assert.equal((localPdf.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length,4);
      }
      console.log("PASS translated "+locale+" report: same totals, first disclosure, missing history and renewal, four pages and no clipping.");
    }
    // Restore the exact first-disclosure public specimen before publishing assets.
    await page.setContent(html,{waitUntil:"load"});
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()));});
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
