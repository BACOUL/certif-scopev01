// Build only: do not expose a status route or reuse a credential outside preview.
const reviewHost = /^certif-scope-revue-2026-[a-z0-9-]+-jeason1\.vercel\.app$/;
const supabaseUrl = /^https:\/\/[a-z]{20}\.supabase\.co\/?$/;
const publishableKey = /^sb_publishable_[A-Za-z0-9_-]+$/;
const secretToken = /^[a-f0-9]{64}$/;

async function checkRegistry(env, fetcher = fetch) {
  if (env.VERCEL_ENV !== "preview" || !reviewHost.test(env.VERCEL_URL ?? "")) return "SKIPPED";
  const { CS_REVIEW_REGISTRY_URL: url, CS_REVIEW_REGISTRY_PUBLISHABLE_KEY: key, CS_REVIEW_REGISTRY_HEALTH_TOKEN: token } = env;
  if (!supabaseUrl.test(url ?? "") || !publishableKey.test(key ?? "") || !secretToken.test(token ?? "")) {
    return "REGISTRY_REVIEW_CONFIGURATION_REQUIRED";
  }
  const endpoint = new URL("/rest/v1/rpc/cs_review_registry_ready", url);
  const post = (credential) => fetcher(endpoint, {
    method: "POST",
    headers: {
      apikey: key,
      "content-type": "application/json",
      ...(credential ? { "x-cs-registry-health": credential } : {}),
    },
    body: "{}",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  try {
    const denied = await post();
    await denied.body?.cancel();
    if (denied.status !== 401 && denied.status !== 403) return "REGISTRY_REVIEW_REFUSAL_NOT_VERIFIED";
    const accepted = await post(token);
    if (!accepted.ok) {
      await accepted.body?.cancel();
      return "REGISTRY_REVIEW_CONNECTION_REJECTED";
    }
    return await accepted.json() === true ? "REGISTRY_REVIEW_READY" : "REGISTRY_REVIEW_SCHEMA_NOT_READY";
  } catch {
    return "REGISTRY_REVIEW_UNAVAILABLE";
  }
}
if (require.main === module) {
  checkRegistry(process.env).then(status => {
    if (status !== "SKIPPED") console.log("[Order registry preflight]", status);
  });
}
module.exports = { checkRegistry };
