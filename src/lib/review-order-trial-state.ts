/** The trial flag alone is insufficient: never run on the historical project,
 * on production, or if the short trial window hasn't been configured. */
export function reviewOrderTrialOrigin(env:NodeJS.ProcessEnv=process.env,now=Date.now()):string|null{
  const until=Date.parse(env.CS_REVIEW_ORDER_TRIAL_UNTIL??"");
  const host=env.VERCEL_URL;
  if(env.CS_REVIEW_ORDER_TRIAL!=="1"||env.VERCEL_ENV!=="preview"||
     !host||!/^certif-scope-revue-2026-[a-z0-9-]+-jeason1\.vercel\.app$/.test(host)||
     !Number.isFinite(until)||until<=now||until-now>12*60*60*1000)return null;
  return "https://"+host;
}

/** Confirmation remains available for retries even after the trial form closes. */
export function hostedReviewWebhookOrigin(env:NodeJS.ProcessEnv=process.env):string|null{
  const host=env.VERCEL_URL;
  if(env.CS_REVIEW_HOSTED_WEBHOOK!=="1"||env.VERCEL_ENV!=="preview"||
     !host||!/^certif-scope-revue-2026-[a-z0-9-]+-jeason1\.vercel\.app$/.test(host))return null;
  return "https://"+host;
}

// Visibility only. Every POST still verifies the actual code and origin.
export function canReviewOrder(env:NodeJS.ProcessEnv=process.env,now=Date.now()):boolean{
 const primary=env.CS_REVIEW_ORDER_TRIAL_CODE;
 const second=env.CS_REVIEW_ORDER_TRIAL_SECOND_CODE;
 const valid=/^[a-f0-9]{64}$/;
 return Boolean(reviewOrderTrialOrigin(env,now)&&hostedReviewWebhookOrigin(env)&&
   env.STRIPE_REVIEW_WEBHOOK_SECRET&&primary&&valid.test(primary)&&
   (second===undefined||(second!==primary&&valid.test(second))));
}

/** Exercise the original public API URLs in the isolated review project.
 * The rewrite target still verifies the private code or raw Stripe signature.
 * Never enable the historical payment or credit handlers during this trial. */
export function hostedReviewLegacyTarget(path:string,method:string,contentType:string|null,env:NodeJS.ProcessEnv=process.env,now=Date.now()):string|null{
 if(method!=="POST"||!hostedReviewWebhookOrigin(env))return null;
 const media=contentType?.split(";",1)[0].trim().toLowerCase();
 if(/^\/api\/checkout\/?$/.test(path)&&media==="application/x-www-form-urlencoded"&&reviewOrderTrialOrigin(env,now))
  return "/fr/commande-test/demarrer/";
 if(/^\/api\/stripe\/webhook\/?$/.test(path)&&media==="application/json")
  return "/fr/commande-test/confirmation/";
 return null;
}
