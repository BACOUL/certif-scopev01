// Offline integration of both POST routes. No network, customer, payment or invoice creation.
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const path=require("node:path"),ts=require("typescript"),crypto=require("node:crypto");
const host="certif-scope-revue-2026-fixture-jeason1.vercel.app",origin="https://"+host;
const env={VERCEL_ENV:"preview",VERCEL_URL:host,CS_REVIEW_ORDER_TRIAL:"1",CS_REVIEW_HOSTED_WEBHOOK:"1",
  STRIPE_REVIEW_WEBHOOK_SECRET:"whsec_fixture",CS_REVIEW_ORDER_TRIAL_UNTIL:new Date(Date.now()+3600000).toISOString()};
let row,record,session,bill,reads=0,fail=false;
const cache=new Map();
async function query(sql,args){
  reads++;
  assert.match(sql,/^SELECT /);
  if(sql.includes("lookup_test_report")){assert.equal(args[0],row.token);return [record];}
  assert.equal(args[0],session.client_reference_id);
  if(sql.includes("pending_checkout"))return [{id:args[0],checkout_session_id:session.id}];
  if(sql.includes("cs_v2.reports"))return [row];
  if(sql.includes("cs_v2.delivery"))return [{state:"sent"}];
  throw Error("Unexpected operation");
}
function load(name){
  if(cache.has(name))return cache.get(name);
  const box={exports:{}};
  const source=ts.transpileModule(fs.readFileSync("src/"+name+".ts","utf8"),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
  const resolve=n=>n==="server-only"?{}:n.startsWith("@/")?load(n.slice(2)):
    n.startsWith(".")?load(path.posix.join(path.posix.dirname(name),n)):require(n);
  vm.runInNewContext(source,{module:box,exports:box.exports,require:resolve,URL,URLSearchParams,Buffer,Request,Response,
    TextDecoder,Intl,Date,process:{env}});
  cache.set(name,box.exports);
  return box.exports;
}
function fixture(c){
  const code=c.repeat(64),id=crypto.createHmac("sha256",code).update("certif-scope:hosted-checkout-fixture:v1").digest("hex").slice(0,48);
  const metadata={orderId:id,product:"certif-scope-v2",sku:"single"};
  const session={id:"cs_test_"+c,livemode:false,mode:"payment",status:"complete",payment_status:"paid",
    client_reference_id:id,metadata,amount_total:8900,currency:"eur",invoice:"in_"+c,customer:"cus_"+c};
  const bill={id:session.invoice,metadata,customer:session.customer,livemode:false,status:"paid",currency:"eur",
    total:8900,amount_paid:8900,amount_remaining:0,hosted_invoice_url:"https://invoice.stripe.com/i/acct_mock/test_"+c+"?s=ap"};
  const pdf=Buffer.from("%PDF-synthetic-"+c),reference="CS-TEST-"+id.slice(0,24).toUpperCase();
  const row={reference,pdf,token:c.repeat(48),pdf_sha256:crypto.createHash("sha256").update(pdf).digest("hex")};
  const record={reference,token:row.token,pdfSha256:row.pdf_sha256,status:"valid",siren:"000000000",company:"TEST "+c,
    periodStart:"2025-01-01",periodEnd:"2025-12-31",issuedDate:"2026-01-01"};
  return {code,row,record,session,bill};
}
(async()=>{
  const adapters=load("lib/review-checkout-adapters");
  assert.throws(()=>adapters.sandboxInvoiceReader("invalid"),/SANDBOX/);
  const sdk={checkout:{sessions:{retrieve:async id=>{assert.equal(id,session.id);return session;}}},
    invoices:{retrieve:async id=>{assert.equal(id,session.invoice);if(fail)throw Error("mock outage");return bill;}}};
  const reader=adapters.sandboxInvoiceReader("sk_test_fixture",()=>sdk);
  adapters.sandboxInvoiceReader=()=>reader;
  cache.set("lib/review-hosted-orders",{createHostedReviewOrderQuery:()=>query});
  for(const name of ["review-finish-checkout","review-pdfshift","report-qr","review-diagnostic-logo","review-delivery-v2"])
    cache.set("lib/"+name,{});
  function post(kind,code=env.CS_REVIEW_ORDER_TRIAL_CODE){
    const body="code="+code;
    return load("app/fr/commande-test/"+kind+"/route").POST(new Request(origin+"/fr/commande-test/"+kind+"/",{
      method:"POST",headers:{origin,"content-type":"application/x-www-form-urlencoded","content-length":String(body.length)},body}));
  }
  for(const [a,b] of [[fixture("a"),fixture("b")],[fixture("b"),fixture("a")]]){
    ({row,record,session,bill}=a);
    env.CS_REVIEW_ORDER_TRIAL_CODE=a.code;
    const before=reads;
    for(const k of ["document","facture"])assert.equal((await post(k,b.code)).status,403);
    assert.equal(reads,before);
    session={...a.session,invoice:null};
    assert.equal((await post("facture")).status,409);
    assert.deepEqual(Buffer.from(await (await post("document")).arrayBuffer()),a.row.pdf);
    for(const patch of [{payment_status:"unpaid"},{currency:"usd"},{amount_total:1},{livemode:true},{metadata:b.session.metadata}]){
      session={...a.session,...patch};
      assert.equal((await post("facture")).status,409);
    }
    session=a.session;
    for(const patch of [b.bill,{metadata:null},{metadata:b.bill.metadata},{customer:b.bill.customer},{id:b.bill.id},
      {amount_paid:0},{total:1},{amount_remaining:1},{currency:"usd"},{status:"open"},{livemode:true},
      {hosted_invoice_url:null},{hosted_invoice_url:"https://example.invalid/i/acct_mock/test_bad"},
      {hosted_invoice_url:"https://invoice.stripe.com/i/acct_mock/live_bad"}]){
      bill={...a.bill,...patch};
      const r=await post("facture");
      assert.equal(r.status,409);assert.equal(r.headers.get("location"),null);
    }
    bill=a.bill;fail=true;
    assert.equal((await post("facture")).status,503);fail=false;
    for(const [badRow,badRecord] of [[b.row,b.record],[a.row,b.record],[{...a.row,pdf:b.row.pdf},a.record],
      [a.row,{...a.record,status:"revoked"}],[a.row,{...a.record,status:"replaced"}],[a.row,{...a.record,pdfSha256:b.record.pdfSha256}]]){
      row=badRow;record=badRecord;
      const r=await post("document");assert.equal(r.status,503);assert.equal(r.headers.get("content-disposition"),null);
    }
    row=a.row;record=a.record;
    for(let i=0;i<2;i++){
      const r=await post("facture");
      assert.equal(r.status,303);assert.equal(r.headers.get("location"),bill.hosted_invoice_url);
      assert.equal(r.headers.get("referrer-policy"),"no-referrer");assert.match(r.headers.get("cache-control"),/no-store/);
      const doc=await post("document");assert.equal(doc.status,200);
      assert.deepEqual(Buffer.from(await doc.arrayBuffer()),row.pdf);
    }
  }
  const before=reads;
  env.CS_REVIEW_ORDER_TRIAL_UNTIL="2000-01-01";
  for(const k of ["document","facture"])assert.equal((await post(k)).status,404);
  assert.equal(reads,before);
  console.log("PASS two private POST fixtures, invoice pending/outage/retry, 38 session/invoice mismatches, 12 report mismatches, stale access. Read-only mocks.");
})().catch(e=>{console.error(e);process.exitCode=1});
