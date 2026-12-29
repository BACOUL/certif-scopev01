const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),ts=require("typescript");
const cache=new Map();
function load(name){
 if(cache.has(name))return cache.get(name).exports;
 const box={exports:{}};cache.set(name,box);
 vm.runInNewContext(ts.transpileModule(fs.readFileSync("src/lib/"+name+".ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:box,exports:box.exports,require:n=>n.startsWith("./")?load(n.slice(2)):require(n),Buffer,AbortSignal});
 return box.exports;
}
const {deliverReviewReport,postgresReviewDeliveryStore,reviewResendSender,hostedReviewSender}=load("review-delivery-v2");
const {pdfSha256}=load("report-verification-v2");
(async()=>{
 const pdf=Buffer.from("%PDF-1.4\nfictional test bytes"),reference="CS-TEST-DELIVERY";
 const expected={reference,pdfSha256:pdfSha256(pdf)};
 let available=true,finished=false,lastClaim,attempts=0,ackLost=true,requests=[];
 const store=postgresReviewDeliveryStore(async(sql,params)=>{
  if(sql.includes("claim_test_delivery")){
   assert.equal(params[0],"order-fixture");
   assert.match(params[1],/^[a-f0-9]{48}$/);
   if(!available||finished)return [];
   available=false;lastClaim=params[1];attempts++;
   return [{reference,pdf,pdf_sha256:pdfSha256(pdf),attempts}];
  }
  if(sql.includes("finish_test_delivery")){
   assert.equal(params[1],lastClaim);assert.equal(params[2],"fixture-email-id");
   if(ackLost){ackLost=false;return [{changed:false}]}
   finished=true;return [{changed:true}];
  }
  throw Error("Unexpected SQL");
 });
 const sender=reviewResendSender("re_fixture",async(url,init)=>{
  assert.equal(url,"https://api.resend.com/emails");
  assert.equal(init.method,"POST");
  assert.equal(init.redirect,"error");assert.equal(init.cache,"no-store");
  assert.equal(init.headers["Idempotency-Key"],"review:cs-v2-delivery:order-fixture");
  const body=JSON.parse(init.body);
  assert.deepEqual(body.to,["delivered@resend.dev"]);
  assert.equal(body.attachments[0].filename,reference+".pdf");
  assert.equal(body.attachments[0].content,pdf.toString("base64"));
  assert.match(body.text,/Non valable/);
  requests.push(JSON.stringify({body,key:init.headers["Idempotency-Key"]}));
  return {ok:true,json:async()=>({id:"fixture-email-id"})};
 });
 await assert.rejects(deliverReviewReport(store,sender,"order-fixture",expected),/DELIVERY_ACK_LOST/);
 assert.equal((await deliverReviewReport(store,sender,"order-fixture",expected)).state,"not_claimed");
 available=true;
 assert.equal((await deliverReviewReport(store,sender,"order-fixture",expected)).state,"sent");
 assert.equal(requests.length,2);assert.equal(requests[0],requests[1]);
 assert.equal((await deliverReviewReport(store,sender,"order-fixture",expected)).state,"not_claimed");
 const bad={claim:async()=>({reference,pdf,pdfSha256:"a".repeat(64),attempts:1}),finish:async()=>{throw Error("must not acknowledge")}};
 await assert.rejects(deliverReviewReport(bad,async()=>{throw Error("must not send")},"order-fixture",expected),/DELIVERY_INTEGRITY_FAILURE/);
 await assert.rejects(reviewResendSender("re_fixture",async()=>({ok:false}))({reference,pdf,idempotencyKey:"review:cs-v2-delivery:order-fixture"}),/REVIEW_EMAIL_PROVIDER_FAILURE/);
 const env={VERCEL_ENV:"preview",VERCEL_URL:"certif-scope-revue-2026-fixture-jeason1.vercel.app",CS_REVIEW_HOSTED_WEBHOOK:"1"};
 const input={reference,pdf,idempotencyKey:"review:cs-v2-delivery:order-fixture"};
 const noNetwork=async()=>assert.fail("no external request allowed");
 assert.equal(await hostedReviewSender(env,noNetwork)(input),"sandbox-download:"+input.idempotencyKey);
 for(const invalid of [{...env,VERCEL_ENV:"production"},{...env,VERCEL_URL:"certif-scopev01-fixture-jeason1.vercel.app"},{...env,CS_REVIEW_HOSTED_WEBHOOK:"0"},{...env,CS_REVIEW_DELIVERY_MODE:"resend",RESEND_API_KEY:"re_live_fixture"},{...env,CS_REVIEW_DELIVERY_MODE:"resend",CS_REVIEW_RESEND_API_KEY:"re_"},{...env,CS_REVIEW_DELIVERY_MODE:"other"}])assert.throws(()=>hostedReviewSender(invalid,noNetwork),/REVIEW_EMAIL_CONFIG_INVALID/);
 const emailSender=hostedReviewSender({...env,CS_REVIEW_DELIVERY_MODE:"resend",CS_REVIEW_RESEND_API_KEY:"re_fixture"},async(url,init)=>{
  assert.equal(url,"https://api.resend.com/emails");assert.equal(init.headers.Authorization,"Bearer re_fixture");assert.equal(init.redirect,"error");
  const body=JSON.parse(init.body);assert.deepEqual(body.to,["delivered@resend.dev"]);assert.equal(body.attachments[0].content,pdf.toString("base64"));
  return {ok:true,json:async()=>({id:"test-sink-id"})};
 });
 assert.equal(await emailSender(input),"test-sink-id");
 console.log("PASS V2 offline delivery adapter: committed PDF hash, exact attachment, stable Resend idempotency key/payload after lost acknowledgement, fixed test sink and failure handling. No external email.");
})().catch(e=>{console.error(e);process.exitCode=1});
