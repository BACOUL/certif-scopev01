// Isolated QR round-trip on the approved V2 renderer, not the public specimen.
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),vm=require("node:vm"),ts=require("typescript"),puppeteer=require("puppeteer-core");
const {execFileSync}=require("node:child_process");
const root=path.resolve("src/lib/carbon"),cache=new Map();
function load(file){
 file=path.resolve(root,file);assert.ok(file.startsWith(root+path.sep));
 if(cache.has(file))return cache.get(file).exports;
 const module={exports:{}};cache.set(file,module);
 vm.runInNewContext(ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports,Buffer,require:n=>n==="zod"||n==="node:crypto"?require(n):n.startsWith("./")?load(n+".ts"):(()=>{throw Error("DEPENDENCY "+n)})()},{filename:file});
 return module.exports;
}
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"cs-qr-render-"));let browser;
 try{
  const {calculate}=load("calculate.ts"),{CATEGORIES}=load("factors.ts"),{REVIEW_GEOGRAPHY}=load("period.ts"),{renderDeclarationV2}=load("declaration-report-v2.ts");
  const template=fs.readFileSync("src/lib/attestation-pdf-template.ts","utf8");
  const marker="const RAW_CERTIF_SCOPE_LOGO_BASE64 = "+String.fromCharCode(96);
  const start=template.indexOf(marker);assert.ok(start>=0);
  const logo=template.slice(start+marker.length).split(String.fromCharCode(96))[0].trim().match(/^([A-Za-z0-9+/=\s]+?)(?:";)?$/)[1].replace(/\s/g,"");
  const result=calculate({locale:"fr",company:"ATELIER HORIZON — Société fictive",identifier:"TEST-ONLY",country:"FR",geography:REVIEW_GEOGRAPHY,year:2023,start:"2023-01-01",end:"2023-12-31",boundary:"Un site administratif",declarant:"Responsable fictif",confirmed:true,exclusions:"",sources:Object.fromEntries(CATEGORIES.map(k=>[k,k==="electricity"||k==="gas"?"known":"not_applicable"])),activities:[{id:"e",kind:"electricity",quantity:12000,unit:"kWh",renewableEnergyKwh:8000,quality:"invoice",evidence:"FACTURE-FICTIVE-E"},{id:"g",kind:"gas_pci",quantity:18000,unit:"kWh PCI",renewableEnergyKwh:0,quality:"invoice",evidence:"FACTURE-FICTIVE-G"}]});
  const destination="http://127.0.0.1:35874/fr/verify/bilan/?id=CS-SPECIMEN-2023-0001";
  const qrDataUrl=await require("qrcode").toDataURL(destination,{errorCorrectionLevel:"M",margin:4,width:360});
  const html=renderDeclarationV2(result,logo,{kind:"specimen",reference:"CS-SPECIMEN-2023-0001",issuedDate:"2026-11-29",previous:{state:"first"},qrDataUrl});
  browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||"/usr/bin/google-chrome",headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-background-networking"]});
  const page=await browser.newPage();
  await page.setRequestInterception(true);
  page.on("request",r=>r.url().startsWith("data:")||r.url()==="about:blank"?r.continue():r.abort());
  await page.setContent(html,{waitUntil:"load"});
  await page.emulateMediaType("print");
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()));});
  assert.equal(await page.$$eval("section.page",els=>els.length),4);
  const file=path.join(tmp,"fixture.pdf");
  const pdf=Buffer.from(await page.pdf({preferCSSPageSize:true,printBackground:true}));
  assert.equal((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length,4);
  fs.writeFileSync(file,pdf);
  execFileSync("pdftoppm",["-f","1","-l","1","-r","300","-png","-singlefile",file,path.join(tmp,"page1")]);
  const decoded=execFileSync("zbarimg",["--quiet","--raw",path.join(tmp,"page1.png")],{encoding:"utf8"}).trim();
  assert.equal(decoded,destination);
  // Persist only the decoded local URL, not a second or mismatched PDF specimen.
  const target=new URL(decoded);assert.equal(target.origin,"http://127.0.0.1:35874");
  console.log("PASS actual four-page PDF QR raster decode:",decoded);
  const publicFile=path.resolve("public/specimens/bilan-carbone-fr.pdf");
  execFileSync("pdftoppm",["-f","1","-l","1","-r","300","-png","-singlefile",publicFile,path.join(tmp,"public-page1")]);
  const publicQr=execFileSync("zbarimg",["--quiet","--raw",path.join(tmp,"public-page1.png")],{encoding:"utf8"}).trim();
  assert.equal(publicQr,"https://www.certif-scope.com/fr/verify/bilan/?id=CS-SPECIMEN-2023-0001");
  console.log("PASS public specimen PDF QR decodes to canonical verification route (route not yet released to production).");
 }finally{if(browser)await browser.close();fs.rmSync(tmp,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1;});
