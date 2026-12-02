const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),ts=require("typescript"),path=require("node:path");
const cache=new Map();
let legacySessionCalls=0, legacySessionParams;
const fixtureEnv={STRIPE_PRICE_ID:"price_fixture",NEXT_PUBLIC_BASE_URL:"https://example.invalid",STRIPE_SECRET_KEY:"fixture-only"};
class StripeFixture{
 constructor(){this.checkout={sessions:{create:async params=>{legacySessionCalls++;legacySessionParams=params;return {url:"https://example.invalid/fixture-checkout"};}}};}
}
function requireFixture(n,name){
 if(n==="server-only")return {};
 if(n==="next/server")return {NextResponse:{json:(body,options)=>({body,status:options?.status??200})}};
 if(n==="next/headers")return {cookies:async()=>({get:()=>undefined})};
 if(n==="stripe")return {default:StripeFixture};
 if(n.startsWith("@/lib/"))return load(n.slice(6));
 if(n.startsWith("."))return load(path.posix.join(path.posix.dirname(name),n));
 return require(n);
}
function load(name){
 name=path.posix.normalize(name);
 if(cache.has(name))return cache.get(name).exports;
 const box={exports:{}};cache.set(name,box);
 vm.runInNewContext(ts.transpileModule(fs.readFileSync(name.startsWith("../app/")?"src/"+name.slice(3)+".ts":"src/lib/"+name+".ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:box,exports:box.exports,require:n=>requireFixture(n,name),Buffer,AbortSignal,TextDecoder,Uint8Array,process:{env:fixtureEnv},console});
 return box.exports;
}
const {prepareFictionalReviewOrder,loadPaidFictionalReviewOrder}=load("review-order-snapshot");
const {CATEGORIES}=load("carbon/factors");
const {REVIEW_GEOGRAPHY}=load("carbon/period");
(async()=>{
 const fixture={locale:"fr",company:"ATELIER HORIZON — Société fictive",identifier:"TEST-ONLY",country:"FR",geography:REVIEW_GEOGRAPHY,year:2023,start:"2023-01-01",end:"2023-12-31",boundary:"Un site administratif",declarant:"Responsable fictif",confirmed:true,exclusions:"",sources:Object.fromEntries(CATEGORIES.map(k=>[k,k==="electricity"||k==="gas"?"known":"not_applicable"])),activities:[{id:"e",kind:"electricity",quantity:12000,unit:"kWh",renewableEnergyKwh:8000,quality:"invoice",evidence:"FACTURE-FICTIVE-E"},{id:"g",kind:"gas_pci",quantity:18000,unit:"kWh PCI",renewableEnergyKwh:0,quality:"invoice",evidence:"FACTURE-FICTIVE-G"}]};
 // Call the actual existing route handler directly, bypassing only the
 // preview proxy for this offline unit test. No network or Stripe SDK call.
 const {POST}=load("../app/api/checkout/route");
 const request=body=>new Request("http://127.0.0.1/api/checkout",{method:"POST",body:JSON.stringify(body)});
 const assessment={...fixture,identifier:"123456789"};
 const b3={productVersion:"b3-v2",assessment};
 const check=async(body,status,error)=>{
   const response=await POST(request(body));
   assert.equal(response.status,status,JSON.stringify(response.body));
   assert.equal(response.body.error,error);
 };
 await check(b3,503,"ISSUANCE_DISABLED");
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
