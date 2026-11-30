const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),ts=require("typescript"),path=require("node:path");
const cache=new Map();
function load(name){
 name=path.posix.normalize(name);
 if(cache.has(name))return cache.get(name).exports;
 const box={exports:{}};cache.set(name,box);
 vm.runInNewContext(ts.transpileModule(fs.readFileSync("src/lib/"+name+".ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:box,exports:box.exports,require:n=>n==="server-only"?{}:n.startsWith(".")?load(path.posix.join(path.posix.dirname(name),n)):require(n),Buffer,AbortSignal});
 return box.exports;
}
const {prepareFictionalReviewOrder,loadPaidFictionalReviewOrder}=load("review-order-snapshot");
const {CATEGORIES}=load("carbon/factors");
const {REVIEW_GEOGRAPHY}=load("carbon/period");
(async()=>{
 const fixture={locale:"fr",company:"ATELIER HORIZON — Société fictive",identifier:"TEST-ONLY",country:"FR",geography:REVIEW_GEOGRAPHY,year:2023,start:"2023-01-01",end:"2023-12-31",boundary:"Un site administratif",declarant:"Responsable fictif",confirmed:true,exclusions:"",sources:Object.fromEntries(CATEGORIES.map(k=>[k,k==="electricity"||k==="gas"?"known":"not_applicable"])),activities:[{id:"e",kind:"electricity",quantity:12000,unit:"kWh",renewableEnergyKwh:8000,quality:"invoice",evidence:"FACTURE-FICTIVE-E"},{id:"g",kind:"gas_pci",quantity:18000,unit:"kWh PCI",renewableEnergyKwh:0,quality:"invoice",evidence:"FACTURE-FICTIVE-G"}]};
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
