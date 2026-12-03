// Full offline checkout->real PDF->PostgreSQL->QR lookup->email fixture.
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),ts=require("typescript"),path=require("node:path"),os=require("node:os"),puppeteer=require("puppeteer-core"),Stripe=require("stripe");
const {execFileSync}=require("node:child_process");
const cache=new Map();
function load(name){
 name=path.posix.normalize(name);if(cache.has(name))return cache.get(name).exports;
 const box={exports:{}};cache.set(name,box);
 vm.runInNewContext(ts.transpileModule(fs.readFileSync("src/lib/"+name+".ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:box,exports:box.exports,require:n=>n==="server-only"?{}:n.startsWith(".")?load(path.posix.join(path.posix.dirname(name),n)):require(n),Buffer,AbortSignal,URL,fetch});
 return box.exports;
}
// CI-only psql transport, not production adapter. Bind SQL literals with
// PostgreSQL dollar quoting and random delimiter; all fixture values synthetic.
const query=async(sql,params)=>{
 const bound=sql.replace(/\$(\d+)/g,(_,n)=>{
  const value=params[Number(n)-1];assert.equal(typeof value,"string");
  const tag="$fixture_"+require("node:crypto").randomBytes(12).toString("hex")+"$";
  assert.ok(!value.includes(tag));return tag+value+tag;
 });
 const statement=/^(INSERT|UPDATE)\s/i.test(bound)?"WITH t AS ("+bound+") SELECT coalesce(json_agg(t),'[]'::json) FROM t;":"SELECT coalesce(json_agg(t),'[]'::json) FROM ("+bound+") t;";
 const out=execFileSync("psql",["-X","-qAt","-v","ON_ERROR_STOP=1"],{input:statement+"\n",encoding:"utf8",maxBuffer:40*1024*1024});
 return JSON.parse(out).map(r=>({...r,...(typeof r.pdf==="string"?{pdf:Buffer.from(r.pdf.slice(2),"hex")}:{})}));
};
const {prepareFictionalReviewOrder}=load("review-order-snapshot");
const {createFictionalReviewCompletion}=load("review-finish-checkout");
const {startFictionalReviewCheckout}=load("review-start-checkout");
const {issuePaidReviewReport}=load("review-fulfillment-v2");
const {createPostgresReportRegistry}=load("report-registry-postgres");
const {lookupReport,pdfSha256,createReportToken}=load("report-verification-v2");
const {deliverReviewReport,postgresReviewDeliveryStore}=load("review-delivery-v2");
const {prepareTestPack,beginTestPackCheckout,recordTestPackPayment,redeemFictionalPackCredit}=load("review-packs-v2");
const {CATEGORIES}=load("carbon/factors"),{REVIEW_GEOGRAPHY}=load("carbon/period");
(async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"cs-flow-"));let browser;
 try{
  const fixture={locale:"fr",company:"ATELIER HORIZON — Société fictive",identifier:"TEST-ONLY",country:"FR",geography:REVIEW_GEOGRAPHY,year:2023,previous:{state:"provided",values:{energy:27,scope1:0,scope2:0.6,electricityTotal:11,fuelsTotal:16},comparable:{energy:true,scope1:true,scope2:false,electricityTotal:true,fuelsTotal:true}},start:"2023-01-01",end:"2023-12-31",boundary:"Un site administratif",declarant:"Responsable fictif",confirmed:true,exclusions:"",sources:Object.fromEntries(CATEGORIES.map(k=>[k,k==="electricity"||k==="gas"?"known":"not_applicable"])),activities:[{id:"e",kind:"electricity",quantity:12000,unit:"kWh",renewableEnergyKwh:8000,quality:"invoice",evidence:"FACTURE-FICTIVE-E"},{id:"g",kind:"gas_pci",quantity:18000,unit:"kWh PCI",renewableEnergyKwh:0,quality:"invoice",evidence:"FACTURE-FICTIVE-G"}]};
  const use2025=process.env.CS_TEST_2025==="1";
  if(use2025){
   // Same values as the user's 2025 CSV, with synthetic company and confirmed absence of other sources.
   Object.assign(fixture,{year:2025,start:"2025-01-01",end:"2025-12-31",sources:Object.fromEntries(CATEGORIES.map(k=>[k,k==="electricity"?"known":"not_applicable"])),activities:[{id:"e",kind:"electricity",quantity:12000,unit:"kWh",quality:"invoice",evidence:"FACTURE-FICTIVE-E"}]});
  }
  await assert.rejects(prepareFictionalReviewOrder(query,JSON.stringify({...fixture,previous:{state:"provided",values:{energy:1,energyRenewable:2},comparable:{}}})));
  const id=createReportToken(),order={id};
  const sid="cs_test_"+id,meta={product:"certif-scope-v2",orderId:id,sku:"single"};
  const session={id:sid,url:"https://checkout.stripe.com/c/pay/"+sid,livemode:false,mode:"payment",status:"open",currency:"eur",amount_total:8900,payment_status:"unpaid",client_reference_id:order.id,metadata:meta};
  const idempotencyKeys=[];
  const gateway={getPrice:async()=>({id:"price_fixture",active:true,livemode:false,currency:"eur",unit_amount:8900,type:"one_time"}),createSession:async(_,opts)=>{idempotencyKeys.push(opts.idempotencyKey);return session;}};
  const input={rawAssessment:JSON.stringify(fixture),trustedOrderId:id,priceId:"price_fixture",reviewOrigin:use2025?"https://certif-scope-revue-2026-fixture-jeason1.vercel.app":"http://127.0.0.1:35874"};
  const checkout=await startFictionalReviewCheckout(query,gateway,input);
  assert.equal(checkout.sessionId,sid);
  assert.deepEqual(await startFictionalReviewCheckout(query,gateway,input),checkout);
  const changed=structuredClone(fixture);changed.activities[0].quantity++;
  await assert.rejects(startFictionalReviewCheckout(query,gateway,{...input,rawAssessment:JSON.stringify(changed)}),/SNAPSHOT_CONFLICT/);
  assert.deepEqual(idempotencyKeys,["cs-v2-test-checkout:"+id,"cs-v2-test-checkout:"+id]);
  console.log("PASS snapshot → checkout: stable session on retry; changed assessment rejected before Stripe");
  await assert.rejects(issuePaidReviewReport(query,async()=>{throw Error("must not render")},async()=>"",order.id,"","2026-11-29",input.reviewOrigin),/PAYMENT_REQUIRED/);
  const sdk=new Stripe("sk_test_offline_fixture_not_a_real_key"),secret="whsec_fixture_only";
  const payload=JSON.stringify({id:"evt_fixture",livemode:false,type:"checkout.session.completed",data:{object:{...session,object:"checkout.session",status:"complete",payment_status:"paid"}}});
  const signed={rawBody:payload,signature:sdk.webhooks.generateTestHeaderString({payload,secret})};
  const template=fs.readFileSync("src/lib/attestation-pdf-template.ts","utf8"),marker="const RAW_CERTIF_SCOPE_LOGO_BASE64 = "+String.fromCharCode(96);
  const logo=template.slice(template.indexOf(marker)+marker.length).split(String.fromCharCode(96))[0].trim().match(/^([A-Za-z0-9+/=\s]+?)(?:";)?$/)[1].replace(/\s/g,"");
  browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||"/usr/bin/google-chrome",headless:true,args:["--no-sandbox","--disable-dev-shm-usage","--disable-background-networking"]});
  let renders=0;
  const render=async(html)=>{
    renders++;
    const page=await browser.newPage();
    try{
     await page.setRequestInterception(true);
     page.on("request",r=>r.url().startsWith("data:")||r.url()==="about:blank"?r.continue():r.abort());
     await page.setContent(html,{waitUntil:"load"});await page.emulateMediaType("print");
     await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()));});
     assert.equal(await page.$$eval("section.page",els=>els.length),4);
     const comparison=await page.$eval(".page-4",el=>el.innerText);
     assert.match(comparison,/27,000/);assert.match(comparison,/0,600\*/);assert.match(comparison,/11,000/);assert.match(comparison,/16,000/);
     if(use2025){
      const report=await page.$eval("body",el=>el.innerText);
      assert.match(report,/0,240/);
      assert.match(report,/12,000/);
      assert.match(await page.$eval(".page-3",el=>el.innerText),/RTE, Bilan électrique 2025/);
     }
     assert.doesNotMatch(comparison,/Historique non fourni/);
     assert.equal(await page.$$eval("section.page",els=>els.every(e=>e.innerText.includes("DONNÉES FICTIVES")&&e.innerText.includes("NON VALABLE"))),true);
     return Buffer.from(await page.pdf({preferCSSPageSize:true,printBackground:true}));
    }finally{await page.close()}
  };
 // Explicit opt-in; regular CI uses only its local browser and no provider.
 const renderPdf=process.env.CS_PDFSHIFT_SANDBOX==="1"?load("review-pdfshift").renderReviewPdfWithPdfShift:render;
 const providerRender=async html=>{
  if(renderPdf===render)return render(html);
  renders++;
  return renderPdf(html);
 };
 const makeQr=url=>require("qrcode").toDataURL(url,{errorCorrectionLevel:"M",margin:4,width:360});
  let sends=0, deliveryAttempts=0, mailed, firstAttempt;
  const sender=async({reference,pdf,idempotencyKey})=>{
   deliveryAttempts++;
   assert.match(idempotencyKey,/^review:cs-v2-delivery:/);
   if(use2025&&deliveryAttempts===1){firstAttempt={reference,pdf,idempotencyKey};throw Error("FIXTURE_MAIL_UNAVAILABLE");}
   if(use2025)assert.deepEqual({reference,pdf,idempotencyKey},firstAttempt);
   sends++;mailed={reference,pdf};return "fixture-message-id";
  };
  const complete=createFictionalReviewCompletion({query,sandboxSigningSecret:secret,reviewOrigin:input.reviewOrigin,render:providerRender,makeQr,logo,issuedDate:"2026-11-29",sender});
  assert.equal((await complete({...signed,signature:null})).accepted,false);
  assert.equal(renders,0);
  assert.equal(sends,0);
  if(use2025){
   await assert.rejects(complete(signed),/FIXTURE_MAIL_UNAVAILABLE/);
   await assert.rejects(complete(signed),/REVIEW_DELIVERY_PENDING/);
   assert.equal(sends,0);assert.equal(renders,1);assert.equal(deliveryAttempts,1);
   const elapsed=await query("UPDATE cs_v2.delivery SET claimed_until=clock_timestamp()-interval '1 second' WHERE order_id=$1 RETURNING state",[order.id]);
   assert.equal(elapsed[0].state,"pending");
  }
  const finished=await complete(signed);
  assert.equal(finished.accepted,true);
  assert.equal(finished.delivery,"sent");
  const duplicate=await complete(signed);
  assert.equal(duplicate.reference,finished.reference);
  assert.equal(duplicate.delivery,"already_sent");
  assert.equal(sends,1);
  const committed=await issuePaidReviewReport(query,providerRender,makeQr,order.id,logo,"2026-11-29",input.reviewOrigin);
  assert.equal(finished.reference,committed.reference);
  assert.equal(mailed.reference,committed.reference);
  assert.deepEqual(mailed.pdf,committed.pdf);
  assert.equal(committed.pdfSha256,pdfSha256(committed.pdf));
  const retry=await issuePaidReviewReport(query,providerRender,makeQr,order.id,logo,"2026-11-29",input.reviewOrigin);
  assert.equal(renders,1);assert.equal(retry.token,committed.token);assert.deepEqual(retry.pdf,committed.pdf);
  const file=path.join(tmp,"report.pdf");fs.writeFileSync(file,committed.pdf);
  if(use2025){
   const pages=execFileSync("pdftotext",["-layout",file,"-"],{encoding:"utf8"}).split("\f").filter(page=>page.trim());
   assert.equal(pages.length,4);
   assert.match(pages[2],/RTE, Bilan électrique 2025/);
   assert.match(pages[2],/non comparable par défaut/);
   assert.doesNotMatch(pages[2],/Registre des facteurs : ADEME Base Carbone/);
  }
  if(renderPdf!==render){
   const pages=execFileSync("pdftotext",["-layout",file,"-"],{encoding:"utf8"}).split("\f").filter(page=>page.trim());
   assert.equal(pages.length,4);
   for(const [index,page] of pages.entries()){
    assert.match(page,/DONNÉES FICTIVES.*NON VALABLE/);
    assert.ok(page.includes((index+1)+"/4"));
   }
   if(use2025){
    assert.match(pages[0],/0,240/);
    assert.match(pages[0],/12,000/);
    assert.match(pages[3],/Scope 2.*0,240/);
   }
  }
  execFileSync("pdftoppm",["-f","1","-l","1","-r","300","-png","-singlefile",file,path.join(tmp,"page1")]);
  const decoded=execFileSync("zbarimg",["--quiet","--raw",path.join(tmp,"page1.png")],{encoding:"utf8"}).trim();
  assert.equal(decoded,input.reviewOrigin+"/fr/verify/bilan/?id="+committed.token);
  const record=await lookupReport(createPostgresReportRegistry(query),new URL(decoded).searchParams.get("id"));
  assert.equal(record.state,"found");assert.equal(record.record.reference,committed.reference);assert.equal(record.record.pdfSha256,committed.pdfSha256);
  const delivery=postgresReviewDeliveryStore(query);
  // Same real PostgreSQL database and SDK event verification for the three packs.
  for(const [sku,amount,count] of [["pack5",34900,5],["pack10",59000,10],["pack50",245000,50]]){
   const pack=await prepareTestPack(query,sku),packSid="cs_test_"+pack.id;
   const packSession={...session,id:packSid,url:"https://checkout.stripe.com/c/pay/"+packSid,amount_total:amount,client_reference_id:pack.id,metadata:{product:"certif-scope-v2",orderId:pack.id,sku}};
   const packGateway={getPrice:async()=>({id:"price_packfixture",active:true,livemode:false,currency:"eur",unit_amount:amount,type:"one_time"}),createSession:async params=>{assert.equal(params.line_items[0].price,"price_packfixture");assert.equal(params.metadata.sku,sku);return packSession}};
   assert.equal((await beginTestPackCheckout(query,packGateway,pack.id,"price_packfixture",input.reviewOrigin)).sessionId,packSid);
   assert.equal((await recordTestPackPayment(query,"checkout.session.completed",packSession,"a".repeat(64))).accepted,false);
   const packPayload=JSON.stringify({id:"evt_pack_fixture",type:"checkout.session.completed",data:{object:{...packSession,status:"complete",payment_status:"paid"}}});
   const packEvent=sdk.webhooks.constructEvent(packPayload,sdk.webhooks.generateTestHeaderString({payload:packPayload,secret}),secret);
   const activation=await recordTestPackPayment(query,packEvent.type,packEvent.data.object,"a".repeat(64));
   assert.equal(activation.accepted,true);assert.equal(activation.keys.length,count);assert.equal(activation.changed,true);
   const again=await recordTestPackPayment(query,packEvent.type,packEvent.data.object,"a".repeat(64));
   assert.equal(again.changed,false);assert.equal(JSON.stringify(again.keys),JSON.stringify(activation.keys));
   if(sku==="pack5"){
    const voucherOrder=await prepareFictionalReviewOrder(query,JSON.stringify(fixture));
    assert.equal((await redeemFictionalPackCredit(query,activation.keys[0],voucherOrder.id,voucherOrder.snapshotSha256)).changed,true);
    assert.equal((await redeemFictionalPackCredit(query,activation.keys[0],voucherOrder.id,voucherOrder.snapshotSha256)).changed,false);
    const voucherReport=await issuePaidReviewReport(query,providerRender,makeQr,voucherOrder.id,logo,"2026-11-29",input.reviewOrigin);
    assert.equal(voucherReport.pdfSha256,pdfSha256(voucherReport.pdf));assert.notEqual(voucherReport.token,committed.token);
    let voucherSends=0;
    assert.equal((await deliverReviewReport(delivery,async({pdf})=>{voucherSends++;assert.deepEqual(pdf,voucherReport.pdf);return "voucher-fixture-message-id"},voucherOrder.id)).state,"sent");
    assert.equal(voucherSends,1);
   }
  }
  console.log("PASS integrated packs: existing Stripe prices, signed fixture, stable credit keys, credit-funded four-page report and one delivery.");
  console.log(use2025?"Fixture: 2025, 12000 kWh, scope 2 0.240 tCO2e":"Fixture: historical electricity and gas");
  console.log("PASS full offline V2 flow: actual calculation, signed Stripe fixture, real four-page PDF, decoded registry QR, committed exact bytes and one delivery. "+(renderPdf===render?"No external provider calls.":"PDFShift sandbox returned the PDF."));
 }finally{if(browser)await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
