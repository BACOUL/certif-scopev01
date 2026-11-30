const assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm"),ts=require("typescript"),path=require("node:path"),os=require("node:os");
const {DatabaseSync}=require("node:sqlite");
const cache=new Map();
function load(name){
 if(cache.has(name))return cache.get(name).exports;
 const box={exports:{}};cache.set(name,box);
 vm.runInNewContext(ts.transpileModule(fs.readFileSync("src/lib/"+name+".ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:box,exports:box.exports,require:n=>n.startsWith("./")?load(n.slice(2)):require(n),Buffer,fetch:()=>{throw Error("NETWORK_FORBIDDEN")},AbortSignal});
 return box.exports;
}
const {createReportToken,lookupReport,pdfSha256}=load("report-verification-v2");
const {createRegistry,registerV2Report,revokeV2Report,replaceV2Report,dedicatedD1Query}=load("report-registry-d1");
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"cs-registry-"));
 const dbFile=path.join(dir,"fixture.sqlite");
 let db=new DatabaseSync(dbFile);
 try{
  db.exec("PRAGMA foreign_keys=ON");
  db.exec(fs.readFileSync("database/v2-report-registry.sql","utf8"));
  const query=async(sql,params)=>db.prepare(sql).all(...params);
  const registry=createRegistry(query);
  const sample=(n,overrides={})=>({token:createReportToken(),reference:"CS-FICTIF-"+n,company:"ENTREPRISE FICTIVE",siren:"000000000",periodStart:"2023-01-01",periodEnd:"2023-12-31",issuedDate:"2026-11-29",status:"valid",pdfSha256:pdfSha256(Buffer.from("fictional PDF "+n)),...overrides});
  const first=sample(1);
  await registerV2Report(query,"order-1",first);
  await Promise.all(Array.from({length:10},()=>registerV2Report(query,"order-1",first)));
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM v2_reports").get().n,1);
  await assert.rejects(registerV2Report(query,"order-1",sample(2)),/ISSUANCE_CONFLICT/);
  await assert.rejects(registerV2Report(query,"order-2",{...first,reference:"CS-FICTIF-2"}));
  await assert.rejects(registerV2Report(query,"order-3",{...first,token:createReportToken()}));
  assert.equal((await lookupReport(registry,first.token)).record.status,"valid");
  assert.equal((await lookupReport(registry,createReportToken())).state,"unknown");
  const other=sample(4,{siren:"111111111"});await registerV2Report(query,"order-4",other);
  assert.equal(await replaceV2Report(query,first.token,other.token),false);
  const replacement=sample(5);await registerV2Report(query,"order-5",replacement);
  assert.equal(await replaceV2Report(query,first.token,replacement.token),true);
  assert.equal((await lookupReport(registry,first.token)).record.status,"replaced");
  assert.equal(await revokeV2Report(query,first.token),false);
  assert.equal(await revokeV2Report(query,replacement.token),true);
  assert.equal(await revokeV2Report(query,replacement.token),false);
  assert.throws(()=>db.prepare("UPDATE v2_reports SET company=? WHERE token=?").run("ALTERED",first.token),/IMMUTABLE_REPORT/);
  assert.throws(()=>db.prepare("UPDATE v2_reports SET status='valid', replaced_by=NULL WHERE token=?").run(first.token),/IMMUTABLE_REPORT/);
  db.close();db=new DatabaseSync(dbFile);
  assert.equal((await lookupReport(createRegistry(query),first.token)).record.status,"replaced");
  assert.equal((await lookupReport(createRegistry(query),replacement.token)).record.status,"revoked");
  const d1=dedicatedD1Query({accountId:"a".repeat(32),databaseId:"a".repeat(36),apiToken:"fixture"},async(url,init)=>{
   assert.match(url,/api.cloudflare.com\/client\/v4\/accounts\//);
   assert.equal(init.method,"POST");assert.equal(init.cache,"no-store");
   const body=JSON.parse(init.body);assert.deepEqual(body.params,[first.token]);
   return {ok:true,json:async()=>({success:true,result:[{success:true,results:[first]}]})};
  });
  assert.equal((await lookupReport(createRegistry(d1),first.token)).state,"found");
  const bad=dedicatedD1Query({accountId:"a".repeat(32),databaseId:"a".repeat(36),apiToken:"fixture"},async()=>({ok:false}));
  assert.equal((await lookupReport(createRegistry(bad),first.token)).state,"unavailable");
  console.log("PASS V2 transactional SQLite registry: 10 repeated registrations, unique order/token/reference, immutable identity/hash, same-entity replacement, revocation, reopen persistence, mocked D1 read and outage.");
 }finally{try{db.close()}catch{}fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
