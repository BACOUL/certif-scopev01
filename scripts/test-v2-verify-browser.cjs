// Real browser test of QR verification page and exact PDF bytes. No external network.
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),puppeteer=require("puppeteer-core");
const {spawn}=require("node:child_process");
const {setTimeout:wait}=require("node:timers/promises");
const origin="http://127.0.0.1:35874";
const temp=fs.mkdtempSync(path.join(os.tmpdir(),"cs-v2-verify-"));
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","35874"],{stdio:"ignore",env:{...process.env,VERCEL_ENV:"preview",STRIPE_SECRET_KEY:"",STRIPE_WEBHOOK_SECRET:"",CLOUDFLARE_API_TOKEN:"",RESEND_API_KEY:"",PDFSHIFT_API_KEY:""}});
(async()=>{
 let browser;
 try {
  let ready=false;
  for(let i=0;i<60;i++){try{const r=await fetch(origin+"/fr/verify/bilan/");if(r.ok){await r.body.cancel();ready=true;break}}catch{}await wait(300)}
  assert.ok(ready,"review not reachable");
  const original=path.resolve("public/specimens/bilan-carbone-fr.pdf");
  fs.writeFileSync(path.join(temp,"modified.pdf"),Buffer.concat([fs.readFileSync(original),Buffer.from("\n% edited fixture\n")]));
  fs.writeFileSync(path.join(temp,"wrong.txt"),"not a PDF");
  browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||"/usr/bin/google-chrome",headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-background-networking"]});
  for(const width of [390,1280]){
   const page=await browser.newPage();
   await page.setViewport({width,height:900});
   const errors=[],writes=[];
   page.on("pageerror",e=>errors.push(e.message));
   await page.setRequestInterception(true);
   page.on("request",async q=>{try{const u=new URL(q.url());if(u.origin===origin&&(!["GET","HEAD"].includes(q.method())||u.pathname.startsWith("/api/")))writes.push(q.method()+" "+u.pathname);if(["data:","blob:"].includes(u.protocol)||(u.origin===origin&&["GET","HEAD"].includes(q.method())&&!u.pathname.startsWith("/api/")))await q.continue();else await q.abort()}catch{}});
   const r=await page.goto(origin+"/fr/verify/bilan/?id=CS-SPECIMEN-2023-0001",{waitUntil:"networkidle2"});
   assert.equal(r.status(),200);
   assert.match(await page.$eval("body",el=>el.innerText),/Spécimen — non valable/);
   await page.waitForFunction(()=>window.isSecureContext&&!!crypto.subtle);
   const input=await page.waitForSelector("#report-pdf");
   await input.uploadFile(original);
   await page.waitForFunction(()=>document.querySelector('[aria-live="polite"]')?.textContent?.includes("Fichier identique"));
   await input.uploadFile(path.join(temp,"modified.pdf"));
   await page.waitForFunction(()=>document.querySelector('[aria-live="polite"]')?.textContent?.includes("Fichier différent"));
   await input.uploadFile(path.join(temp,"wrong.txt"));
   await page.waitForFunction(()=>document.querySelector('[aria-live="polite"]')?.textContent?.includes("Sélectionnez un PDF"));
   for(const [id,label] of [["DEMO-VALID","Document valide"],["DEMO-REPLACED","Document remplacé"],["DEMO-REVOKED","Document révoqué"]]){
    await page.goto(origin+"/fr/verify/bilan/?id="+id,{waitUntil:"networkidle2"});
    const body=await page.$eval("body",el=>el.innerText);
    assert.ok(body.includes(label)&&body.includes("DÉMONSTRATION FICTIVE"));
    assert.equal(await page.$$eval("[data-verification-record] dt",els=>els.length),5);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
   }
   await page.goto(origin+"/fr/verify/bilan/?id=unknown&status=valid&company=FAKE-COMPANY",{waitUntil:"networkidle2"});
   assert.match(await page.$eval("body",el=>el.innerText),/Référence non vérifiable/);
   assert.equal(await page.$("[data-verification-record]"),null);
   assert.deepEqual(errors,[]);
   assert.deepEqual(writes,[]);
   await page.close();
   console.log("PASS browser QR verification",width,"px: original/modified/invalid PDF, three demo statuses, unknown reference, no file upload, no JS error");
  }
 }finally{
  if(browser)await browser.close();
  fs.rmSync(temp,{recursive:true,force:true});
  server.kill("SIGTERM");
  await Promise.race([new Promise(resolve=>server.once("exit",resolve)),wait(2000)]);
  if(server.exitCode===null)server.kill("SIGKILL");
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
