// Run against a local Next server configured with the dummy preview variables.
// This test makes no Stripe or Supabase requests.
const assert=require("node:assert/strict"),Stripe=require("stripe");
const base=process.env.CS_TRIAL_HTTP_LOCAL||"http://127.0.0.1:3100";
const url=new URL(base);
assert.equal(url.hostname,"127.0.0.1");
const secret="whsec_local_fixture_only";
const hook=url.origin+"/fr/commande-test/confirmation/";
const post=(body,signature,endpoint=hook)=>fetch(endpoint,{method:"POST",body,headers:{
  "Content-Type":"application/json",...(signature?{"Stripe-Signature":signature}:{}),
},redirect:"manual"});
const signed=(livemode,type)=>{
  const body=JSON.stringify({id:"evt_fixture",type,livemode,data:{object:{}}});
  return [body,Stripe.webhooks.generateTestHeaderString({payload:body,secret})];
};
(async()=>{
  assert.equal((await post("{}")).status,400);
  const event=signed(false,"checkout.session.expired");
  assert.equal((await post(...event)).status,204);
  assert.equal((await post(event[0]+" ",event[1])).status,400);
  assert.equal((await post(...signed(true,"checkout.session.completed"))).status,400);
  assert.equal((await post(...event,url.origin+"/api/checkout/")).status,403);
  const legacyHook=url.origin+"/api/stripe/webhook/";
  assert.equal((await post("{}",undefined,legacyHook)).status,400);
  assert.equal((await post(...event,legacyHook)).status,204);
  assert.equal((await post(event[0]+" ",event[1],legacyHook)).status,400);
  assert.equal((await post(...signed(true,"checkout.session.completed"),legacyHook)).status,400);
  for(const path of ["/api/checkout/","/api/stripe/webhook/","/api/checkout-pack/","/api/redeem-key/","/api/attestation/issue/"]){
    const response=await fetch(url.origin+path,{redirect:"manual"});
    // The two POST-only routes may reject GET at the proxy (403) or at
    // Next's method dispatcher (405). Never accept redirects or success.
    const expected=/^\/api\/(?:checkout|stripe\/webhook)\/$/.test(path)?[403,405]:[403];
    assert.ok(expected.includes(response.status),path+" GET must remain blocked; got "+response.status);
    await response.body?.cancel();
  }
  const denied=await fetch(url.origin+"/api/checkout/",{method:"POST",body:"code="+ "b".repeat(64),headers:{"Content-Type":"application/x-www-form-urlencoded","Origin":url.origin},redirect:"manual"});
  assert.equal(denied.status,403,"unauthorized checkout must not reach Stripe");
  const get=await fetch(url.origin+"/fr/retour-commande-test/?session_id=cs_test_unverified");
  assert.equal(get.status,200);
  const html=await get.text();
  assert.match(html,/Cette page ne confirme pas le paiement/);
  assert.match(html,/Télécharger le rapport fictif/);
  assert.equal(html.includes(secret),false);
  assert.equal(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"").includes("cs_test_unverified"),false);
  console.log("PASS mounted Next webhook, raw signature, live refusal, legacy lock, and private PDF return");
})().catch(error=>{console.error(error);process.exitCode=1;});
