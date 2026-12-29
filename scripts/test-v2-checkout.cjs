const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),ts=require("typescript"),Stripe=require("stripe");
const cache=new Map();
function load(name){
 if(cache.has(name))return cache.get(name).exports;
 const box={exports:{}};cache.set(name,box);
 vm.runInNewContext(ts.transpileModule(fs.readFileSync("src/lib/"+name+".ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:box,exports:box.exports,require:n=>n==="server-only"?{}:n.startsWith("./")?load(n.slice(2)):require(n),URL,Buffer});
 return box.exports;
}
const {beginReviewCheckout,recordReviewPayment,reconcileReviewPayment}=load("review-checkout-v2");
const {postgresReviewCheckoutStore,stripeReviewGateway,createSandboxStripeGateway}=load("review-checkout-adapters");
const {createSingleReviewWebhook}=load("review-webhook-v2");
const {requireReviewOrigin}=load("review-origin");
const stripeSdk=new Stripe("sk_test_offline_fixture_not_a_real_key");
(async()=>{
 const hosted="https://certif-scope-revue-2026-fixture-jeason1.vercel.app";
 assert.equal(requireReviewOrigin(hosted+"/"),hosted);
 for(const origin of ["https://www.certif-scope.com","https://certif-scopev01-fixture-jeason1.vercel.app",hosted+"/other",hosted+"?x=1",hosted+"#asset","https://other.example","http://127.0.0.1:3000"]){
  assert.throws(()=>requireReviewOrigin(origin),/INVALID_REVIEW_ORIGIN/);
 }
 const order={id:"fixture-order",snapshotSha256:"b".repeat(64),product:"single",environment:"test"};
 const expected={id:order.id,product:"single",environment:"test",checkoutSessionId:"cs_test_fixture"};
 const price={id:"price_fixture",active:true,livemode:false,currency:"eur",unit_amount:8900,type:"one_time"};
 let bindings=0,paid=0,creates=0,retrieves=0,keys=[];
 const store={findPending:async(id)=>id===order.id?order:null,bindSession:async(id,s)=>{assert.equal(id,order.id);assert.equal(s,expected.checkoutSessionId);bindings++},findExpected:async()=>bindings?expected:null,recordPaid:async(id,s,d)=>{assert.equal(id,order.id);assert.equal(s,expected.checkoutSessionId);assert.equal(d,order.snapshotSha256);paid++}};
 const metadata={product:"certif-scope-v2",orderId:order.id,sku:"single"};
 const session={id:expected.checkoutSessionId,url:"https://checkout.stripe.com/c/pay/cs_test_fixture",livemode:false,mode:"payment",status:"open",currency:"eur",amount_total:8900,payment_status:"unpaid",client_reference_id:order.id,metadata};
 const gateway={getPrice:async()=>price,getSession:async id=>{assert.equal(id,session.id);retrieves++;return session;},createSession:async(params,options)=>{
  creates++;keys.push(options.idempotencyKey);
  assert.equal(params.line_items[0].price,price.id);assert.equal(params.line_items[0].quantity,1);
  assert.equal(params.invoice_creation.enabled,true);assert.equal(JSON.stringify(params.invoice_creation.invoice_data.metadata),JSON.stringify(metadata));assert.equal(params.mode,"payment");
  assert.equal(params.client_reference_id,order.id);assert.equal(JSON.stringify(params.metadata),JSON.stringify(metadata));
  assert.equal(params.success_url,"http://127.0.0.1:35874/fr/retour-commande-test/");
  assert.equal(params.cancel_url,"http://127.0.0.1:35874/fr/generate/#simulation-fournisseur");
  assert.ok(!JSON.stringify(params).includes(order.snapshotSha256));
  return session;
 }};
 const start=()=>beginReviewCheckout(store,gateway,order.id,price.id,"http://127.0.0.1:35874");
 await assert.rejects(beginReviewCheckout(store,gateway,"unknown",price.id,"http://127.0.0.1:35874"),/INVALID_REVIEW_ORDER/);
 await assert.rejects(beginReviewCheckout(store,gateway,order.id,price.id,"https://evil.example"),/INVALID_REVIEW_ORIGIN/);
 for(const patch of [{unit_amount:1},{currency:"usd"},{livemode:true},{active:false},{type:"recurring"}]){
  await assert.rejects(beginReviewCheckout(store,{...gateway,getPrice:async()=>({...price,...patch})},order.id,price.id,"http://127.0.0.1:35874"),/INVALID_CATALOG_PRICE/);
 }
 assert.equal(creates,0);
 assert.equal((await start()).sessionId,expected.checkoutSessionId);
 await start();assert.equal(keys.length,1);assert.equal(retrieves,1);assert.equal(bindings,1);
 // Reuse a bound session by retrieval only: expired/paid orders must never
 // create a second session, even when Stripe forgets the idempotency key.
 for(const patch of [{status:"expired",url:null},{status:"complete",payment_status:"paid"},{payment_status:"paid"},{id:"cs_test_other"}]){
  const noCreate={...gateway,getSession:async()=>({...session,...patch}),createSession:async()=>assert.fail("bound order must not create another checkout")};
  await assert.rejects(beginReviewCheckout(store,noCreate,order.id,price.id,"http://127.0.0.1:35874"),/CHECKOUT_NOT_OPEN|INVALID_CHECKOUT_SESSION/);
 }
 assert.equal(creates,1);assert.equal(bindings,1);
 // A valid Stripe origin is not enough: reject mismatched sessions or paths
 // before changing the store, including on the shared pack checkout path.
 const withUrl=url=>({...gateway,createSession:async()=>({...session,url})});
 const unboundStore={...store,findExpected:async()=>null};
 for(const url of [
  "https://checkout.stripe.com/c/pay/cs_test_other",
  "https://checkout.stripe.com/g/pay/cs_test_other",
  "https://checkout.stripe.com/c/pay/cs_live_fixture",
  "https://checkout.stripe.com/g/pay/cs_test_fixture/extra",
  "https://checkout.stripe.com/other/cs_test_fixture",
  "https://checkout.stripe.com.example.org/c/pay/cs_test_fixture",
  "https://user@checkout.stripe.com/c/pay/cs_test_fixture",
  "http://checkout.stripe.com/c/pay/cs_test_fixture",
 ]) {
  await assert.rejects(beginReviewCheckout(unboundStore,withUrl(url),order.id,price.id,"http://127.0.0.1:35874"),/INVALID_CHECKOUT_URL/,url);
  assert.equal(bindings,1,"invalid URL must not bind an order");
 }
 const newHostedUrl="https://checkout.stripe.com/g/pay/cs_test_fixture#fixture";
 assert.equal((await beginReviewCheckout(unboundStore,withUrl(newHostedUrl),order.id,price.id,"http://127.0.0.1:35874")).url,newHostedUrl);
 assert.equal(bindings,2);
 assert.equal((await recordReviewPayment(store,"checkout.session.completed",session)).accepted,false);
 const confirmed={...session,object:"checkout.session",status:"complete",payment_status:"paid"};
 const envelope={id:"evt_fixture",livemode:false,type:"checkout.session.completed",data:{object:confirmed}};
 const payload=JSON.stringify(envelope);
 const secret="whsec_fixture_only";
 const sig=stripeSdk.webhooks.generateTestHeaderString({payload,secret});
 const event=stripeSdk.webhooks.constructEvent(payload,sig,secret);
 assert.equal((await recordReviewPayment(store,event.type,event.data.object)).accepted,true);
 for(const patch of [{amount_total:1},{currency:"usd"},{livemode:true},{id:"cs_test_other"},{metadata:{...metadata,product:"certif-scope-attestation"}}]){
  assert.equal((await recordReviewPayment(store,event.type,{...confirmed,...patch})).accepted,false);
 }
 assert.equal(paid,1);
 // Exercise the real adapter bindings, without contacting any external service.
 let bound=null, recorded=0;
 const sqlStore=postgresReviewCheckoutStore(async(sql,params)=>{
  assert.equal(params[0],order.id);
  if(sql.includes("FROM cs_v2.pending_checkout"))return [{id:order.id,snapshot_sha256:order.snapshotSha256,checkout_session_id:bound}];
  if(sql.includes("bind_test_checkout")){bound=params[1];return [{changed:true}]}
  if(sql.includes("record_test_payment")){assert.equal(params[1],bound);assert.equal(params[2],order.snapshotSha256);recorded++;return [{changed:true}]}
  throw Error("UNEXPECTED_SQL");
 });
 let sdkFactories=0;
 const providerMock={prices:{retrieve:gateway.getPrice},checkout:{sessions:{create:gateway.createSession,retrieve:gateway.getSession}}};
 const factory=()=>{sdkFactories++;return providerMock;};
 for(const value of [undefined,"sk_live_fixture","rk_live_fixture","pk_test_fixture","sk_test_fixture "]) {
  assert.throws(()=>createSandboxStripeGateway(value,factory),/STRIPE_SANDBOX_CREDENTIAL_REQUIRED/);
 }
 assert.equal(sdkFactories,0);
 const checkedGateway=createSandboxStripeGateway("rk_test_fixture",factory);
 assert.equal(sdkFactories,1);
 assert.equal((await checkedGateway.getPrice(price.id)).id,price.id);
 const sdkGateway=stripeReviewGateway({prices:{retrieve:gateway.getPrice},checkout:{sessions:{create:gateway.createSession,retrieve:gateway.getSession}}});
 await beginReviewCheckout(sqlStore,sdkGateway,order.id,price.id,"http://127.0.0.1:35874");
 const signed=createSingleReviewWebhook(secret,sqlStore);
 const signedFixture=patch=>{
  const rawBody=JSON.stringify({...envelope,...patch});
  return {rawBody,signature:stripeSdk.webhooks.generateTestHeaderString({payload:rawBody,secret})};
 };
 const untouched=createSingleReviewWebhook(secret,{
  findExpected:async()=>assert.fail("pre-validation must not read an order"),
 });
 assert.throws(()=>createSingleReviewWebhook("",sqlStore),/STRIPE_SANDBOX_WEBHOOK_SECRET_REQUIRED/);
 for(const bad of [{rawBody:payload,signature:null},{rawBody:payload+" ",signature:sig},{rawBody:" ".repeat(256*1024+1),signature:sig}]){
  assert.equal((await untouched(bad)).reason,"INVALID_WEBHOOK");
 }
 assert.equal((await untouched(signedFixture({livemode:true}))).reason,"NOT_SANDBOX_EVENT");
 assert.equal((await untouched(signedFixture({type:"checkout.session.expired"}))).reason,"EVENT_NOT_PAYABLE");
 assert.equal((await untouched(signedFixture({data:{object:{...confirmed,object:"payment_intent"}}}))).reason,"NOT_REVIEW_SESSION");
 assert.equal((await signed(signedFixture({data:{object:{...confirmed,amount_total:1}}}))).reason,"PRICE_MISMATCH");
 assert.equal((await signed(signedFixture({data:{object:{...confirmed,payment_status:"unpaid"}}}))).reason,"NOT_PAID");
 assert.equal(recorded,0);
 assert.equal((await signed({rawBody:Buffer.from(payload),signature:sig})).accepted,true);
 assert.equal(recorded,1);
 // The private recovery uses only the stored sandbox session, never the URL.
 let recoveryReads=0,recoveryWrites=0;
 const recoveryStore={...store,findExpected:async()=>expected,recordPaid:async(id,s,d)=>{
  assert.equal(id,order.id);assert.equal(s,expected.checkoutSessionId);assert.equal(d,order.snapshotSha256);recoveryWrites++;
 }};
 for(const patch of [{payment_status:"unpaid"},{status:"open"},{amount_total:1},{currency:"usd"},{livemode:true},{id:"cs_test_other"},{metadata:{...metadata,orderId:"foreign-order"}}]){
  const rejected=await reconcileReviewPayment(recoveryStore,{getSession:async id=>{assert.equal(id,expected.checkoutSessionId);recoveryReads++;return {...confirmed,...patch};}},order.id);
  assert.equal(rejected.accepted,false);
 }
 assert.equal(recoveryWrites,0);
 const noRetrieve={getSession:async()=>assert.fail("invalid order must not query Stripe")};
 for(const row of [null,{...expected,id:"other"},{...expected,environment:"live"},{...expected,checkoutSessionId:"cs_live_fixture"},{...expected,product:"pack5"}]){
  assert.equal((await reconcileReviewPayment({...recoveryStore,findExpected:async()=>row},noRetrieve,order.id)).accepted,false);
 }
 assert.equal((await reconcileReviewPayment(recoveryStore,{getSession:async id=>{assert.equal(id,expected.checkoutSessionId);recoveryReads++;return confirmed;}},order.id)).accepted,true);
 assert.equal(recoveryReads,8);assert.equal(recoveryWrites,1);
 console.log("PASS private Stripe recovery: exact bound sandbox session, full paid amount, no browser proof, no foreign order or live payment.");
 const unavailable=createSingleReviewWebhook(secret,{findExpected:async()=>{throw Error("STORE_UNAVAILABLE")}});
 await assert.rejects(unavailable({rawBody:payload,signature:sig}),/STORE_UNAVAILABLE/);
 console.log("PASS V2 checkout flow: verified catalog, fixed callback origin, stable Stripe idempotency key, private snapshot, signed payment and rejection cases. Offline fixture.");
})().catch(e=>{console.error(e);process.exitCode=1});
