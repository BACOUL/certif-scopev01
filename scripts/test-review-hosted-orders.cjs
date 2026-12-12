const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),ts=require("typescript");
function load(name){
  const module={exports:{}};
  const source=ts.transpileModule(fs.readFileSync("src/lib/"+name+".ts","utf8"),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
  }).outputText;
  vm.runInNewContext(source,{module,exports:module.exports,require:n=>n==="server-only"?{}:n.startsWith("./")?load(n.slice(2)):require(n),URL,AbortSignal,fetch});
  return module.exports;
}
const {createHostedReviewOrderQuery}=load("review-hosted-orders");
const env={VERCEL_ENV:"preview",VERCEL_URL:"certif-scope-revue-2026-fixture-jeason1.vercel.app",
  CS_REVIEW_REGISTRY_URL:"https://ruuyieypopvyxmmylsyy.supabase.co",
  CS_REVIEW_REGISTRY_PUBLISHABLE_KEY:"sb_publishable_fake-for-unit-tests",
  CS_REVIEW_REGISTRY_ORDER_TOKEN:"a".repeat(64)};
const id="b".repeat(48);
const report="SELECT reference,token,pdf,pdf_sha256 FROM cs_v2.reports WHERE order_id=$1";
const prepare="SELECT cs_v2.prepare_test_order($1,$2,$3) AS changed";
(async()=>{
  assert.throws(()=>createHostedReviewOrderQuery({...env,VERCEL_ENV:"production"}),/REVIEW_PREVIEW_REQUIRED/);
  assert.throws(()=>createHostedReviewOrderQuery({...env,VERCEL_URL:"certif-scopev01-fake-jeason1.vercel.app"}),/INVALID_REVIEW_ORIGIN/);
  assert.throws(()=>createHostedReviewOrderQuery({...env,CS_REVIEW_REGISTRY_URL:"https://invalid.example"}),/REVIEW_ORDER_REGISTRY_CONFIG/);
  let calls=0;
  const query=createHostedReviewOrderQuery(env,async(url,options)=>{
    calls++;
    assert.equal(url,env.CS_REVIEW_REGISTRY_URL+"/rest/v1/rpc/cs_review_orders");
    assert.equal(options.headers["x-cs-registry-orders"],env.CS_REVIEW_REGISTRY_ORDER_TOKEN);
    assert.equal(options.redirect,"error");
    assert.deepEqual(JSON.parse(options.body),{operation:"report",parameters:[id]});
    return Response.json([{reference:"CS-TEST-UNIT",pdf_base64:"JVBERi0=\n"}]);
  });
  await assert.rejects(query("SELECT 1",[]),/REVIEW_ORDER_OPERATION_NOT_ALLOWED/);
  assert.equal(calls,0);
  const [row]=await query(report,[id]);
  assert.equal(row.pdf.toString(),"%PDF-");
  assert.equal("pdf_base64" in row,false);
  const conflict=createHostedReviewOrderQuery(env,async()=>Response.json({message:"SNAPSHOT_CONFLICT",details:"not for the client"},{status:400}));
  await assert.rejects(conflict(prepare,[id,"{}","sha"]),{message:"SNAPSHOT_CONFLICT"});
  await assert.rejects(conflict(report,[id]),{message:"REVIEW_ORDER_REGISTRY_UNAVAILABLE"});
  console.log("PASS isolated hosted-order transport: preview only, allowed operations, response and error mapping");
})().catch(error=>{console.error(error);process.exitCode=1;});
