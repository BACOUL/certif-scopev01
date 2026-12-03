const assert = require("node:assert/strict");
const { checkRegistry } = require("./check-order-registry-preview.cjs");
const env = {
 VERCEL_ENV: "preview",
 VERCEL_URL: "certif-scope-revue-2026-fixture-jeason1.vercel.app",
 CS_REVIEW_REGISTRY_URL: "https://abcdefghijklmnopqrst.supabase.co",
 CS_REVIEW_REGISTRY_PUBLISHABLE_KEY: "sb_publishable_fixture",
 CS_REVIEW_REGISTRY_HEALTH_TOKEN: "a".repeat(64),
};
(async () => {
 let calls = 0;
 const provider = async (url, opts) => {
  calls++;
  assert.equal(String(url), "https://abcdefghijklmnopqrst.supabase.co/rest/v1/rpc/cs_review_registry_ready");
  assert.equal(opts.redirect, "error");
  assert.equal(opts.method, "POST");
  if (calls === 1) {
   assert.equal(opts.headers["x-cs-registry-health"], undefined);
   return new Response(null, {status:401});
  }
  assert.equal(opts.headers["x-cs-registry-health"], env.CS_REVIEW_REGISTRY_HEALTH_TOKEN);
  return Response.json(true);
 };
 assert.equal(await checkRegistry({...env,VERCEL_ENV:"production"},provider),"SKIPPED");
 assert.equal(await checkRegistry({...env,CS_REVIEW_REGISTRY_URL:"https://another.example"},provider),"REGISTRY_REVIEW_CONFIGURATION_REQUIRED");
 assert.equal(await checkRegistry({...env,CS_REVIEW_REGISTRY_PUBLISHABLE_KEY:"sb_secret_fixture"},provider),"REGISTRY_REVIEW_CONFIGURATION_REQUIRED");
 assert.equal(calls,0);
 assert.equal(await checkRegistry(env,provider),"REGISTRY_REVIEW_READY");
 assert.equal(calls,2);
 assert.equal(await checkRegistry(env,async () => Response.json(true)),"REGISTRY_REVIEW_REFUSAL_NOT_VERIFIED");
 assert.equal(await checkRegistry(env,async () => new Response(null,{status:401})),"REGISTRY_REVIEW_CONNECTION_REJECTED");
 console.log("Review registry preflight: scope, anonymous denial and authenticated readiness verified offline.");
})().catch(err => {console.error(err); process.exitCode = 1;});
