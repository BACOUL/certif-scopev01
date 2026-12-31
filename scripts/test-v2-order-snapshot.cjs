const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),ts=require("typescript"),path=require("node:path");
const cache=new Map();
let legacySessionCalls=0, legacySessionParams;
const fixtureEnv={STRIPE_PRICE_ID:"price_fixture",NEXT_PUBLIC_BASE_URL:"https://example.invalid",STRIPE_SECRET_KEY:"fixture-only",STRIPE_WEBHOOK_SECRET:"fixture-webhook",RESEND_API_KEY:"fixture-only",CLOUDFLARE_ACCOUNT_ID:"fixture-only",CF_KV_NAMESPACE_ID:"fixture-only",CLOUDFLARE_API_TOKEN:"fixture-only",KEY_SECRET:"fixture-only"};
const stripeOffline=new (require("stripe"))("fixture-only");
let networkCalls=0,mailCalls=0;
class ResponseFixture{
 constructor(body,options){this.body=body;this.status=options?.status??200}
 static json(body,options){return new ResponseFixture(body,options)}
}
class StripeFixture{
 constructor(){this.webhooks=stripeOffline.webhooks;this.checkout={sessions:{create:async params=>{legacySessionCalls++;legacySessionParams=params;return {url:"https://example.invalid/fixture-checkout"};}}};}
}
function requireFixture(n,name){
 if(n==="server-only")return {};
 if(n==="next/server")return {NextResponse:ResponseFixture};
 if(n==="next/headers")return {cookies:async()=>({get:()=>undefined})};
 if(n==="stripe")return {default:StripeFixture};
 if(n==="resend")return {Resend:class{constructor(){this.emails={send:async()=>{mailCalls++;throw Error("MAIL_NOT_ALLOWED")}}}}};
 if(n==="@/lib/eu-flow" && name.startsWith("../app/"))return {isEuNonCoreLocale:()=>false};
 if(n==="@/lib/key-download")return {authorizeKeyDownload:()=>{throw Error("LEGACY_DOWNLOAD_NOT_ALLOWED")}};

 if(n.startsWith("@/lib/"))return load(n.slice(6));
 if(n.startsWith("."))return load(path.posix.join(path.posix.dirname(name),n));
 return require(n);
}
function load(name){
 name=path.posix.normalize(name);
 if(cache.has(name))return cache.get(name).exports;
 const box={exports:{}};cache.set(name,box);
 let source=fs.readFileSync(name.startsWith("../app/")?"src/"+name.slice(3)+".ts":"src/lib/"+name+".ts","utf8");
 // Inspect the preserved private handler only inside this offline VM. The
 // production module never exports this test entry point, and the public
 // candidate guard is exercised separately below.
 if(["../app/api/checkout/route","../app/api/stripe/webhook/route"].includes(name)){
   assert.match(source,/async function legacyPOST\(req: Request\)/);
   source+="\nexport { legacyPOST as fixtureLegacyPOST };\n";
 }
 vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:box,exports:box.exports,require:n=>requireFixture(n,name),Buffer,AbortSignal,TextDecoder,Uint8Array,process:{env:fixtureEnv},console,fetch:async()=>{networkCalls++;throw Error("NETWORK_NOT_ALLOWED")}});
 return box.exports;
}
const {prepareFictionalReviewOrder,loadPaidFictionalReviewOrder}=load("review-order-snapshot");
const {CATEGORIES}=load("carbon/factors");
const {REVIEW_GEOGRAPHY}=load("carbon/period");
(async()=>{
 const fixture={locale:"fr",company:"ATELIER HORIZON — Société fictive",identifier:"TEST-ONLY",country:"FR",geography:REVIEW_GEOGRAPHY,year:2023,start:"2023-01-01",end:"2023-12-31",boundary:"Un site administratif",declarant:"Responsable fictif",confirmed:true,exclusions:"",sources:Object.fromEntries(CATEGORIES.map(k=>[k,k==="electricity"||k==="gas"?"known":"not_applicable"])),activities:[{id:"e",kind:"electricity",quantity:12000,unit:"kWh",renewableEnergyKwh:8000,quality:"invoice",evidence:"FACTURE-FICTIVE-E"},{id:"g",kind:"gas_pci",quantity:18000,unit:"kWh PCI",renewableEnergyKwh:0,quality:"invoice",evidence:"FACTURE-FICTIVE-G"}]};
 // Test both the actual fail-closed public entry and the preserved legacy
 // contract through the isolated VM-only private export.
 const {POST:publicCheckout,fixtureLegacyPOST:POST}=load("../app/api/checkout/route");
 const request=body=>new Request("http://127.0.0.1/api/checkout",{method:"POST",body:JSON.stringify(body)});
 const assessment={...fixture,identifier:"123456789"};
 const b3={productVersion:"b3-v2",assessment};
 assert.equal((await publicCheckout(request(b3))).status,403);
 assert.equal((await publicCheckout(request({companyName:"Fictive"}))).status,403);
 assert.equal(legacySessionCalls,0);
 // A correctly authorized development-only request must still return a
 // calculated result without opening Stripe.
 fixtureEnv.NODE_ENV="development";
 fixtureEnv.NEXT_PUBLIC_CS_LOCAL_REVIEW_CHECKOUT="1";
 const localBody={productVersion:"b3-v2",assessment:{...fixture,company:"Entreprise fictive de recette",identifier:"000000000",declarant:"Déclarant fictif"}};
 const localRequest=new Request("http://127.0.0.1:3100/api/checkout",{method:"POST",headers:{host:"127.0.0.1:3100",origin:"http://127.0.0.1:3100","content-type":"application/json"},body:JSON.stringify(localBody)});
 const local=await publicCheckout(localRequest);
 assert.equal(local.status,200,JSON.stringify(local.body));
 assert.equal(local.body.mode,"local_review");
 assert.equal(local.body.amountCents,8900);
 assert.equal(local.body.energyMwh,30);
 assert.equal(local.body.canPurchase,false);
 assert.equal(local.body.orderScope,"combustion_excluded");
 const electricity={...assessment,sources:{...assessment.sources,gas:"not_applicable"},activities:assessment.activities.slice(0,1)};
 const localElectric={...localBody,assessment:{...localBody.assessment,sources:electricity.sources,activities:electricity.activities}};
 const witness=await publicCheckout(new Request(localRequest.url,{method:"POST",headers:localRequest.headers,body:JSON.stringify(localElectric)}));
 assert.equal(witness.status,200);
 assert.equal(witness.body.orderScope,"reference_matched");
 assert.equal(witness.body.energyMwh,12);
 assert.equal(witness.body.canPurchase,false);
 assert.equal(legacySessionCalls,0);
 delete fixtureEnv.NODE_ENV;delete fixtureEnv.NEXT_PUBLIC_CS_LOCAL_REVIEW_CHECKOUT;
 const check=async(body,status,error,reason)=>{
   const response=await POST(request(body));
   assert.equal(response.status,status,JSON.stringify(response.body));
   assert.equal(response.body.error,error);
   assert.equal(response.body.reason,reason);
 };
 await check(b3,422,"B3_SCOPE_EXCLUDED","combustion_excluded");
 await check({...b3,assessment:electricity},503,"ISSUANCE_DISABLED");
 for (const [year,reason] of [[2025,"annual_rte_review"],[2026,"year_unavailable"]]) {
   await check({...b3,assessment:{...electricity,year,start:year+"-01-01",end:year+"-12-31"}},422,"B3_SCOPE_EXCLUDED",reason);
 }
 await check({...b3,orderScope:"reference_matched"},400,"INVALID_B3_REQUEST");
 console.log("PASS B3: protected local scope control, no sale, offline mixed/2025/2026 refusals before issuance.");
 await check({...b3,totalCO2e:0},400,"INVALID_B3_REQUEST");
 await check({...b3,assessment:{...assessment,totalCO2e:0}},400,"INVALID_ASSESSMENT");
 await check({...b3,assessment:{...assessment,simulationOnly:true}},400,"INVALID_ASSESSMENT");
 await check({...b3,assessment:{...assessment,identifier:"123"}},400,"INVALID_B3_IDENTITY");
 await check({...b3,assessment:{...assessment,sources:{...assessment.sources,refrigerants:"unknown"}}},422,"B3_DATA_INCOMPLETE");
 await check({...b3,productVersion:"unknown"},400,"UNSUPPORTED_PRODUCT_VERSION");
 await check({...b3,assessment:{...assessment,company:"x".repeat(140000)}},413,"BODY_TOO_LARGE");
 assert.equal((await POST(new Request("http://127.0.0.1/api/checkout",{method:"POST",body:"{"}))).status,400);
 assert.equal(legacySessionCalls,0);
 const legacy=await POST(request({companyName:"Fictive",companySector:"services",entityIdentifier:"123456789",year:"2023",country:"FR",countryCode:"FR",totalCO2e:2,methodology:"historical",attestationLocale:"fr",siteLocale:"fr"}));
 assert.equal(legacy.status,200);assert.equal(legacySessionCalls,1);
 assert.equal(legacySessionParams.metadata.product,"certif-scope-attestation");
 assert.equal(legacySessionParams.metadata.totalCO2e,"2");
 assert.equal(legacySessionParams.line_items[0].price,"price_fixture");
 assert.equal(legacySessionParams.line_items[0].quantity,1);
 console.log("PASS legacy checkout endpoint: B3 strict recalculation, disabled release, invalid versions and payloads rejected; legacy Stripe payload retained in offline fixture.");
 const redeem=load("../app/api/redeem-key/route").POST;
 assert.equal((await redeem(request({...b3,accessKey:"fictional"}))).status,503);
 assert.equal((await redeem(request({...b3,productVersion:"unknown"}))).status,400);
 const {POST:publicWebhook,fixtureLegacyPOST:webhook}=load("../app/api/stripe/webhook/route");
 const eventBody=JSON.stringify({id:"evt_fixture",type:"checkout.session.completed",data:{object:{id:"cs_test_fixture",metadata:{product:"certif-scope-v2"}}}});
 const signature=stripeOffline.webhooks.generateTestHeaderString({payload:eventBody,secret:fixtureEnv.STRIPE_WEBHOOK_SECRET});
 const hookRequest=sig=>new Request("http://127.0.0.1/api/stripe/webhook",{method:"POST",body:eventBody,headers:{"stripe-signature":sig}});
 assert.equal((await publicWebhook(hookRequest("invalid"))).status,403);
 assert.equal((await publicWebhook(hookRequest(signature))).status,403);
 assert.equal((await webhook(hookRequest("invalid"))).status,400);
 assert.equal((await webhook(hookRequest(signature))).status,503);
 assert.equal(networkCalls,0);assert.equal(mailCalls,0);
 console.log("PASS B3 credit and signed webhook guards: no KV call, mail, or legacy delivery.");
 let saved,paid=false;
 const query=async(sql,params)=>{
  if(sql.includes("prepare_test_order")){
    assert.match(params[0],/^[a-f0-9]{48}$/);
    saved={id:params[0],body:params[1],sha256:params[2]};
    return [{changed:true}];
  }
  if(sql.includes("read_paid_test_snapshot")){
    assert.equal(params[0],saved.id);
    return paid?[{body:saved.body,sha256:saved.sha256}]:[];
  }
  throw Error("Unexpected SQL");
 };
 const created=await prepareFictionalReviewOrder(query,JSON.stringify(fixture));
 assert.equal(created.id,saved.id);
 assert.equal(created.snapshotSha256,saved.sha256);
 assert.ok(!JSON.stringify(created).includes(fixture.company));
 assert.equal(await loadPaidFictionalReviewOrder(query,created.id),null);
 paid=true;
 const loaded=await loadPaidFictionalReviewOrder(query,created.id);
 assert.equal(loaded.record.calculation.report.energy.value,30);
 assert.equal(loaded.record.eligibility.canPurchase,false);
 assert.equal(loaded.snapshotSha256,saved.sha256);
 const original=saved.body;saved.body=saved.body.replace("12000","12001");
 assert.notEqual(saved.body,original);
 await assert.rejects(loadPaidFictionalReviewOrder(query,created.id),/SNAPSHOT_INTEGRITY_FAILURE/);
 saved.body=original;
 await assert.rejects(prepareFictionalReviewOrder(query,JSON.stringify({...fixture,identifier:"123456789"})),/FICTIONAL_FIXTURE_REQUIRED/);
 await assert.rejects(loadPaidFictionalReviewOrder(query,"unknown"),/INVALID_ORDER_ID/);
 console.log("PASS V2 server calculation snapshot: exact archived calculation, payment-gated load, tamper rejection, fictional-only identity and private browser response.");
})().catch(e=>{console.error(e);process.exitCode=1});
