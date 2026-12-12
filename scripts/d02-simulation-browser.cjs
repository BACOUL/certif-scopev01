const assert=require("node:assert/strict"),fs=require("node:fs"),puppeteer=require("puppeteer-core");
const origin="http://127.0.0.1:3100", root="#simulation-fournisseur";
const localCheckout=process.env.CS_TEST_LOCAL_CHECKOUT==="1";
const out="artifacts/d02-simulation";fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-background-networking"]});
 try{
 for(const width of [390,1280]){
  const page=await browser.newPage();await page.setViewport({width,height:900});
  const errors=[],api=[],checkoutRequests=[],checkoutResponses=[];page.on("pageerror",e=>errors.push(e.message));
  page.on("response",response=>{if(localCheckout&&response.url()===origin+"/api/checkout/"&&response.request().method()==="POST"&&response.ok())checkoutResponses.push(response.json());});
  await page.setRequestInterception(true);
  page.on("request",async q=>{try{const u=new URL(q.url());if(localCheckout&&u.origin===origin&&q.method()==="POST"&&u.pathname==="/api/checkout/"){checkoutRequests.push(q.postData());await q.continue();return;}if(u.origin===origin&&(!["GET","HEAD"].includes(q.method())||u.pathname.startsWith("/api/")))api.push(q.method()+" "+u.pathname);if(["data:","blob:"].includes(u.protocol)||(u.origin===origin&&["GET","HEAD"].includes(q.method())&&!u.pathname.startsWith("/api/")))await q.continue();else await q.abort();}catch{}});
  const home=await page.goto(origin+"/fr/",{waitUntil:"networkidle2"});assert.equal(home.status(),200);
  assert.match(await page.$eval("#hero h1",el=>el.innerText),/Un client vous demande\s+votre bilan carbone/);
  assert.match(await page.$eval("[data-home-offer]",el=>el.innerText),/Gratuit · Diagnostic et CSV[\s\S]*89 € · Rapport PDF personnalisé/);
  await page.waitForFunction(()=>Array.from(document.querySelectorAll("[data-home-report-image] img")).filter(i=>i.complete&&i.naturalWidth>0).length===1);
  assert.equal(await page.$$eval("[data-home-report-image] img",im=>im.length),1);
  if(width===390)assert.equal(await page.evaluate(()=>{
    const button=document.querySelector("[data-home-report-example]").getBoundingClientRect();
    const figure=document.querySelector("#hero figure").getBoundingClientRect();
    return figure.top>=button.bottom&&figure.top<innerHeight;
  }),true,"Le spécimen doit être visible juste sous les boutons sur mobile");
  await page.waitForFunction(()=>getComputedStyle(document.querySelector("#hero .hero-scale")).opacity==="1");
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  await page.screenshot({path:out+"/"+width+"-home.png"});
  const sample=await page.$eval("[data-home-report-example]",a=>a.href);
  const pdf=await fetch(sample);
  assert.equal(pdf.status,200);
  assert.match(pdf.headers.get("content-type")||"",/application\/pdf/);
  assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0,5).toString(),"%PDF-");
  const demoUrl=await page.$eval("#hero figcaption a",a=>a.href);
  const demo=await fetch(demoUrl);
  assert.equal(demo.status,200);
  assert.match(await demo.text(),/CS-SPECIMEN-2023-0001/);
  await page.click("[data-home-diagnostic]");
  await page.waitForSelector(root,{visible:true});
  assert.equal(new URL(page.url()).hash,root);

  const guide=await page.goto(origin+"/fr/bilan-carbone-fournisseur/",{waitUntil:"networkidle2"});assert.equal(guide.status(),200);
  const requestExample=await page.$eval("[data-supplier-request-example]",el=>el.innerText);
  assert.match(requestExample,/Exemple fictif/);
  assert.match(requestExample,/scope 3.*rapport seul ne suffit pas/s);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  await page.click("[data-supplier-diagnostic]");
  await page.waitForSelector(root,{visible:true});
  assert.equal(new URL(page.url()).hash,root);
  console.log("PASS homepage and supplier guide",width,"diagnostic link, real specimen PDF, fictional QR");

  const checkoutReturn=await page.goto(origin+"/fr/retour-commande-test/?session_id=cs_test_unverified",{waitUntil:"networkidle2"});
  assert.equal(checkoutReturn.status(),200);
  assert.match(checkoutReturn.headers()["x-robots-tag"]||"",/noindex/);
  assert.match(await page.$eval("h1",el=>el.innerText),/Retour de commande test/);
  assert.match(await page.$eval("body",el=>el.innerText),/Cette page ne confirme pas le paiement/);
  assert.doesNotMatch(await page.$eval("body",el=>el.innerText),/cs_test_unverified/);
  assert.deepEqual(api,[]);
  const backwards=page.waitForNavigation({waitUntil:"domcontentloaded"});
  await page.click("section a[href='/fr/generate/#simulation-fournisseur']");
  await backwards;
  assert.equal(new URL(page.url()).hash,root);

  const res=await page.goto(origin+"/fr/generate/",{waitUntil:"networkidle2"});assert.equal(res.status(),200);
  const step=async n=>{await page.waitForFunction((root,n)=>document.querySelector(root+" [aria-current=step]")?.textContent?.trim().startsWith(n+"."),{},root,n);};
  const click=async text=>{const found=await page.evaluate((root,text)=>{const b=[...document.querySelectorAll(root+" button")].find(b=>b.textContent.trim()===text&&b.getClientRects().length);if(!b)return false;b.click();return true;},root,text);assert.ok(found,"Missing button "+text);};
  const fill=async(sel,value)=>{await page.waitForSelector(sel,{visible:true});await page.type(sel,value);};
  const labelInput=async(label,value)=>{const target=await page.evaluate((root,label)=>{const l=[...document.querySelectorAll(root+" label")].find(l=>l.textContent.trim().startsWith(label)&&l.querySelector("input"));const el=l?.querySelector("input");if(!el)return false;el.setAttribute("data-test-input","active");return true;},root,label);assert.ok(target,label);await fill(root+" [data-test-input=active]",value);await page.$eval(root+" [data-test-input=active]",el=>el.removeAttribute("data-test-input"));};
  await step(1);assert.equal(await page.$(root+" [data-source]"),null);
  await click("Continuer vers mes consommations");await step(1);
  // Mobile users can obtain a diagnostic without providing any company identity.
  if(width===1280)await labelInput("Entreprise","Entreprise fictive");
  else assert.equal(await page.$eval(root+" form input[placeholder='Ex. Dupont Services']",el=>el.value),"");
  assert.equal(await page.$eval(root+" form input[placeholder='Ex. Dupont Services']",el=>el.required),false);
  assert.equal(await page.$eval(root+" [data-boundary-all]",el=>el.checked),true);
  assert.equal(await page.$(root+" [data-boundary-description]"),null);
  await page.click(root+" [data-boundary-custom]");
  await fill(root+" [data-boundary-description]","Agence de test");
  assert.equal(await page.$eval(root+" [data-boundary-description]",el=>el.value),"Agence de test");
  await page.click(root+" [data-boundary-all]");
  assert.equal(await page.$(root+" [data-boundary-description]"),null);
  assert.equal(await page.evaluate(root=>document.querySelectorAll(root+" form input[type=text], "+root+" form input:not([type])").length,root),1);
  await page.select(root+" form select","2024");
  await page.click(root+" form input[type=checkbox]");
  await page.screenshot({path:out+"/"+width+"-step1.png"});
  const start=Date.now();await click("Continuer vers mes consommations");await step(2);
  assert.equal(await page.$eval(root+" [data-source=electricity]",el=>el.value),"unreviewed");
  assert.equal(await page.$$(root+" [data-quantity]").then(els=>els.length),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  assert.match(await page.$eval(root,el=>el.innerText),/Sources non renseignées \(9\)/);
  assert.equal(await page.$eval(root+" [data-source=purchased_heat]",el=>el.closest("details")?.open),false);
  await page.select(root+" [data-source=electricity]","known");
  await page.select(root+" [data-source=gas]","unknown");
  await fill(root+" [data-source-card=electricity] [data-quantity]","12000");
  await page.click(root+" [data-confirm-assessment]");
  await click("Calculer ma simulation gratuite");await step(2);
  assert.match(await page.$eval("#carbon-remaining-sources",el=>el.innerText),/Indiquez si les autres sources/);
  await click("Les autres sources ne concernent pas mon entreprise");
  assert.equal(await page.$eval(root+" [data-source=gas]",el=>el.value),"unknown");
  assert.equal(await page.$eval(root+" [data-source=processes]",el=>el.value),"not_applicable");
  assert.equal(await page.$eval(root+" [data-source-card=electricity] [data-quantity]",el=>el.value),"12000");
  assert.equal(await page.$$(root+" [data-quantity]").then(els=>els.length),1);
  assert.equal(await page.$(root+" [data-renewable-percent]"),null);
  const readingOptions=root+" [data-source-card=electricity] [data-reading-options]";
  assert.equal(await page.$eval(readingOptions,el=>el.open),false);
  assert.match(await page.$eval(root+" [data-source-card=electricity]",el=>el.innerText),/facture.*consommation.*kWh/i);
  await page.click(readingOptions+" summary");
  await page.select(root+" [data-source-card=electricity] [data-quality]","invoice");
  const pct=root+" [data-source-card=electricity] [data-renewable-percent]";
  await fill(pct,"101");await page.waitForFunction(sel=>document.querySelector(sel)?.getAttribute("aria-invalid")==="true",{},pct);
  assert.match(await page.$eval(root,el=>el.innerText),/Saisissez un pourcentage entre 0 et 100/);
  assert.doesNotMatch(await page.$eval(root,el=>el.innerText),/RENEWABLE_EXCEEDS_TOTAL_ENERGY/);
  await page.click(pct,{clickCount:3});await page.keyboard.press("Backspace");await page.type(pct,"30");
  await page.waitForFunction(sel=>document.querySelector(sel)?.getAttribute("aria-invalid")==="false",{},pct);
  assert.equal(await page.$eval(root+" [data-source-card=electricity] details:last-of-type",el=>el.open),false);
  await page.click(root+" [data-confirm-assessment]");
  await page.screenshot({path:out+"/"+width+"-step2.png",fullPage:true});
  await click("Calculer ma simulation gratuite");await step(3);
  assert.match(await page.$eval(root,el=>el.innerText),/Total scopes 1 et 2 indisponible/);
  assert.match(await page.$eval(root+" [data-diagnostic-total]",el=>el.innerText),/0,42 tCO₂e \(partiel\)/);
  assert.match(await page.$eval(root+" [data-diagnostic-total]",el=>el.innerText),/Sous-total calculé.*Ce n’est pas le total/s);
  assert.doesNotMatch(await page.$eval(root,el=>el.innerText),/Répartition des émissions déclarées/);
  assert.equal(await page.$(root+" [data-order-identity]"),null);
  assert.match(await page.$eval("[data-diagnostic-partial]",el=>el.innerText),/Pourquoi le résultat est-il partiel/);
  assert.deepEqual(await page.$$eval("[data-review-source]",buttons=>buttons.map(b=>b.dataset.reviewSource)),["gas"]);
  await page.click("[data-review-source=gas]");await step(2);
  await page.waitForFunction(()=>document.activeElement?.getAttribute("data-source")==="gas");
  assert.equal(await page.$eval(root+" [data-source=gas]",el=>el.value),"unknown");
  assert.equal(await page.$eval(root+" [data-source-card=electricity] [data-quantity]",el=>el.value),"12000");
  assert.equal(await page.$eval(pct,el=>el.value),"30");
  // Two sites without optional invoice identifiers must not trigger the old duplicate-evidence failure.
  await page.evaluate(root=>[...document.querySelectorAll(root+" [data-source-card=electricity] button")].find(b=>b.textContent.trim()==="Ajouter un autre site ou relevé (facultatif)").click(),root);
  const electricityInputs=root+" [data-source-card=electricity] [data-quantity]";
  await page.waitForFunction(sel=>document.querySelectorAll(sel).length===2,{},electricityInputs);
  await page.evaluate(sel=>document.querySelectorAll(sel)[1].setAttribute("data-test-second","yes"),electricityInputs);
  await fill(root+" [data-test-second=yes]","1000");
  // A repeated explicit reference is rejected in French, at the relevant field.
  const refs=root+" [data-source-card=electricity] input[maxlength='180']";
  await page.evaluate(sel=>[...document.querySelectorAll(sel)].forEach(el=>{el.closest("details").open=true}),refs);
  await page.evaluate(sel=>[...document.querySelectorAll(sel)].forEach((el,i)=>el.setAttribute("data-test-ref",String(i))),refs);
  await fill(root+" [data-test-ref='0']","Facture 1");await fill(root+" [data-test-ref='1']","Facture 1");
  await page.waitForFunction(root=>document.querySelectorAll(root+" [data-source-card=electricity] input[aria-invalid=true]").length===2,{},root);
  assert.match(await page.$eval(root,el=>el.innerText),/Ce relevé est déjà utilisé/);
  await page.click(root+" [data-test-ref='1']",{clickCount:3});await page.keyboard.press("Backspace");
  await page.waitForFunction(root=>document.querySelectorAll(root+" [data-source-card=electricity] input[aria-invalid=true]").length===0,{},root);

  await page.select(root+" [data-source=gas]","not_applicable");
  await page.select(root+" [data-prior-state]","provided");
  await fill(root+" [data-prior-metric=energy]","27");
  await fill(root+" [data-prior-metric=scope1]","0");
  await page.click(root+" [data-prior-comparable]");
  await page.click(root+" [data-confirm-assessment]");
  await click("Calculer ma simulation gratuite");await step(3);
  assert.match(await page.$eval(root,el=>el.innerText),/0,455 tCO₂e/);
  assert.match(await page.$eval(root,el=>el.innerText),/données précédentes déclarées/);
  await click("Modifier mes données");await step(2);
  assert.equal(await page.$eval(root+" [data-prior-metric=energy]",el=>el.value),"27");
  assert.equal(await page.$eval(root+" [data-prior-metric=scope1]",el=>el.value),"0");
  await page.evaluate(root=>[...document.querySelectorAll(root+" [data-source-card=electricity] button")].filter(b=>b.textContent.trim()==="Retirer ce relevé")[1].click(),root);
  await page.waitForFunction(sel=>document.querySelectorAll(sel).length===1,{},electricityInputs);

  await page.click(root+" [data-confirm-assessment]");
  await click("Calculer ma simulation gratuite");await step(3);
  const text=await page.$eval(root,el=>el.innerText);
  assert.match(await page.$eval(root+" [data-diagnostic-total]",el=>el.innerText),/0,42 tCO₂e.*420 kg CO₂e/s);
  assert.match(await page.$eval("[data-diagnostic-offers]",el=>el.innerText),/Diagnostic et CSV gratuits[\s\S]*Rapport personnalisé · 4 pages[\s\S]*89 €/);
  const csvDir=fs.mkdtempSync(out+"/"+width+"-downloads-");
  const session=await page.createCDPSession();await session.send("Page.setDownloadBehavior",{behavior:"allow",downloadPath:require("node:path").resolve(csvDir)});
  await page.click("[data-download-diagnostic-csv]");
  const csvEnd=Date.now()+5000;let downloaded;
  while(Date.now()<csvEnd){
    downloaded=fs.readdirSync(csvDir).find(f=>f.endsWith(".csv"));
    if(downloaded)break;
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  assert.ok(downloaded,"CSV absent du dossier de téléchargement");
  assert.match(fs.readFileSync(csvDir+"/"+downloaded,"utf8"),/2024/);
  assert.match(text,/Renouvelable : 30 % · Non renouvelable : 70 %/);
  const energy=await page.$eval(root+" [data-b3-energy]",el=>el.innerText);
  assert.match(energy,/Électricité\s+12 MWh/);
  assert.match(energy,/Combustibles\s+0 MWh/);
  assert.match(energy,/Total énergie\s+12 MWh/);
  await page.$eval(root+" [data-b3-comparisons]",el=>el.open=true);
  const comparison=await page.$eval(root+" [data-b3-comparisons]",el=>el.innerText);
  assert.match(comparison,/2023 : 27 · 2024 : 12/);
  assert.match(comparison,/2023 : 0 · 2024 : 0/);

  if(!localCheckout){
    assert.match(await page.$eval(root+" [data-order-unavailable]",el=>el.innerText),/non disponible à la commande/);
    assert.equal(await page.$(root+" [data-order-unavailable] button"),null);
    assert.equal(await page.$(root+" [data-local-checkout]"),null);
  }
  await page.waitForSelector(root+" [data-order-identity]",{visible:true});
  assert.equal(await page.$eval(root+" [data-order-company]",el=>el.value),width===1280?"Entreprise fictive":"");
  assert.match(await page.$eval(root+" [data-order-identity-status]",el=>el.innerText),/Renseignez le nom/);
  if(width===390)await fill(root+" [data-order-company]","Entreprise fictive");
  await fill(root+" [data-order-siren]","12345678");
  await fill(root+" [data-order-declarant]","Déclarant fictif");
  assert.match(await page.$eval(root+" [data-order-identity-status]",el=>el.innerText),/Renseignez le nom/);
  await fill(root+" [data-order-siren]","9");
  await page.waitForFunction(root=>document.querySelector(root+" [data-order-identity-status]")?.innerText.includes("Informations renseignées au format attendu"),{},root);
  assert.match(await page.$eval(root+" [data-diagnostic-total]",el=>el.innerText),/0,42 tCO₂e/);
  if(!localCheckout){
    assert.match(await page.$eval(root+" [data-order-unavailable]",el=>el.innerText),/non disponible à la commande/);
    assert.equal(await page.$(root+" [data-order-unavailable] button"),null);
    assert.equal(await page.$(root+" [data-local-checkout]"),null);
  }
  if(localCheckout){
   await page.click(root+" [data-local-checkout]");
   await page.waitForFunction(root=>document.querySelector(root+" [data-local-checkout-status]")?.innerText.includes("Commande fictive vérifiée"),{},root);
   const request=JSON.parse(checkoutRequests[0]);
   assert.equal(checkoutRequests.length,1);
   assert.equal(request.assessment.identifier,"000000000");
   assert.equal(request.assessment.activities[0].quantity,12000);
   assert.equal(Object.keys(request).sort().join(","),"assessment,productVersion");
   assert.equal(checkoutResponses.length,1);
   const recalculated=await checkoutResponses[0];
   assert.equal(recalculated.scope1T,0);
   assert.ok(Math.abs(recalculated.scope2T-0.42)<1e-12);
   assert.ok(Math.abs(recalculated.totalT-0.42)<1e-12);
   assert.equal(recalculated.energyMwh,12);
   assert.equal(recalculated.simulationCsv,fs.readFileSync(csvDir+"/"+downloaded,"utf8"));
   assert.doesNotMatch(recalculated.simulationCsv,/Entreprise fictive|Déclarant fictif|000000000/);
   for(const headers of [{},{origin:"https://example.invalid"}]){
    const rejected=await fetch(origin+"/api/checkout/",{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify(request)});
    assert.equal(rejected.status,403);
   }
   console.log("PASS local checkout",width,"browser → existing API → server recalculation, no Stripe");
  }
  assert.deepEqual(api,[]);
  assert.match(text,/0,42 tCO₂e/);assert.match(text,/Part renouvelable : 3,6 MWh/);assert.match(text,/Répartition des émissions déclarées/);assert.match(text,/Commande indisponible/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  assert.deepEqual(errors,[]);assert.deepEqual(api,[]);
  await page.screenshot({path:out+"/"+width+"-step3.png",fullPage:true});
  await click("Modifier mes données");await step(2);
  await page.select(root+" [data-source=diesel_b7]","known");
  await fill(root+" [data-source-card=diesel_b7] [data-quantity]","100");
  assert.match(await page.$eval(root+" [data-source-card=diesel_b7]",el=>el.innerText),/Énergie estimée/);
  await page.select(root+" [data-source=other_fuels]","known");
  await fill(root+" [data-source-card=other_fuels] [data-quantity]","100");
  assert.match(await page.$eval(root+" [data-source-card=other_fuels]",el=>el.innerText),/litres/);
  await page.click(root+" [data-confirm-assessment]");await click("Calculer ma simulation gratuite");await step(3);
  assert.match(await page.$eval(root,el=>el.innerText),/0,249 tCO₂e|Scope 1 :|Émissions directes/);
  assert.deepEqual(errors,[]);assert.deepEqual(api,[]);
  // Removing the final documented advanced source must preserve uncertainty, not leave a known source with no readings.
  await click("Modifier mes données");await step(2);
  await page.$eval(root+" [data-source=purchased_heat]",el=>el.closest("details").open=true);
  await page.select(root+" [data-source=purchased_heat]","known");
  await page.click(root+" [data-confirm-assessment]");
  await click("Supprimer");
  assert.equal(await page.$eval(root+" [data-source=purchased_heat]",el=>el.value),"unknown");
  assert.equal(await page.$eval(root+" [data-confirm-assessment]",el=>el.checked),false);
  await page.select(root+" [data-source=processes]","known");
  await page.click(root+" [data-confirm-assessment]");
  await click("Supprimer");
  assert.equal(await page.$eval(root+" [data-source=processes]",el=>el.value),"unknown");
  assert.equal(await page.$eval(root+" [data-confirm-assessment]",el=>el.checked),false);
  // Exact customer-reported flow: 2025, electricity only, explicit unknown choice.
  await page.reload({waitUntil:"networkidle2"});await step(1);
  await page.select(root+" form select","2025");
  await page.click(root+" form input[type=checkbox]");
  await click("Continuer vers mes consommations");await step(2);
  await page.select(root+" [data-source=electricity]","known");
  await fill(root+" [data-source-card=electricity] [data-quantity]","12500");
  await click("Je ne sais pas — obtenir une estimation partielle");
  await page.click(root+" [data-confirm-assessment]");
  await click("Calculer ma simulation gratuite");await step(3);
  assert.match(await page.$eval(root+" [data-diagnostic-total]",el=>el.innerText),/0,25 tCO₂e \(partiel\)/);
  const note=root+" [data-rte-electricity-note]";
  assert.match(await page.$eval(note,el=>el.innerText),/20 g de CO₂e par kWh.*12\s*500 kWh → 250 kg de CO₂e/s);
  assert.equal(await page.$eval(note+" details",el=>el.open),false);
  assert.equal(await page.$eval(note+" a",el=>new URL(el.href).hostname),"analysesetdonnees.rte-france.com");
  assert.equal(await page.evaluate(root=>document.querySelector(root+" [data-diagnostic-total]").getBoundingClientRect().top<document.querySelector(root+" [data-rte-electricity-note]").getBoundingClientRect().top,root),true);
  await page.screenshot({path:out+"/"+width+"-rte-aide.png",fullPage:true});
  assert.doesNotMatch(await page.$eval(root,el=>el.innerText),/référence historique de 2023/);
  assert.match(await page.$eval(root,el=>el.innerText),/Résultat partiel · données renseignées uniquement/);
  assert.equal(await page.$(root+" [data-order-identity]"),null);
  if(localCheckout){
   assert.equal(await page.$eval(root+" [data-local-checkout]",button=>button.disabled),true);
   assert.equal(checkoutRequests.length,1);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(api,[]);
  await page.screenshot({path:out+"/"+width+"-2025-partial.png",fullPage:true});
  await page.click("[data-review-source=purchased_heat]");await step(2);
  await page.waitForFunction(()=>document.activeElement?.getAttribute("data-source")==="purchased_heat");
  assert.equal(await page.$eval(root+" [data-source=purchased_heat]",el=>el.closest("details")?.open),true);
  assert.equal(await page.$eval(root+" [data-source-card=electricity] [data-quantity]",el=>el.value),"12500");
  // Reproduce the 2025 customer CSV without identity or prior-year data.
  await page.reload({waitUntil:"networkidle2"});await step(1);
  await page.select(root+" form select","2025");
  await page.click(root+" form input[type=checkbox]");
  await click("Continuer vers mes consommations");await step(2);
  for(const [key,qty] of [["electricity","12000"],["gas","8500"],["diesel_b7","500"]]){
   await page.select(root+" [data-source="+key+"]","known");
   await fill(root+" [data-source-card="+key+"] [data-quantity]",qty);
  }
  await click("Les autres sources ne concernent pas mon entreprise");
  await page.click(root+" [data-confirm-assessment]");await click("Calculer ma simulation gratuite");await step(3);
  assert.match(await page.$eval(root+" [data-diagnostic-total]",el=>el.innerText),/3,0235 tCO₂e/);
  assert.match(await page.$eval(root+" [data-archived-road-fuel]",el=>el.innerText),/archivé par l’ADEME depuis le 18 juin 2026/);
  assert.match(await page.$eval(root+" [data-expired-gas-factor]",el=>el.innerText),/28 février 2025/);

  assert.equal(await page.$eval(root+" [data-preview-personal-report]",el=>el.disabled),false);
  await page.evaluate(()=>{
   const original=HTMLAnchorElement.prototype.click;
   HTMLAnchorElement.prototype.click=function(){
    if(this.href.startsWith("blob:")&&this.target==="_blank"){
     fetch(this.href).then(r=>r.text()).then(html=>{window.__reportDraftHtml=html;});
     return;
    }
    return original.call(this);
   };
  });
  await page.click(root+" [data-preview-personal-report]");
  await page.waitForFunction(()=>typeof window.__reportDraftHtml==="string");
  const draft=await page.evaluate(()=>{
   const doc=new DOMParser().parseFromString(window.__reportDraftHtml,"text/html");
   const pages=[...doc.querySelectorAll("section.page")];
   return {count:pages.length,marked:pages.every(p=>p.textContent.includes("PROJET DE REVUE • NON VALABLE")),body:doc.body.textContent,demoQr:doc.querySelector("img.qr")?.getAttribute("data-preview-qr-target"),qrImage:doc.querySelector("img.qr")?.getAttribute("src"),headers:pages.every(p=>p.querySelector(".logo-crop img")&&p.querySelector(".issuer-site a")?.getAttribute("href")==="https://www.certif-scope.com"&&p.querySelector(".rule")&&p.querySelector("footer")),html:window.__reportDraftHtml};
  });
  assert.equal(draft.count,4);
  assert.equal(draft.marked,true);
  assert.equal(draft.demoQr,origin+"/fr/verify/bilan/?id=REVIEW-LOCAL");
  assert.ok(draft.qrImage.startsWith("data:image/png;base64,"));
  const png=Buffer.from(draft.qrImage.split(",")[1],"base64");
  assert.equal(png.readUInt32BE(16),600);
  assert.equal(png.readUInt32BE(20),600);
  assert.equal(draft.headers,true);
  assert.match(draft.body,/QR de démonstration uniquement/);
  assert.doesNotMatch(draft.body,/QR non émis/);
  assert.match(draft.body,/Non disponible/);
  assert.match(draft.body,/ATTESTATION INDICATIVE D’ÉMISSIONS DE CARBONE/);
  assert.match(draft.body,/DÉCLARANT/);
  assert.match(draft.body,/Scope 2 – méthode géographique/);
  const verification=await fetch(draft.demoQr);
  assert.equal(verification.status,200);
  const verifyHtml=await verification.text();
  assert.match(verifyHtml,/Aperçu non émis/);
  assert.doesNotMatch(verifyHtml,/data-verification-record/);
  assert.match(draft.body,/3,0235/);
  assert.match(draft.body,/24,573/);
  // Compare the actual anonymous CSV download with the same four-page
  // report for a mixed electricity/gas/diesel case; no server or payment.
  await page.click(root+" [data-download-diagnostic-csv]");
  const mixedCsvName="certif-scope-simulation-2025.csv";
  const mixedCsvEnd=Date.now()+5000;
  while(!fs.existsSync(csvDir+"/"+mixedCsvName)&&Date.now()<mixedCsvEnd){
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  assert.ok(fs.existsSync(csvDir+"/"+mixedCsvName),"CSV 2025 absent");
  const mixedCsv=fs.readFileSync(csvDir+"/"+mixedCsvName,"utf8");
  const csvRows=mixedCsv.replace(/^\uFEFF/,"").trimEnd().split("\r\n").map(row=>row.split(";"));
  const csvHeader=csvRows.shift();
  const col=name=>{const index=csvHeader.indexOf(name);assert.ok(index>=0,"CSV header "+name);return index;};
  const summary=csvRows.find(row=>row[0]==="resume");
  assert.equal(Number(summary[col("emissions_tco2e")]),3.0235);
  // The CSV retains full precision; the PDF displays energy to 3 decimals.
  const energyMwh=Number(summary[col("energie_totale_mwh")]);
  assert.ok(Math.abs(energyMwh-24.5726666666667)<1e-12);
  assert.equal(energyMwh.toFixed(3),"24.573");
  const indicator=name=>csvRows.find(row=>row[0]==="indicateur_b3"&&row[col("indicateur_b3")]===name);
  assert.equal(Number(indicator("scope1")[col("valeur_n")]),2.7835);
  assert.equal(Number(indicator("scope2")[col("valeur_n")]),0.24);
  assert.doesNotMatch(mixedCsv,/Entreprise fictive|Déclarant fictif|000000000/);

  const draftPage=await browser.newPage();
  try{
   await draftPage.setRequestInterception(true);
   draftPage.on("request",r=>r.url().startsWith("data:")||r.url()==="about:blank"?r.continue():r.abort());
   await draftPage.setContent(draft.html,{waitUntil:"load"});
   await draftPage.evaluate(async()=>{await Promise.all([...document.images].map(img=>img.decode()));});
   assert.equal(await draftPage.$eval("img.qr",img=>img.naturalWidth>0),true);
   const pdf=Buffer.from(await draftPage.pdf({preferCSSPageSize:true,printBackground:true}));
   assert.equal((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length,4);
  }finally{await draftPage.close();}
  assert.deepEqual(errors,[]);assert.deepEqual(api,[]);
  console.log("PASS customer CSV 2025: actual diagnostic, active local report button, four non-valid printable pages, no payment or API");
  console.log("PASS",width,"three steps, conditional sources, unknown preserved, back navigation, complete/partial results, no API; automated elapsed ms",Date.now()-start,"(not a human duration test)");
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
