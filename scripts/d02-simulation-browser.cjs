const assert=require("node:assert/strict"),fs=require("node:fs"),puppeteer=require("puppeteer-core");
const origin="http://127.0.0.1:3100", root="#simulation-fournisseur";
const out="artifacts/d02-simulation";fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-background-networking"]});
 try{
 for(const width of [390,1280]){
  const page=await browser.newPage();await page.setViewport({width,height:900});
  const errors=[],api=[];page.on("pageerror",e=>errors.push(e.message));
  await page.setRequestInterception(true);
  page.on("request",async q=>{try{const u=new URL(q.url());if(u.origin===origin&&(!["GET","HEAD"].includes(q.method())||u.pathname.startsWith("/api/")))api.push(q.method()+" "+u.pathname);if(["data:","blob:"].includes(u.protocol)||(u.origin===origin&&["GET","HEAD"].includes(q.method())&&!u.pathname.startsWith("/api/")))await q.continue();else await q.abort();}catch{}});
  const res=await page.goto(origin+"/fr/generate/",{waitUntil:"networkidle2"});assert.equal(res.status(),200);
  const step=async n=>{await page.waitForFunction((root,n)=>document.querySelector(root+" [aria-current=step]")?.textContent?.trim().startsWith(n+"."),{},root,n);};
  const click=async text=>{const found=await page.evaluate((root,text)=>{const b=[...document.querySelectorAll(root+" button")].find(b=>b.textContent.trim()===text&&b.getClientRects().length);if(!b)return false;b.click();return true;},root,text);assert.ok(found,"Missing button "+text);};
  const fill=async(sel,value)=>{await page.waitForSelector(sel,{visible:true});await page.type(sel,value);};
  const labelInput=async(label,value)=>{const target=await page.evaluate((root,label)=>{const l=[...document.querySelectorAll(root+" label")].find(l=>l.textContent.trim().startsWith(label)&&l.querySelector("input"));const el=l?.querySelector("input");if(!el)return false;el.setAttribute("data-test-input","active");return true;},root,label);assert.ok(target,label);await fill(root+" [data-test-input=active]",value);await page.$eval(root+" [data-test-input=active]",el=>el.removeAttribute("data-test-input"));};
  await step(1);assert.equal(await page.$(root+" [data-source]"),null);
  await click("Continuer vers mes consommations");await step(1);
  await labelInput("Entreprise","Entreprise fictive");assert.match(await page.$eval(root+" form input[value^='Toute l’entreprise']",el=>el.value),/Toute l’entreprise/);
  assert.equal(await page.evaluate(root=>document.querySelectorAll(root+" form input[type=text], "+root+" form input:not([type])").length,root),2);
  await page.select(root+" form select","2024");
  await page.click(root+" form input[type=checkbox]");
  await page.screenshot({path:out+"/"+width+"-step1.png"});
  const start=Date.now();await click("Continuer vers mes consommations");await step(2);
  assert.equal(await page.$eval(root+" [data-source=electricity]",el=>el.value),"unreviewed");
  assert.equal(await page.$eval(root+" [data-source=purchased_heat]",el=>el.closest("details")?.open),false);
  await page.select(root+" [data-source=electricity]","known");
  await page.select(root+" [data-source=gas]","unknown");
  await click("Les autres sources ne concernent pas mon entreprise");
  assert.equal(await page.$eval(root+" [data-source=gas]",el=>el.value),"unknown");
  assert.equal(await page.$eval(root+" [data-source=processes]",el=>el.value),"not_applicable");
  await fill(root+" [data-source-card=electricity] [data-quantity]","12000");
  assert.equal(await page.$(root+" [data-renewable-percent]"),null);
  await page.select(root+" [data-source-card=electricity] [data-quality]","invoice");
  const pct=root+" [data-source-card=electricity] [data-renewable-percent]";
  await fill(pct,"101");await page.waitForFunction(sel=>document.querySelector(sel)?.getAttribute("aria-invalid")==="true",{},pct);
  assert.match(await page.$eval(root,el=>el.innerText),/Saisissez un pourcentage entre 0 et 100/);
  assert.doesNotMatch(await page.$eval(root,el=>el.innerText),/RENEWABLE_EXCEEDS_TOTAL_ENERGY/);
  await page.click(pct,{clickCount:3});await page.keyboard.press("Backspace");await page.type(pct,"30");
  await page.waitForFunction(sel=>document.querySelector(sel)?.getAttribute("aria-invalid")==="false",{},pct);
  assert.equal(await page.$eval(root+" [data-source-card=electricity] details:last-of-type",el=>el.open),false);
  await page.click(root+" form input[type=checkbox]");
  await page.screenshot({path:out+"/"+width+"-step2.png",fullPage:true});
  await click("Calculer ma simulation gratuite");await step(3);
  assert.match(await page.$eval(root,el=>el.innerText),/Total scopes 1 et 2 indisponible/);
  assert.doesNotMatch(await page.$eval(root,el=>el.innerText),/Répartition des émissions déclarées/);
  await click("Modifier mes données");await step(2);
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
  await page.click(root+" form input[type=checkbox]");
  await click("Calculer ma simulation gratuite");await step(3);
  assert.match(await page.$eval(root,el=>el.innerText),/0,455 tCO₂e/);
  await click("Modifier mes données");await step(2);
  await page.evaluate(root=>[...document.querySelectorAll(root+" [data-source-card=electricity] button")].filter(b=>b.textContent.trim()==="Retirer ce relevé")[1].click(),root);
  await page.waitForFunction(sel=>document.querySelectorAll(sel).length===1,{},electricityInputs);

  await page.click(root+" form input[type=checkbox]");
  await click("Calculer ma simulation gratuite");await step(3);
  const text=await page.$eval(root,el=>el.innerText);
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
  await page.click(root+" form input[type=checkbox]");await click("Calculer ma simulation gratuite");await step(3);
  assert.match(await page.$eval(root,el=>el.innerText),/0,249 tCO₂e|Scope 1 :|Émissions directes/);
  assert.deepEqual(errors,[]);assert.deepEqual(api,[]);
  console.log("PASS",width,"three steps, conditional sources, unknown preserved, back navigation, complete/partial results, no API; automated elapsed ms",Date.now()-start,"(not a human duration test)");
  await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
