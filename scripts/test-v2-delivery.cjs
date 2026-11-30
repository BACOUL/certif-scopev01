const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),ts=require("typescript");
const cache=new Map();
function load(name){
 if(cache.has(name))return cache.get(name).exports;
 const box={exports:{}};cache.set(name,box);
 vm.runInNewContext(ts.transpileModule(fs.readFileSync("src/lib/"+name+".ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:box,exports:box.exports,require:n=>n.startsWith("./")?load(n.slice(2)):require(n),Buffer,AbortSignal});
 return box.exports;
}
const {deliverReviewReport,postgresReviewDeliveryStore,reviewResendSender}=load("review-delivery-v2");
const {pdfSha256}=load("report-verification-v2");
(async()=>{
 const pdf=Buffer.from("%PDF-1.4\nfictional test bytes"),reference="CS-TEST-DELIVERY";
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
  assert.equal(init.headers["Idempotency-Key"],"review:cs-v2-delivery:order-fixture");
  const body=JSON.parse(init.body);
  assert.deepEqual(body.to,["delivered@resend.dev"]);
  assert.equal(body.attachments[0].filename,reference+".pdf");
  assert.equal(body.attachments[0].content,pdf.toString("base64"));
  assert.match(body.text,/Non valable/);
  requests.push(JSON.stringify({body,key:init.headers["Idempotency-Key"]}));
  return {ok:true,json:async()=>({id:"fixture-email-id"})};
 });
 await assert.rejects(deliverReviewReport(store,sender,"order-fixture"),/DELIVERY_ACK_LOST/);
 assert.equal((await deliverReviewReport(store,sender,"order-fixture")).state,"not_claimed");
 available=true;
 assert.equal((await deliverReviewReport(store,sender,"order-fixture")).state,"sent");
 assert.equal(requests.length,2);assert.equal(requests[0],requests[1]);
 assert.equal((await deliverReviewReport(store,sender,"order-fixture")).state,"not_claimed");
 const bad={claim:async()=>({reference,pdf,pdfSha256:"a".repeat(64),attempts:1}),finish:async()=>{throw Error("must not acknowledge")}};
 await assert.rejects(deliverReviewReport(bad,async()=>{throw Error("must not send")},"order-fixture"),/DELIVERY_INTEGRITY_FAILURE/);
 await assert.rejects(reviewResendSender("re_fixture",async()=>({ok:false}))({reference,pdf,idempotencyKey:"review:cs-v2-delivery:order-fixture"}),/REVIEW_EMAIL_PROVIDER_FAILURE/);
 console.log("PASS V2 offline delivery adapter: committed PDF hash, exact attachment, stable Resend idempotency key/payload after lost acknowledgement, fixed test sink and failure handling. No external email.");
})().catch(e=>{console.error(e);process.exitCode=1});
