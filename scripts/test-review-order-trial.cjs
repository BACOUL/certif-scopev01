const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),ts=require("typescript"),path=require("node:path");
function load(name){
  const module={exports:{}};
  const source=ts.transpileModule(fs.readFileSync("src/lib/"+name+".ts","utf8"),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
  }).outputText;
  vm.runInNewContext(source,{module,exports:module.exports,require:n=>n==="server-only"?{}:n.startsWith(".")?load(path.posix.join(path.posix.dirname(name),n)):require(n),URL,URLSearchParams,Buffer,Response,Request,TextDecoder,Intl,Date});
  return module.exports;
}
const {createReviewTrialHandler,reviewTrialFixture}=load("review-order-trial");
const {createReviewSnapshot}=load("carbon/snapshot");
const {reviewOrderTrialOrigin}=load("review-order-trial-state");
const host="certif-scope-revue-2026-fixture-jeason1.vercel.app", origin="https://"+host, code="a".repeat(64);
const env={VERCEL_ENV:"preview",VERCEL_URL:host,CS_REVIEW_ORDER_TRIAL:"1",CS_REVIEW_ORDER_TRIAL_CODE:code,
  STRIPE_PRICE_ID:"price_fixture", CS_REVIEW_HOSTED_WEBHOOK:"1", STRIPE_REVIEW_WEBHOOK_SECRET:"whsec_fixture",
  CS_REVIEW_ORDER_TRIAL_UNTIL:new Date(Date.now()+3600000).toISOString()};
const request=(content="code="+code,o=origin,length=String(content.length))=>new Request(origin+"/fr/commande-test/demarrer/",{
  method:"POST",headers:{origin:o,"content-type":"application/x-www-form-urlencoded","content-length":length},body:content,
});
(async()=>{
  let called=0,previousId;
  const sessionId="cs_test_fixture", session="https://checkout.stripe.com/c/pay/"+sessionId+"#fixture";
  const start=async input=>{
    called++;
    assert.equal(input.rawAssessment,reviewTrialFixture());
    assert.equal(input.priceId,"price_fixture");
    assert.equal(input.reviewOrigin,origin);
    assert.match(input.trustedOrderId,/^[a-f0-9]{48}$/);
    if(previousId)assert.equal(input.trustedOrderId,previousId);
    previousId=input.trustedOrderId;
    return {url:session,sessionId};
  };
  assert.equal(reviewOrderTrialOrigin({...env,VERCEL_ENV:"production"}),null);
  assert.equal(reviewOrderTrialOrigin({...env,VERCEL_URL:"certif-scopev01-fake-jeason1.vercel.app"}),null);
  assert.equal(reviewOrderTrialOrigin({...env,CS_REVIEW_ORDER_TRIAL_UNTIL:"2000-01-01"}),null);
  const snapshot=JSON.parse(createReviewSnapshot(reviewTrialFixture()).body);
  assert.equal(snapshot.record.eligibility.dataStatus,"launch_candidate");
  assert.equal(snapshot.record.calculation.assessment.identifier,"TEST-ONLY");
  assert.equal((await createReviewTrialHandler(start,{...env,STRIPE_REVIEW_WEBHOOK_SECRET:""})(request())).status,404);
  const handler=createReviewTrialHandler(start,env);
  assert.equal((await handler(request("code="+"b".repeat(64)))).status,403);
  assert.equal((await handler(request("code="+code+"&email=example@example.com"))).status,403);
  assert.equal((await handler(request("code="+code,"https://other.invalid"))).status,403);
  assert.equal((await handler(request("code="+"b".repeat(290),origin,"69"))).status,413);
  assert.equal(called,0);
  for(let i=0;i<2;i++){
    const response=await handler(request());
    assert.equal(response.status,303);
    assert.equal(response.headers.get("location"),session);
  }
  assert.equal(called,2);
  const hosted="https://checkout.stripe.com/g/pay/"+sessionId+"#stripe-fragment";
  const hostedResponse=await createReviewTrialHandler(async()=>({url:hosted,sessionId}),env)(request());
  assert.equal(hostedResponse.status,303);
  assert.equal(hostedResponse.headers.get("location"),hosted);
  for(const [url,id] of [
    ["https://checkout.stripe.com/c/pay/cs_live_fixture","cs_live_fixture"],
    ["https://checkout.stripe.com/g/pay/cs_live_fixture","cs_live_fixture"],
    ["https://checkout.stripe.com/g/pay/cs_test_other",sessionId],
    [hosted,undefined],
    ["https://checkout.stripe.com/g/pay/"+sessionId+"/extra",sessionId],
    ["https://checkout.stripe.com.example.org/g/pay/"+sessionId,sessionId],
    ["https://x@checkout.stripe.com/g/pay/"+sessionId,sessionId],
  ])assert.equal((await createReviewTrialHandler(async()=>({url,sessionId:id}),env)(request())).status,503,url);
  console.log("PASS private trial: eligible synthetic fixture, no live redirect, repeat order, preview/time/code/origin/body checks");
})().catch(error=>{console.error(error);process.exitCode=1;});
