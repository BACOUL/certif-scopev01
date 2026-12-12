// Read-only audit on localhost: never follow external links or contact production.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { setTimeout as wait } from "node:timers/promises";
const root = "http://127.0.0.1:35873";
const locales = ["bg","hr","cs","da","nl","en","et","fi","fr","de","el","hu","ga","it","lv","lt","mt","pl","pt","ro","sk","sl","es","sv"];
const hosts = new Set(["127.0.0.1:35873","www.certif-scope.com","certif-scope.com"]);
const app = path.resolve("src/app");
const walk = dir => readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(dir,x.name)):[path.join(dir,x.name)]);
const files=walk(app);
const routes=files.filter(f=>/\/page\.(tsx|ts|jsx|js)$/.test(f)).map(f=>"/"+path.relative(app,path.dirname(f)).split(path.sep).filter(s=>!s.startsWith("(")).join("/")+"/").map(s=>s.replace(/\/+/g,"/")).filter(s=>!s.includes("["));
const api=files.filter(f=>/\/route\.(tsx|ts|jsx|js)$/.test(f)).map(f=>"/"+path.relative(app,path.dirname(f)).split(path.sep).join("/")+"/").filter(s=>s.startsWith("/api/")&&!s.includes("["));
const planned=new Set([...routes,...locales.map(l=>"/"+l+"/"),"/fr/verify/bilan/"]);
// A closed test form must not be a public crawl target or linked by the
// default preview. An infrastructure 404 or proxy 403 both deny POST.
// Route GET statuses remain exact except the two POST-only historical API
// dispatchers, where a 405 from Next is as much a denial as a proxy 403.
const trialPaths=new Map([
 ["/fr/commande-test/",{GET:[404],POST:[403,404]}],
 ["/fr/commande-test/demarrer/",{GET:[405],POST:[403,404]}],
 ["/fr/commande-test/confirmation/",{GET:[405],POST:[403,404]}],
 ["/fr/commande-test/document/",{GET:[405],POST:[403,404]}],
]);
const privatePath=p=>/^\/api(?:\/|$)/.test(p)||/\/(?:success|erfolg|review-blocked)(?:\/|$)/.test(p)||trialPaths.has(p.replace(/\/?$/,"/"));
const norm=p=>p.replace(/\/+$/,"")||"/";
const htmlDecode=s=>s.replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#x27;|&#39;/g,"'");
const visible=s=>s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,"");
const attr=(tag,name)=>{const m=tag.match(new RegExp("\\b"+name+"\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')","i"));return m?htmlDecode(m[1]??m[2]):null};
for(const f of walk(path.resolve("public")).filter(f=>/sitemap[^/]*\.xml$/.test(f))){
 for(const m of readFileSync(f,"utf8").matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)){
  try{const u=new URL(htmlDecode(m[1]));if(hosts.has(u.host)&&!u.pathname.endsWith(".xml"))planned.add(u.pathname)}catch{}
 }
}
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p","35873","-H","127.0.0.1"],{stdio:"ignore",env:{...process.env,VERCEL_ENV:"preview",VERCEL_PROJECT_ID:"prj_uB8VwMP9wnONmHvVbrTPxyqYXD65",CS_REVIEW_ORDER_TRIAL:"0",CS_REVIEW_HOSTED_WEBHOOK:"0",STRIPE_SECRET_KEY:"",STRIPE_WEBHOOK_SECRET:"",CLOUDFLARE_API_TOKEN:"",RESEND_API_KEY:"",PDFSHIFT_API_KEY:""}});
const report={seo:[],seoFindings:[],sourceLegacyLinks:[],routes:[],broken:[],missingAnchors:[],legacyCopy:[],localeMismatch:[],commercialLinks:[],guardFailures:[],externalLinkCount:0,skippedPrivateRoutes:[],scanTruncated:false};
const pages=new Map(),edges=[];
async function request(p,method="GET"){
 let u=new URL(p,root);if(u.origin!==root)throw Error("external request denied");
 for(let i=0;i<8;i++){
  const res=await fetch(u,{method,redirect:"manual",signal:AbortSignal.timeout(20000),headers:{"User-Agent":"Certif-Scope-local-release-audit"}});
  if(res.status>=300&&res.status<400&&res.headers.has("location")){
   const dest=new URL(res.headers.get("location"),u);if(dest.origin!==root)throw Error("external redirect");
   if(privatePath(dest.pathname)&&!privatePath(u.pathname))throw Error("redirect to protected flow");
   await res.body?.cancel();u=dest;continue;
  }
  return {res,url:u.pathname};
 }
 throw Error("redirect loop");
}
async function scan(p){
 if(privatePath(p)){report.skippedPrivateRoutes.push(p);return;}
 try{
  const {res,url}=await request(p);const type=res.headers.get("content-type")||"";
  const item={path:p,status:res.status,finalPath:url,contentType:type.split(";")[0]};
  report.routes.push(item);
  if(!res.ok){await res.body?.cancel();return;}
  if(!type.includes("text/html")){await res.body?.cancel();return;}
  const raw=await res.text();
  const html=visible(raw);
  const title=html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim()||"";
  const meta=[...html.matchAll(/<meta\b[^>]*>/gi)].map(m=>m[0]);
  const links=[...html.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0]);
  const canonical=links.filter(t=>attr(t,"rel")==="canonical").map(t=>attr(t,"href"));
  const alternates=links.filter(t=>attr(t,"rel")==="alternate"&&attr(t,"hreflang")).map(t=>({locale:attr(t,"hreflang"),href:attr(t,"href")}));
  const description=meta.find(t=>attr(t,"name")==="description");
  const robots=meta.filter(t=>attr(t,"name")==="robots").map(t=>attr(t,"content"));
  const isHome=/^\/[a-z]{2}\/$/.test(url);
  const seo={path:p,finalPath:url,title,description:description?attr(description,"content"):null,canonical,alternates,robots};
  report.seo.push(seo);
  const addSeo=(reason)=>report.seoFindings.push({path:p,reason});
  if(!title)addSeo("missing title");
  if(!seo.description)addSeo("missing description");
  if(canonical.length>1)addSeo("multiple canonical URLs");
  if(canonical.length===1){try{const u=new URL(canonical[0]);if(u.origin!=="https://www.certif-scope.com")addSeo("noncanonical host");if(norm(u.pathname)!==norm(url))addSeo("canonical differs from resolved URL; review intentional consolidation");}catch{addSeo("invalid canonical")}}
  else if(isHome)addSeo("missing canonical on localized homepage");
  if(isHome){
    if(canonical[0]!=="https://www.certif-scope.com"+url)addSeo("homepage canonical mismatch");
    for(const l of locales)if(!alternates.some(a=>a.locale===l&&a.href==="https://www.certif-scope.com/"+l+"/"))addSeo("missing or incorrect homepage hreflang "+l);
    if(!alternates.some(a=>a.locale==="x-default"&&a.href==="https://www.certif-scope.com/fr/"))addSeo("missing homepage x-default");
  }
  for(const tag of raw.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
    try{JSON.parse(tag[1])}catch{addSeo("invalid JSON-LD")}
  }
  const lang=attr(html.match(/<html\b[^>]*>/i)?.[0]||"","lang");
  const expected=url.split("/").filter(Boolean)[0];
  if(locales.includes(expected)&&lang!==expected)report.localeMismatch.push({path:p,expected,actual:lang});
  if(!/noindex/i.test(res.headers.get("x-robots-tag")||""))report.guardFailures.push({path:p,reason:"missing noindex response header"});
  const ids=new Set([...html.matchAll(/\b(?:id|name)="([^"]+)"/g)].map(m=>htmlDecode(m[1])));
  pages.set(norm(p),{status:res.status,ids});
  pages.set(norm(url),{status:res.status,ids});
  const plain=html.replace(/<[^>]+>/g," ").replace(/\s+/g," ");
  const markers=["spend-based","dépenses annuelles","PDF signé","Ed25519","Générer une attestation","indicative spend"];
  const hits=markers.filter(s=>plain.toLowerCase().includes(s.toLowerCase()));
  if(hits.length)report.legacyCopy.push({path:p,markers:hits,scope:/^\/fr\/(?:support\/document-existant|verify(?:\/technical|\/demo)?\/?$)/.test(p)?"historical":"review_required"});
  for(const match of html.matchAll(/<a\b[^>]*>/gi)){
   const href=attr(match[0],"href");if(!href||/^(?:mailto:|tel:|javascript:|data:)/i.test(href))continue;
   let u;try{u=new URL(href,new URL(url,root))}catch{continue}
   if(!["https:","http:"].includes(u.protocol))continue;
   if(!hosts.has(u.host)){report.externalLinkCount++;continue;}
   if(privatePath(u.pathname)){report.commercialLinks.push({from:p,to:u.pathname});continue;}
   if(u.pathname.includes("..")||u.pathname.startsWith("/_next/"))continue;
   // Query strings are deliberately not crawled; QR/checkout parameters have dedicated tests.
   edges.push({from:p,to:u.pathname,anchor:u.hash?u.hash.slice(1):""});
   if(!planned.has(u.pathname)&&planned.size<650)planned.add(u.pathname);
   else if(planned.size>=650&&!planned.has(u.pathname))report.scanTruncated=true;
  }
 }catch(e){report.routes.push({path:p,status:0,error:String(e.message||e)});}
}
try{
 let ready=false;
 for(let i=0;i<60;i++){try{const {res}=await request("/fr/");if(res.ok){await res.body?.cancel();ready=true;break}}catch{}await wait(300)}
 assert.ok(ready,"local review server unavailable");
 const checked=new Set();
 while(true){
  const next=[...planned].filter(p=>!checked.has(p)).slice(0,8);
  if(!next.length)break;
  next.forEach(p=>checked.add(p));await Promise.all(next.map(scan));
 }
 const results=new Map(report.routes.map(r=>[norm(r.path),r]));
 const unique=new Set();
 for(const edge of edges){
  const item=results.get(norm(edge.to));
  const key=edge.from+"|"+edge.to+"|"+edge.anchor;if(unique.has(key))continue;unique.add(key);
  if(!item||item.status<200||item.status>=400){report.broken.push({from:edge.from,to:edge.to,status:item?.status??"unscanned"});continue}
  if(edge.anchor&&item.contentType==="text/html"){
   let anchor=edge.anchor;try{anchor=decodeURIComponent(anchor)}catch{}
   if(!pages.get(norm(edge.to))?.ids.has(anchor))report.missingAnchors.push({from:edge.from,to:edge.to,anchor});
  }
 }
 for(const p of [...api,"/fr/success/","/en/success/","/de/erfolg/","/review-blocked/"]){
  for(const method of ["GET","POST"]){
   try{
    const {res}=await request(p,method);
    const expected=method==="GET"&&/^\/api\/(?:checkout|stripe\/webhook)\/?$/.test(p)?[403,405]:[403];
    if(!expected.includes(res.status))report.guardFailures.push({path:p,method,status:res.status,expected});
    await res.body?.cancel();
   }
   catch(e){report.guardFailures.push({path:p,method,error:String(e.message||e)})}
  }
 }
 for(const [p,methods] of trialPaths){
  for(const [method,expected] of Object.entries(methods)){
   try{const {res}=await request(p,method);if(!expected.includes(res.status))report.guardFailures.push({path:p,method,status:res.status,expected});await res.body?.cancel();}
   catch(e){report.guardFailures.push({path:p,method,error:String(e.message||e)});}
  }
 }
 for(const f of walk(path.resolve("src")).filter(f=>/\.(tsx?|jsx?)$/.test(f))){
   if(f.includes("/api/"))continue;
   const source=readFileSync(f,"utf8");
   const hits=source.split("\n").map((line,i)=>({line,i})).filter(x=>/href\s*[:=]|sample\s*:/.test(x.line)&&/\/api\/(?:sample|attestation\/eu-sample|checkout-pack)/.test(x.line));
   if(hits.length)report.sourceLegacyLinks.push({file:path.relative(process.cwd(),f),lines:hits.map(x=>x.i+1)});
 }
 report.summary={seoPages:report.seo.length,seoFindings:report.seoFindings.length,sourceLegacyLinkFiles:report.sourceLegacyLinks.length,pagesAndAssets:report.routes.length,failedRoutes:report.routes.filter(r=>r.status<200||r.status>=400).length,brokenLinks:report.broken.length,missingAnchors:report.missingAnchors.length,legacyCopyPages:report.legacyCopy.filter(r=>r.scope==="review_required").length,localeMismatch:report.localeMismatch.length,commercialLinks:report.commercialLinks.length,protectedRoutes:api.length+4+trialPaths.size,guardFailures:report.guardFailures.length,externalLinksNotTested:report.externalLinkCount,truncated:report.scanTruncated};
 for(const k of Object.keys(report))if(Array.isArray(report[k]))report[k].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
 mkdirSync("artifacts/site-audit",{recursive:true});
 writeFileSync("artifacts/site-audit/report.json",JSON.stringify(report,null,2));
 console.log("SITE_AUDIT_SUMMARY "+JSON.stringify(report.summary));
 console.log("SITE_AUDIT_FAILED_ROUTES "+JSON.stringify(report.routes.filter(r=>r.status<200||r.status>=400)));
 console.log("SITE_AUDIT_LEGACY_COPY "+JSON.stringify(report.legacyCopy));
 console.log("SITE_AUDIT_BROKEN_LINKS "+JSON.stringify(report.broken.slice(0,60)));
 console.log("SITE_AUDIT_MISSING_ANCHORS "+JSON.stringify(report.missingAnchors.slice(0,30)));
 console.log("SITE_AUDIT_LOCALE "+JSON.stringify(report.localeMismatch));
 console.log("SITE_AUDIT_GUARD "+JSON.stringify(report.guardFailures));
 const targets=Object.create(null);
 for(const link of report.commercialLinks)targets[link.to]=(targets[link.to]||0)+1;
 console.log("SITE_AUDIT_PROTECTED_LINK_TARGETS "+JSON.stringify(targets));
 console.log("SITE_AUDIT_SEO "+JSON.stringify(report.seoFindings.slice(0,100)));
 console.log("SITE_AUDIT_SOURCE_LEGACY_LINKS "+JSON.stringify(report.sourceLegacyLinks));
 console.log("SITE_AUDIT_PROTECTED_LINK_PAGES "+JSON.stringify([...new Set(report.commercialLinks.map(x=>x.from))]));
 assert.equal(report.guardFailures.length,0,"preview guard failures");
 assert.equal(report.scanTruncated,false,"audit coverage truncated");
 assert.equal(report.summary.failedRoutes,0,"route errors");
 assert.equal(report.broken.length,0,"broken internal links");
 assert.equal(report.commercialLinks.filter(link=>trialPaths.has(link.to.replace(/\/?$/,"/"))).length,0,"closed trial linked from public pages");
 assert.equal(report.missingAnchors.length,0,"broken internal anchors");
 assert.equal(report.localeMismatch.length,0,"document language mismatch");
 // Initial discovery audit: other findings must be triaged before release, not hidden.
}finally{
 server.kill("SIGTERM");
 await Promise.race([new Promise(resolve=>server.once("exit",resolve)),wait(2000)]);
 if(server.exitCode===null)server.kill("SIGKILL");
}
