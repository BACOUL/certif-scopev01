// Run separately from next build. Loopback-only, synthetic, no Stripe or mail.
// node scripts/test-diagnostic-handoff.cjs [new directory for review files]
const assert = require("node:assert/strict");
const { spawn, execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { once } = require("node:events");
const puppeteer = require("puppeteer-core");
const { click, downloadCsv } = require("./test-buyer-request-browser.cjs");
const { verifySummary } = require("./test-candidate-dossiers.cjs");
const form = "#simulation-fournisseur";
const status = "[data-local-checkout-status]";
const checkout = "[data-local-checkout]";
const endpoint = "/api/checkout/";
const marker = "FICTIF742";
const crypto = require("node:crypto");
const cases = [
  { width: 390, company: "Atelier Tamaris", electricity: 12000, gas: 0, total: "0,240", assisted: true },
  { width: 1280, company: "Bureau Nacre", electricity: 9000, gas: 10000, total: "1,990", assisted: false },
];

async function submit(page) {
  await page.click(form + " [data-confirm-assessment]");
  await click(page, "Calculer ma simulation gratuite", form);
  await page.waitForSelector("[data-diagnostic-total]");
}

async function exercise(browser, origin, item, out, trial) {
  const code = trial ? crypto.randomBytes(32).toString("hex") : null;
  let formBody;
  const page = await browser.newPage();
  const problems = [], sent = [];
  const { width, company, electricity, gas, assisted } = item;
  const act = label => click(page, label, form);
  page.setDefaultTimeout(9000);
  await page.setViewport({ width, height: 850, isMobile: width < 600, hasTouch: width < 600 });
  page.on("pageerror", e => problems.push(e.message));
  // Local lab observations only. No analytics, production traffic or INP claim.
  await page.evaluateOnNewDocument(() => {
    const lab = window.diagnosticLab = { lcpMs: null, shiftSum: 0 };
    if (PerformanceObserver.supportedEntryTypes.includes("largest-contentful-paint"))
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) lab.lcpMs = Math.round(entry.startTime);
      }).observe({ type: "largest-contentful-paint", buffered: true });
    if (PerformanceObserver.supportedEntryTypes.includes("layout-shift"))
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) if (!entry.hadRecentInput) lab.shiftSum += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
  });
  await page.setRequestInterception(true);
  page.on("request", r => {
    const url = new URL(r.url());
    if (url.hostname === "fonts.googleapis.com" || r.url() === "https://va.vercel-scripts.com/v1/script.debug.js") return r.abort();
    if (url.protocol === "data:" || url.protocol === "blob:") return r.continue();
    if (url.origin !== origin || [marker, ...cases.map(c => c.company)].some(value =>
      decodeURI(r.url()).includes(value) || r.postData()?.includes(value))) {
      problems.push("unexpected destination or identifying data");
      return r.abort();
    }
    if (trial && url.pathname === "/fr/commande-test/questionnaire/" && r.method() === "POST") {
      if (formBody) problems.push("unexpected double submission");
      formBody = r.postData();
      return r.continue();
    }
    if (url.pathname === endpoint && r.method() === "POST") sent.push(JSON.parse(r.postData()));
    else if (url.pathname.startsWith("/api/") || (r.method() !== "GET" && !url.pathname.startsWith("/_next/"))) {
      problems.push("unexpected write or API");
      return r.abort();
    }
    return r.continue();
  });
  const response = await page.goto(origin + "/fr/generate/", { waitUntil: "networkidle2", timeout: 90000 });
  assert.equal(response.status(), 200);
  assert.match(response.headers()["x-robots-tag"], /noindex/);
  // Initial webpack hydration can outlast the interaction timeout on a cold checkout.
  await page.waitForFunction(() => Object.keys(document.querySelector("#simulation-fournisseur form") || {})
    .some(k => k.startsWith("__reactProps")), { timeout: 30000 }).catch(async error => {
      // Only report local fixture diagnostics, never the entered data or a URL.
      const hasForm = !!(await page.$("#simulation-fournisseur form"));
      throw Error("Diagnostic not interactive. Form present=" + hasForm + ", page incidents=" + problems.length, { cause: error });
    });
  if (assisted) {
    await page.focus("#buyer-check > summary");
    await page.keyboard.press("Enter");
    await page.waitForSelector("#buyer-request", { visible: true });
    await page.focus("#buyer-request");
    await page.keyboard.sendCharacter(marker + " Scopes 1, 2 et 3, usine de Berlin, empreinte par unité.");
    await click(page, "Vérifier le périmètre");
    await page.waitForSelector("#buyer-result");
    const result = await page.$eval('[aria-labelledby="buyer-result"]', el => el.innerText);
    for (const phrase of ["hors périmètre", "Scopes 1, 2 et 3", "usine de Berlin", "empreinte par unité"])
      assert.ok(result.includes(phrase));
    assert.equal(await page.$("#buyer-check a"), null);
    await click(page, "Tout effacer");
  }
  await page.select(form + " form select", "2025");
  await page.click(form + " input[aria-describedby=carbon-site-help]");
  await act("Continuer vers mes consommations");
  for (const [source, amount] of [["electricity", electricity], ["gas", gas]]) {
    if (!amount) continue;
    const card = form + " [data-source-card=" + source + "]";
    await page.select(form + " [data-source=" + source + "]", "known");
    await page.type(card + " [data-quantity]", String(amount + (source === "electricity" ? 1000 : 0)));
    await page.click(card + " [data-reading-options] summary");
    await page.select(card + " [data-quality]", "invoice");
  }
  await act("Les autres sources ne concernent pas mon entreprise");
  await page.select(form + " [data-prior-state]", "provided");
  await page.type(form + " [data-prior-metric=scope2]", "0.42");
  await page.type(form + " [data-prior-metric=energy]", "12");
  await page.click(form + " [data-prior-comparable]");
  await submit(page);
  const expectedScope = gas ? "combustion_excluded" : "annual_rte_review";
  const scope = () => page.$eval("[data-order-scope]", el => el.dataset.orderScope);
  assert.equal(await scope(), expectedScope);
  const old = await downloadCsv(page);
  assert.equal(sent.length, 0);
  if (!trial) {
    // Hold a real server response after parsing, even if the request is aborted later.
    assert.ok(await page.$(checkout + ":enabled"), "first test unavailable");
    await page.evaluate(() => {
      const original = window.fetch;
      window.fetch = async (...args) => {
        const res = await original(...args);
        if (args[0] === "/api/checkout/") {
          window.fetch = original;
          const body = await res.json();
          res.json = () => new Promise(resolve => {
            window.releaseOld = () => resolve(body);
          });
        }
        return res;
      };
    });
    await page.click(checkout);
    await page.waitForFunction(() => !!window.releaseOld || !!document.querySelector("[data-local-checkout-status]").textContent, { timeout: 30000 });
    assert.ok(await page.evaluate(() => !!window.releaseOld), "local recalculation unavailable");
  } else {
    await page.waitForSelector("[data-trial-unavailable]");
    assert.equal(await page.$("[data-hosted-trial]"), null);
  }
  await act("Modifier mes données");
  await act("Retour");
  await page.waitForSelector(form + " input[aria-describedby=carbon-site-help]");
  await act("Continuer vers mes consommations");
  const input = form + " [data-source-card=electricity] [data-quantity]";
  await page.waitForSelector(input);
  await page.focus(input);
  await page.keyboard.down("Control");
  await page.keyboard.press("a");
  await page.keyboard.up("Control");
  await page.keyboard.type(String(electricity));
  await page.evaluate(() => {
    document.querySelector("#simulation-fournisseur form").addEventListener("submit", () => {
      window.diagnosticLab.submit = performance.now();
    }, { once: true });
  });
  await submit(page);
  const lab = await page.evaluate(async () => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const { lcpMs, shiftSum, submit } = window.diagnosticLab;
    return { lcpMs, shiftSum: Number(shiftSum.toFixed(4)), submitToDisplayMs: Math.round(performance.now() - submit) };
  });
  assert.ok(Number.isFinite(lab.submitToDisplayMs) && lab.submitToDisplayMs >= 0);
  console.log("LAB dev localhost", width, JSON.stringify(lab));
  if (!trial) {
    assert.ok(await page.$(checkout + ":enabled"), "correction blocked by old request");
    await page.evaluate(() => {
      window.releaseOld();
      return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))));
    });
    assert.equal(await page.$eval(status, el => el.textContent), "", "stale confirmation after correction");
  }
  await page.type("[data-order-company]", company);
  await page.type("[data-order-siren]", assisted ? "000000001" : "000000002");
  await page.type("[data-order-declarant]", marker);
  const csv = await downloadCsv(page);
  assert.notEqual(csv, old);
  assert.equal(sent.length, trial ? 0 : 1);
  assert.ok(!csv.includes(company) && !csv.includes(marker));
  if (!trial) {
    const pending = page.waitForResponse(r => r.url() === origin + endpoint);
    const started = performance.now();
    await page.click(checkout);
    const reply = await pending;
    assert.equal(reply.status(), 200);
    assert.equal(reply.headers()["cache-control"], "no-store");
    const body = await reply.json();
    console.log(width, "px, local corrected checkout click to JSON (one dev run, ms)", Math.round(performance.now() - started));
    assert.equal(body.mode, "local_review");
    assert.equal(body.canPurchase, false);
    assert.equal(body.orderScope, expectedScope);
    assert.equal(await scope(), expectedScope);
    console.log("PASS local corrected checkout", width, body.orderScope, "canPurchase", body.canPurchase);
    assert.equal(body.amountCents, 8900);
    assert.equal(body.simulationCsv, csv);
    assert.equal(body.year, 2025);
    assert.equal(body.energyMwh, gas ? 18 : 12);
    assert.equal(body.scope1T, gas ? 1.81 : 0);
    assert.equal(body.scope2T, electricity === 9000 ? 0.18 : 0.24);
    assert.equal(body.totalT.toFixed(3).replace(".", ","), item.total);
    await page.waitForFunction(s => document.querySelector(s)?.textContent.includes("aucun débit"), {}, status);
    assert.equal(sent.length, 2);
    assert.equal(sent[1].productVersion, "b3-v2");
    const quantities = a => Object.fromEntries(a.assessment.activities.map(l => [l.kind, l.quantity]));
    assert.equal(quantities(sent[0]).electricity, electricity + 1000);
    assert.deepEqual(quantities(sent[1]), gas ? { electricity, gas_pcs: gas } : { electricity });
    assert.equal(sent[1].assessment.identifier, "000000000");
    if (!gas) {
      // Same readings, prior calendar year, no prior data. Exercise the real
      // loopback endpoint. No purchase option exists even for a matched row.
      const { previous, ...data } = sent[1].assessment;
      const assessment = { ...data, year: 2024, start: "2024-01-01", end: "2024-12-31" };
      const post = input => fetch(origin + endpoint, { method: "POST", redirect: "error",
        headers: { origin, "content-type": "application/json" },
        body: JSON.stringify({ productVersion: "b3-v2", assessment: input }) });
      const response = await post(assessment);
      assert.equal(response.status, 200);
      const witness = await response.json();
      assert.equal(witness.orderScope, "reference_matched");
      assert.equal(witness.canPurchase, false);
      assert.equal(witness.energyMwh, 12);
      assert.equal(witness.totalT.toFixed(3), "0.420");
      assert.equal(witness.url, undefined);
      assert.equal((await post({ ...assessment, geography: "DE" })).status, 400);
      assert.equal((await post({ ...assessment, orderScope: "reference_matched" })).status, 400);
      console.log("PASS HTTP 2024 12 MWh 0.420 t reference only, no purchase, invalid zone and supplied decision rejected");
    }
  } else {
    await page.waitForSelector("[data-hosted-trial]");
    assert.ok((await page.$eval("#trial-summary", el => el.textContent)).includes(company));
    assert.equal(formBody, undefined);
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
  const popup = once(page, "popup", { signal: AbortSignal.timeout(15000) });
  await page.click("[data-preview-personal-report]");
  const [draft] = await popup;
  await draft.waitForSelector("[data-preview-qr-target]");
  await draft.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(img => img.decode()));
  });
  const base = path.join(out, String(width));
  const pdf = base + ".pdf";
  await draft.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
  const pages = execFileSync("pdftotext", ["-layout", pdf, "-"], { encoding: "utf8" }).split("\f").filter(s => s.trim());
  assert.match(pages[0], /QR de démonstration/);
  checkReport(pages, csv, old, item);
  fs.writeFileSync(base + ".csv", csv);
  await draft.close();
  if (trial) {
    await page.focus("#trial-operator");
    await page.keyboard.sendCharacter(code);
    const button = "[data-hosted-trial] button";
    await page.click(button);
    assert.ok(await page.$("[name=synthetic]:invalid"));
    assert.equal(formBody, undefined);
    await page.focus("[name=synthetic]");
    await page.keyboard.press("Space");
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.id), "trial-operator");
    const [post] = await Promise.all([page.waitForNavigation({ timeout: 60000 }), page.click(button)]);
    // Do not weaken the origin guard to let localhost impersonate a hosted preview.
    assert.equal(post.status(), 403);
    assert.match(post.headers()["x-robots-tag"], /noindex/);
    assert.match(await post.text(), /Accès refusé/);
    const fields = new URLSearchParams(formBody);
    assert.deepEqual([...fields.keys()].sort(), ["code", "csv", "dossier", "synthetic"]);
    assert.ok(fields.get("code") === code);
    assert.equal(fields.get("synthetic"), "yes");
    assert.equal(fields.get("csv"), crypto.createHash("sha256").update(csv).digest("hex"));
    const payload = fields.get("dossier");
    assert.ok(![marker, company, "000000001", "000000002", "@"].some(v => payload.includes(v)));
    assert.deepEqual(Object.fromEntries(JSON.parse(payload).activities.map(l => [l.kind, l.quantity])),
      gas ? { electricity, gas_pcs: gas } : { electricity });
    assert.equal(sent.length, 0);
  }
  assert.deepEqual(problems, []);
  await page.close();
  console.log(width, company, item.total, "tCO2e, correction, anonymous CSV, draft PDF,",
    trial ? "private form consent, CSV digest and loopback origin refusal OK" : "local 8900 cents OK");
  // Only for the in-process synthetic test. Never save a raw request.
  return { csv, old, front: pages[0], item, ...(trial ? { code, formBody } : { assessment: sent[1].assessment }) };
}

function checkReport(pages, csv, old, item) {
  const { company, gas } = item;
  assert.equal(pages.length, 4);
  assert.ok(pages.every(s => s.includes("NON VALABLE")));
  assert.ok(pages[0].includes(company));
  assert.ok(!pages.join("").includes(cases.find(c => c.company !== company).company));
  assert.equal(verifySummary(csv, pages[0]), item.total);

  assert.match(pages[3], /comparabilité non établie/i);
  const detail = pages[2].replace(/\s/g, "");
  const rows = csv.split("\r\n").filter(r => r.startsWith("detail;"));
  assert.equal(rows.length, gas ? 2 : 1);
  for (const row of rows) {
    const [, , kind, , quantity, unit, factor, emission] = row.split(";");
    const label = { electricity: "Électricité", gas_pcs: "Gaz naturel PCS" }[kind];
    const expected = label + "/" + unit + quantity + Number(factor).toFixed(6) + Number(emission).toFixed(4);
    assert.ok(detail.includes(expected.replace(/\s/g, "").replaceAll(".", ",")), kind);
  }
  assert.throws(() => verifySummary(old, pages[0]), assert.AssertionError);
}

async function run(out, trial = false, consume) {
  assert.ok(!fs.readdirSync(".").some(f => /^\.env($|\.)/.test(f)), "clean checkout required");
  const chromium = (await import("@sparticuz/chromium")).default;
  const browser = await puppeteer.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || await chromium.executablePath(),
    args: chromium.args.filter(flag => flag !== "--disable-web-security"), headless: true });
  const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "dev", "--webpack", "-H", "127.0.0.1", "-p", "0"], {
    env: { PATH: process.env.PATH, NODE_ENV: "development", NEXT_TELEMETRY_DISABLED: "1", NEXT_PUBLIC_CS_LOCAL_REVIEW_CHECKOUT: trial ? "0" : "1",
      ...(trial ? {
        VERCEL_ENV: "preview", VERCEL_URL: "certif-scope-revue-2026-fixture-jeason1.vercel.app",
        CS_REVIEW_ORDER_TRIAL: "1", CS_REVIEW_ORDER_TRIAL_UNTIL: new Date(Date.now() + 3600000).toISOString(),
        CS_REVIEW_HOSTED_WEBHOOK: "1", STRIPE_REVIEW_WEBHOOK_SECRET: "whsec_local_fixture_only",
        CS_REVIEW_REGISTRY_URL: "https://ruuyieypopvyxmmylsyy.supabase.co",
        CS_REVIEW_REGISTRY_PUBLISHABLE_KEY: "sb_publishable_fake-for-unit-tests",
        CS_REVIEW_REGISTRY_ORDER_TOKEN: crypto.randomBytes(32).toString("hex"),
        CS_REVIEW_RESEND_API_KEY: "re_fixture",
        CS_REVIEW_ORDER_TRIAL_CODE: crypto.randomBytes(32).toString("hex"), CS_REVIEW_DELIVERY_MODE: "resend",
      } : {}) },
    stdio: ["ignore", "pipe", "inherit"],
  });
  try {
    let output = "";
    const origin = await new Promise((resolve, reject) => {
      setTimeout(() => reject(Error("Local dev server timeout")), 30000).unref();
      server.once("exit", () => reject(Error("Dev server stopped")));
      server.stdout.on("data", data => {
        output += data;
        const url = output.match(/http:\/\/127\.0\.0\.1:\d+/);
        if (url && output.includes("Ready in")) resolve(url[0]);
      });
    });
    let returnHtml;
    if (trial) {
      const page = await fetch(origin + "/fr/retour-commande-test/");
      assert.equal(page.status, 200);
      assert.match(page.headers.get("x-robots-tag"), /noindex/);
      const html = await page.text();
      returnHtml = html;
      for (const route of ["document", "facture", "relance", "etat", "autre"]) {
        const path = "/fr/commande-test/" + route + "/";
        if (route !== "autre" && route !== "etat") assert.ok(html.includes(path));
        const res = await fetch(origin + path, { method: "POST", headers: { origin }, body: "code=bad" });
        assert.equal(res.status, 403);
        assert.match(res.headers.get("x-robots-tag"), /noindex/);
        assert.match(await res.text(), route === "autre" ? /Preview de consultation uniquement/ : /Accès refusé/);
      }
      console.log("PASS actual Next proxy: document, invoice, status and retry reach origin check, unrelated POST remains blocked");
    }
    const first = await exercise(browser, origin, cases[0], out, trial);
    const second = await exercise(browser, origin, cases[1], out, trial);
    assert.throws(() => verifySummary(first.csv, second.front), assert.AssertionError);
    assert.throws(() => verifySummary(second.csv, first.front), assert.AssertionError);
    console.log("Swapped CSVs rejected in both directions");
    if (trial) execFileSync(process.execPath, [path.join(__dirname, "test-review-hosted-webhook-http.cjs")], {
      stdio: "inherit", timeout: 90000, env: { PATH: process.env.PATH, CS_TRIAL_HTTP_LOCAL: origin },
    });
    const items = trial ? [first, second].map(item => ({ ...item, returnHtml })) : [first, second];
    return consume ? await consume(items, origin) : items;
  } finally {
    if (server.exitCode === null && server.signalCode === null) {
      const stopped = once(server, "exit");
      server.kill("SIGTERM");
      await stopped;
    }
    await browser.close();
  }
}
module.exports = { run, checkReport };
if (require.main === module) {
  const out = process.argv[2] ? path.resolve(process.argv[2]) : fs.mkdtempSync(path.join(require("node:os").tmpdir(), "cs-handoff-"));
  if (process.argv[2]) fs.mkdirSync(out);
  run(out).catch(err => { console.error(err); process.exitCode = 1; })
    .finally(() => { if (!process.argv[2]) fs.rmSync(out, { recursive: true, force: true }); });
}
