const assert=require("node:assert/strict");
const fs=require("node:fs"),ts=require("typescript"),vm=require("node:vm");
const Stripe=require("stripe");
const stripe=new Stripe("sk_test_offline_fixture_not_a_real_key");
const moduleBox={exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync("src/lib/carbon/review-payment-v2.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:moduleBox,exports:moduleBox.exports,require});
const {v2PriceCents,checkV2Payment,v2DeliveryKey}=moduleBox.exports;
const order={id:"fixture-order-001",product:"single",checkoutSessionId:"cs_test_fixture",environment:"test"};
const session={id:order.checkoutSessionId,mode:"payment",livemode:false,currency:"eur",amount_total:8900,payment_status:"paid",status:"complete",client_reference_id:order.id,metadata:{product:"certif-scope-v2",orderId:order.id,sku:"single"}};
const secret="whsec_offline_fixture_only";
const payload=JSON.stringify({id:"evt_fixture",type:"checkout.session.completed",livemode:false,data:{object:session}});
const signature=stripe.webhooks.generateTestHeaderString({payload,secret});
const event=stripe.webhooks.constructEvent(payload,signature,secret);
assert.equal(checkV2Payment(event.type,event.data.object,order).accepted,true);
assert.throws(()=>stripe.webhooks.constructEvent(payload.replace("8900","1"),signature,secret));
assert.throws(()=>stripe.webhooks.constructEvent(payload,signature,"whsec_wrong_fixture"));
assert.equal(checkV2Payment("checkout.session.async_payment_succeeded",session,order).accepted,true);
for(const [field,value] of Object.entries({id:"wrong",mode:"subscription",livemode:true,currency:"usd",amount_total:1,payment_status:"unpaid",status:"open",client_reference_id:"wrong",metadata:{product:"certif-scope-attestation"}})){
 assert.equal(checkV2Payment(event.type,{...session,[field]:value},order).accepted,false,field);
}
for(const type of ["checkout.session.expired","checkout.session.async_payment_failed","charge.refunded"]) assert.equal(checkV2Payment(type,session,order).accepted,false,type);
for(const [sku,amount] of [["single",8900],["pack5",34900],["pack10",59000],["pack50",245000]]){
 assert.equal(v2PriceCents(sku),amount);
 assert.equal(checkV2Payment(event.type,{...session,amount_total:amount,metadata:{...session.metadata,sku}},{...order,product:sku}).accepted,true);
}
assert.throws(()=>v2PriceCents("toString"));
assert.throws(()=>v2PriceCents("discount"));
assert.equal(v2DeliveryKey(order.id),v2DeliveryKey(order.id));
assert.throws(()=>v2DeliveryKey("../other"));
console.log("PASS V2 offline Stripe signed webhook, four server prices, wrong amount/currency/order/environment/product, unpaid and failed events; stable delivery key. No network and no commercial registry.");
