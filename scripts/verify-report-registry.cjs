const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const vm = require("node:vm");
const moduleBox = {exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync("src/lib/report-verification-v2.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:moduleBox,exports:moduleBox.exports,require,Buffer});
const {createReportToken,reportVerificationUrl,pdfSha256,matchesReportPdf,lookupReport}=moduleBox.exports;
(async()=>{
  const token=createReportToken(), pdf=Buffer.from("%PDF-1.4\nfictional test bytes");
  assert.match(token,/^[a-f0-9]{48}$/);
  assert.notEqual(token,createReportToken());
  assert.equal(reportVerificationUrl(token),"https://www.certif-scope.com/fr/verify/bilan/?id="+token);
  assert.throws(()=>reportVerificationUrl("bad-token"),/INVALID_REPORT_TOKEN/);
  const digest=pdfSha256(pdf);
  assert.ok(matchesReportPdf(pdf,digest));
  assert.ok(!matchesReportPdf(Buffer.concat([pdf,Buffer.from("x")]),digest));
  assert.ok(!matchesReportPdf(pdf,"invalid"));
  const record={token,reference:"CS-DEMO-0001",company:"ENTREPRISE FICTIVE",siren:"000000000",periodStart:"2023-01-01",periodEnd:"2023-12-31",issuedDate:"2026-11-29",status:"valid",pdfSha256:digest,privateData:"NOT-PUBLIC"};
  for(const status of ["valid","replaced","revoked"]){
    const result=await lookupReport({findByToken:async()=>({...record,status})},token);
    assert.equal(result.state,"found");
    assert.equal(result.record.status,status);
    assert.equal(result.record.siren,"000000000");
    assert.equal(result.record.pdfSha256,digest);
    assert.equal(Object.keys(result.record).sort().join(","),"company,issuedDate,pdfSha256,periodEnd,periodStart,reference,siren,status");
  }
  assert.equal((await lookupReport({findByToken:async()=>null},token)).state,"unknown");
  assert.equal((await lookupReport({findByToken:async()=>{throw Error("offline")}},token)).state,"unavailable");
  for(const patch of [{token:createReportToken()},{siren:"wrong"},{status:"other"},{periodEnd:"2023-02-31"},{pdfSha256:"bad"},{company:""},{issuedDate:"2022-01-01"}]){
    assert.equal((await lookupReport({findByToken:async()=>({...record,...patch})},token)).state,"unavailable");
  }
  assert.equal((await lookupReport({findByToken:async()=>{throw Error("must not query")}},["a","b"])).state,"unknown");
  console.log("PASS V2 registry contract: opaque QR, final PDF integrity, privacy projection, three statuses, malformed/unknown/unavailable records.");
})().catch(err=>{console.error(err);process.exitCode=1;});
