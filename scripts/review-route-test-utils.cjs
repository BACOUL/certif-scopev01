// Only injected transports. No environment from the machine or live credentials.
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path"),ts=require("typescript");
module.exports=function routes(fetch=()=>{throw Error("Unexpected request");}){
  const host="certif-scope-revue-2026-fixture-jeason1.vercel.app",origin="https://"+host;
  const env={VERCEL_ENV:"preview",VERCEL_URL:host,CS_REVIEW_ORDER_TRIAL:"1",CS_REVIEW_HOSTED_WEBHOOK:"1",
    STRIPE_REVIEW_WEBHOOK_SECRET:"whsec_fixture",CS_REVIEW_ORDER_TRIAL_UNTIL:new Date(Date.now()+3600000).toISOString()};
  const cache=new Map();
  function load(name){
    if(cache.has(name))return cache.get(name);
    const box={exports:{}};
    const source=ts.transpileModule(fs.readFileSync("src/"+name+".ts","utf8"),{
      compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
    const resolve=n=>n==="server-only"?{}:n.startsWith("@/")?load(n.slice(2)):
      n.startsWith(".")?load(path.posix.join(path.posix.dirname(name),n)):require(n);
    vm.runInNewContext(source,{module:box,exports:box.exports,require:resolve,URL,URLSearchParams,Buffer,Request,Response,Headers,
      TextDecoder,Intl,Date,AbortSignal,fetch,process:{env}});
    cache.set(name,box.exports);
    return box.exports;
  }
  function post(kind,code=env.CS_REVIEW_ORDER_TRIAL_CODE){
    const body="code="+code;
    return load("app/fr/commande-test/"+kind+"/route").POST(new Request(origin+"/fr/commande-test/"+kind+"/",{
      method:"POST",headers:{origin,"content-type":"application/x-www-form-urlencoded","content-length":String(body.length)},body}));
  }
  return {env,origin,load,cache,post};
};
