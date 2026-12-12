import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";

// This is a read-only preview smoke test, never a checkout test.
const port = 35872;
const server = spawn(process.execPath, [
  "node_modules/next/dist/bin/next", "start", "-p", String(port), "-H", "127.0.0.1",
], {
  stdio: ["ignore", "pipe", "pipe"],
  env: {
    ...process.env,
    VERCEL_ENV: "preview",
    VERCEL_PROJECT_ID: "prj_uB8VwMP9wnONmHvVbrTPxyqYXD65",
    STRIPE_SECRET_KEY: "",
    STRIPE_PRICE_ID: "",
    CLOUDFLARE_API_TOKEN: "",
    RESEND_API_KEY: "",
    PDFSHIFT_API_KEY: "",
  },
});
let logs = "";
for (const stream of [server.stdout, server.stderr]) {
  stream.on("data", (chunk) => { logs += chunk.toString().slice(-1500); });
}
const root = "http://127.0.0.1:" + port;
async function request(path, init = {}) {
  return fetch(root + path, { signal: AbortSignal.timeout(15000), redirect: "follow", ...init });
}
try {
  let ready = false;
  for (let attempt = 0; attempt < 45; attempt++) {
    if (server.exitCode !== null) break;
    try {
      const res = await request("/fr/");
      if (res.status === 200) { ready = true; break; }
    } catch {}
    await wait(350);
  }
  assert.ok(ready, "Preview server did not respond. " + logs.slice(-1300));

  const visibleMarkup=s=>s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"");
  const page = await request("/fr/");
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.ok(html.includes("reglementation-2026-title"), "Original homepage regulation section missing");
  const markup = visibleMarkup(html);
  const hero = markup.match(/<section\b[^>]*\bid="hero"[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? "";
  const product = hero.match(/<div\b[^>]*\bdata-home-offer(?=[\s=>])[^>]*>[\s\S]*?<\/div>/i)?.[0] ?? "";
  assert.match(product, /Gratuit · Diagnostic et CSV/, "Free diagnostic or CSV missing from offer");
  assert.match(product, /89 € · Rapport PDF personnalisé/, "One paid report at 89 € must be shown");
  assert.match(product, /Pas encore en vente sur cet aperçu/, "The preview must not imply that orders are open");
  const heroLinks = [...hero.matchAll(/<a\b[^>]*>/gi)].map(([tag]) => tag);
  assert.ok(heroLinks.some(tag => /\bdata-home-diagnostic(?=[\s=>])/.test(tag) &&
    tag.includes('href="/fr/generate/#simulation-fournisseur"')), "Diagnostic CTA misses the questionnaire");
  assert.ok(heroLinks.some(tag => /\bdata-home-report-example(?=[\s=>])/.test(tag) &&
    tag.includes('href="/fr/fiche-carbone-fournisseur/specimen/"')), "Specimen CTA misses the reviewed PDF");
  assert.ok(!heroLinks.some(tag => /href="\/api\//.test(tag)), "Preview hero links to a closed API");
  assert.ok(!html.includes('data-offer-transition="2026"'), "Dual offer remains");
  assert.ok(html.includes("/fr/fiche-carbone-fournisseur/"), "New supplier sheet path not discoverable");
  assert.ok(html.includes("Que comprend le bilan carbone simplifié"), "Updated FAQ missing");
  assert.ok(html.includes("Aperçu Certif-Scope en lecture seule"), "Visible preview warning missing");
  assert.ok(html.includes("noindex,nofollow,noarchive"), "Review page must include noindex meta");

  for (const path of ["/fr/product/","/fr/pricing/"]) {
    const page = await request(path);
    assert.equal(page.status, 200, "Original commercial page missing: " + path);
    const pageHtml = await page.text();
    assert.ok(pageHtml.includes("bilan carbone simplifié"), path + ": no updated commercial explanation");
    assert.ok(!pageHtml.includes('data-offer-transition="2026"'), path + ": dual offer remains");
  }

  // All 24 language homes and 23 localized V2 availability pages.
  const locales=["bg","hr","cs","da","nl","en","et","fi","fr","de","el","hu","ga","it","lv","lt","mt","pl","pt","ro","sk","sl","es","sv"];
  for(const locale of locales){
    const res=await request("/"+locale+"/");
    assert.equal(res.status,200,locale+" home");
    const markup=visibleMarkup(await res.text());
    assert.match(markup,new RegExp('<html[^>]*lang="'+locale+'"'));
    assert.ok(markup.includes('https://www.certif-scope.com/'+locale+'/'),locale+" canonical");
    for(const alternate of locales) assert.ok(markup.toLowerCase().includes('hreflang="'+alternate+'"'),locale+" missing hreflang "+alternate);
    if(locale==="fr")continue;
    for(const route of ["/"+locale+"/","/"+locale+"/"+(locale==="de"?"erstellen":"generate")+"/"]){
      const response=await request(route);
      assert.equal(response.status,200,route);
      const html=visibleMarkup(await response.text());
      assert.ok(html.includes('data-v2-international-review="'+locale+'"'),route+" lacks V2 availability");
      assert.ok(html.includes('data-v2-method-copy="'+locale+'"'),route+" lacks localized B3 methodology");
      assert.ok(html.includes('data-legacy-credit-notice="'+locale+'"'),route+" lacks localized legacy rights notice");
      assert.ok(html.includes("2026/1560"),route+" lacks regulatory reference");
      assert.ok(html.includes("/specimens/bilan-carbone-fr-page-1.png"),route+" old PDF image");
      assert.ok(html.includes("/fr/fiche-carbone-fournisseur/specimen/"),route+" missing fixed specimen");
      assert.ok(!/href="\/api\//.test(html),route+" links to protected API");
      assert.ok(!html.includes('type="password"'),route+" unexpected password field");
    }
  }
  console.log("24 localized home metadata and 23 localized review paths passed.");
  // Editorial pages must not sell the old attestation or promise a live route.
  const editorialPaths = [
    "/fr/bilan-carbone-banque-pme/", "/fr/bilan-carbone-assurance-pme/",
    "/fr/document-carbone-fournisseur/", "/fr/difference-bilan-carbone-attestation-co2e/",
    "/fr/verify/demo/", "/fr/pricing/",
  ];
  for (const path of editorialPaths) {
    const response = await request(path);
    assert.equal(response.status, 200, path);
    const raw = await response.text();
    const markup = visibleMarkup(raw);
    assert.doesNotMatch(markup, /Générer mon attestation|href="\/api\/(sample|checkout)/, path);
    assert.doesNotMatch(raw, /schema\.org\/InStock/, path);
    assert.match(markup, /href="\/fr\/generate\//, path);
    if (path === "/fr/verify/demo/") {
      assert.match(markup, /href="\/fr\/verify\/"/);
      assert.match(markup, /Essayer le diagnostic gratuit/);
    } else if (path === "/fr/pricing/") {
      assert.match(markup, /Achat non ouvert/);
      assert.match(markup, /reste à valider de bout en bout/);
    } else {
      assert.match(markup, /href="\/fr\/fiche-carbone-fournisseur\/specimen\/"/);
      assert.match(markup, /rapport prévu à 89 €/i);
    }
  }
  console.log("6 French editorial paths: one diagnostic offer, no legacy sales CTA, historical verification retained.");
  const simulation = await request("/fr/generate/");
  assert.equal(simulation.status, 200, "Supplier simulator must live in original generation route");
  const simHtml = await simulation.text();
  for (const phrase of [
    "simulation-fournisseur",
    "Calculer gratuitement mon bilan carbone",
    "Continuer vers mes consommations",
    "Progression de la simulation",
    "Contactez le support",
  ]) {
    assert.ok(simHtml.includes(phrase), "Original generate page must expose unified simulation: " + phrase);
  }

  assert.ok(!simHtml.includes("Consulter le formulaire historique"));
  const legacy=await request("/fr/support/document-existant/");
  assert.equal(legacy.status,200);
  assert.ok((await legacy.text()).includes("Assistance pour les documents existants"));
  const oldMethod=await request("/fr/support/document-existant/methode/");
  assert.equal(oldMethod.status,200);
  assert.ok((await oldMethod.text()).includes("Méthode des documents déjà délivrés"));
  assert.ok(html.includes("/specimens/bilan-carbone-fr-page-1.png"), "Homepage must display the actual specimen first page");
  assert.ok(!html.includes("/bilan-carbone-preview-fr.svg"), "Homepage must not display the old illustration");
  for (const n of [1, 2, 3, 4]) {
    const visual=await request(`/specimens/bilan-carbone-fr-page-${n}.png`);
    assert.equal(visual.status,200, `Specimen page ${n} must be accessible`);
    assert.ok((visual.headers.get("content-type") || "").startsWith("image/png"));
    const bytes=Buffer.from(await visual.arrayBuffer());
    assert.equal(bytes.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
  }
  for(const path of ["/fr/product/methodology/","/fr/product/compliance/","/fr/contact/"]){const response=await request(path);assert.equal(response.status,200,path);}
  const supplier = await request("/fr/fiche-carbone-fournisseur/");
  assert.equal(supplier.status, 200, "New supplier information route missing");
  const supplierHtml = await supplier.text();
  for (const required of ["Simulation gratuite","scope 1","scope 2","2026/1560","89 €","aucun achat disponible"]) {
    assert.ok(supplierHtml.includes(required), "Supplier info missing: "+required);
  }
  assert.ok(supplierHtml.includes("noindex"), "Unlaunched product page must not be indexed");
  assert.ok(!supplierHtml.includes('href="/api/checkout'), "Future product must not expose live payment CTA");
  assert.ok(supplierHtml.includes("/fr/fiche-carbone-fournisseur/specimen/"), "Fictional PDF specimen link missing");

  const pdfSample = await request("/fr/fiche-carbone-fournisseur/specimen/");
  assert.equal(pdfSample.status, 200, "Fictional supplier PDF specimen must be downloadable without payment");
  assert.ok((pdfSample.headers.get("content-type") || "").startsWith("application/pdf"));
  assert.ok((pdfSample.headers.get("content-disposition") || "").includes("specimen"));
  const pdfBytes = new Uint8Array(await pdfSample.arrayBuffer());
  assert.ok(pdfBytes.length > 2500, "Specimen PDF is unexpectedly small");
  assert.equal(String.fromCharCode(...pdfBytes.slice(0, 5)), "%PDF-", "Response must be a real PDF");
  assert.equal((Buffer.from(pdfBytes).toString("latin1").match(/\/Type\s*\/Page\b/g) || []).length, 4);
  const staticPdf=await request("/specimens/bilan-carbone-fr.pdf");
  assert.equal(staticPdf.status,200);
  assert.deepEqual(Buffer.from(await staticPdf.arrayBuffer()),Buffer.from(pdfBytes),"PDF download must be the exact same generated specimen");

  const qrHome = await request("/fr/verify/bilan/");
  assert.equal(qrHome.status, 200);
  assert.ok((await qrHome.text()).includes("Vérifier un bilan carbone"));
  const demo = await request("/fr/verify/bilan/?id=CS-SPECIMEN-2023-0001");
  assert.equal(demo.status, 200);
  const demoHtml = await demo.text();
  assert.ok(demoHtml.includes("Spécimen — non valable"));
  assert.ok(demoHtml.includes(createHash("sha256").update(pdfBytes).digest("hex")), "Expected digest must match the final PDF bytes");
  const unknown = await request("/fr/verify/bilan/?id=unknown&status=valid&company=FAKE-COMPANY");
  assert.equal(unknown.status, 200);
  const unknownHtml = await unknown.text();
  assert.ok(unknownHtml.includes("Référence non vérifiable"));
  // Next.js embeds the request URL in its hydration scripts; test visible markup.
  const visible = unknownHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"");
  assert.ok(!visible.includes("FAKE-COMPANY"));
  assert.ok(!visible.includes("data-verification-record"));
  for (const [id,label] of [["DEMO-VALID","Document valide"],["DEMO-REPLACED","Document remplacé"],["DEMO-REVOKED","Document révoqué"]]) {
    const res = await request("/fr/verify/bilan/?id="+id);
    assert.equal(res.status,200);
    const markup=(await res.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,"");
    assert.ok(markup.includes("DÉMONSTRATION FICTIVE"));
    assert.ok(markup.includes(label));
    assert.ok(markup.includes("SIREN") && markup.includes("000 000 000 (fictif)"));
  }
  const unavailable=await request("/fr/verify/bilan/?id="+"a".repeat(48));
  assert.equal(unavailable.status,200);
  const unavailableMarkup=visibleMarkup(await unavailable.text());
  assert.ok(unavailableMarkup.includes("Vérification temporairement indisponible"));
  assert.ok(!unavailableMarkup.includes("data-verification-record"),"Unconfigured registry must not display a valid record");
  const legacyVerify = await request("/fr/verify/");
  assert.equal(legacyVerify.status, 200);
  assert.ok((await legacyVerify.text()).includes("/fr/verify/bilan/"));

  for (const path of [
    "/api/checkout-pack?pack=5",
    "/api/sample",
    "/fr/success/?session_id=fake",
  ]) {
    const response = await request(path);
    assert.equal(response.status, 403, path + ": preview must block access");
  }
  const testReturn = await request("/fr/retour-commande-test/?session_id=cs_test_unverified");
  assert.equal(testReturn.status, 200);
  assert.match(testReturn.headers.get("x-robots-tag") ?? "", /noindex/);
  const returnMarkup = visibleMarkup(await testReturn.text());
  assert.match(returnMarkup, /Cette page ne confirme pas le paiement/);
  assert.doesNotMatch(returnMarkup, /cs_test_unverified|href="\/api\//);
  assert.match(returnMarkup, /href="\/fr\/generate\/#simulation-fournisseur"/);
  const checkout = await request("/api/checkout", {method:"POST", headers:{"content-type":"application/json"}, body:"{}"});
  assert.equal(checkout.status, 403, "API checkout must be denied before Stripe execution");
  const blockedPost = await request("/review-blocked/", {method:"POST", headers:{"content-type":"application/json"}, body:"{}"});
  assert.equal(blockedPost.status, 403, "The denial route must reject writes");
  console.log("Read-only preview smoke passed: supplier simulator, legacy form, original pages and blocked APIs.");
} finally {
  server.kill("SIGTERM");
  await Promise.race([new Promise(resolve=>server.once("exit",resolve)), wait(2000)]);
  if (server.exitCode === null) server.kill("SIGKILL");
}
