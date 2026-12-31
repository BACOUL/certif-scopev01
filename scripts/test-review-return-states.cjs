// Run after a local webpack build. Mock ONLY the responses presented to the
// form. The separate recovery test uses the real handlers and a local registry.
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { randomBytes } = require("node:crypto");
const fs = require("node:fs"), path = require("node:path");
const routes = [["fr", "/fr/generate/", "/fr/retour-commande-test/"],
  ["en", "/en/generate/", "/en/test-order-return/"], ["de", "/de/erstellen/", "/de/testbestellung/"]];

async function withBuild(open, inspect) {
  const code = randomBytes(32).toString("hex");
  const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", "0"], {
    env: { PATH: process.env.PATH, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1",
      VERCEL_ENV: open ? "preview" : "production", VERCEL_URL: "certif-scope-revue-2026-fixture-jeason1.vercel.app",
      CS_REVIEW_ORDER_TRIAL: "1", CS_REVIEW_ORDER_TRIAL_CODE: code, CS_REVIEW_HOSTED_WEBHOOK: "1",
      CS_REVIEW_ORDER_TRIAL_UNTIL: new Date(Date.now() + 3600000).toISOString(),
      STRIPE_REVIEW_WEBHOOK_SECRET: "whsec_fixture", CS_REVIEW_DELIVERY_MODE: "resend" },
    stdio: ["ignore", "pipe", "inherit"],
  });
  try {
    let output = "";
    const origin = await new Promise((resolve, reject) => {
      setTimeout(() => reject(Error("Local build failed to start")), 15000).unref();
      server.once("exit", () => reject(Error("Local server stopped")));
      server.stdout.on("data", data => {
        output += data;
        const url = output.match(/http:\/\/127\.0\.0\.1:\d+/);
        if (url && output.includes("Ready in")) resolve(url[0]);
      });
    });
    for (const [locale, start, end] of routes) {
      for (const location of [start, end]) {
        const response = await fetch(origin + location);
        assert.equal(response.status, 200);
        const html = await response.text();
        assert.ok(!html.includes(code));
        if (location === start) assert.equal(html.includes('data-resume-trial="' + locale + '"'), open);
        else {
          assert.match(response.headers.get("x-robots-tag"), /noindex/);
          assert.equal(html.includes('id="cs-download-code"'), open);
        }
      }
    }
    if (!open) {
      const result = await fetch(origin + "/fr/commande-test/etat/", { method: "POST", body: "code=bad" });
      assert.equal(result.status, 403);
    }
    console.log("PASS build FR EN DE, trial controls", open ? "present on isolated preview" : "closed even with trial flag in production mode");
    if (inspect) await inspect(origin);
  } finally {
    if (server.exitCode === null && server.signalCode === null) {
      const stopped = once(server, "exit");
      server.kill("SIGTERM");
      await stopped;
    }
  }
}

async function inspect(origin) {
  const chromium = (await import("@sparticuz/chromium")).default;
  const browser = await require("puppeteer-core").launch({ headless: true,
    executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || await chromium.executablePath(),
    args: chromium.args.filter(flag => flag !== "--disable-web-security") });
  const dir = process.argv[2];
  if (dir) fs.mkdirSync(dir);
  try {
    const page = await browser.newPage();
    const incidents = [];
    page.setDefaultTimeout(7500);
    page.on("pageerror", e => incidents.push(e.message));
    await page.setRequestInterception(true);
    page.on("request", req => {
      const url = new URL(req.url());
      if (req.method() === "GET" && (url.origin === origin || url.protocol === "data:")) return req.continue();
      if (req.method() !== "GET" || req.isNavigationRequest()) incidents.push("Unexpected write or navigation");
      return req.abort();
    });
    for (const [locale, , end] of routes) {
      const width = locale === "en" ? 1280 : 390;
      await page.setViewport({ width, height: 900 });
      await page.goto(origin + end + "?session_id=cs_test_unverified&state=ready");
      await page.waitForSelector('form[data-hydrated=true] [data-state=idle]');
      assert.equal(await page.$('button[aria-label="Scroll to top"]'), null);
      assert.notEqual(await page.$eval('[role=status][data-state]', el => getComputedStyle(el).display), "none");
      await page.evaluate(() => {
        const original = window.fetch;
        window.fetch = (url, opts) => {
          if (typeof url !== "string" || !url.startsWith("/fr/commande-test/")) return original(url, opts);
          window.requests++;
          const { status, body, retry, hold } = window.fixture;
          const response = Response.json(body, { status, headers: retry ? { "Retry-After": "90" } : {} });
          // Deliberately return the old response even if its signal was aborted.
          if (hold) return new Promise(resolve => { window.release = () => resolve(response); });
          return Promise.resolve(response);
        };
        window.requests = 0;
      });
      const field = "#cs-download-code";
      await page.focus(field);
      await page.keyboard.sendCharacter(randomBytes(32).toString("hex"));
      const button = kind => '[data-action="' + kind + '"]';
      const expect = async (kind, expected, fixture) => {
        await page.evaluate(f => { window.fixture = f; }, fixture);
        await page.click(button(kind));
        const el = await page.waitForSelector('[role=status][data-state="' + expected + '"]');
        assert.ok(await el.evaluate(node => node.innerText.trim().length > 8 && !node.innerText.includes("cs_test_unverified")));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      };
      for (const state of ["missing","waiting","confirmed","preparing","ready","unavailable"]) {
        await expect("etat", state, { status: 200, body: { state } });
        if (dir && locale === "fr" && ["waiting","preparing","ready"].includes(state)) {
          // Start at the top so the fixed navigation stays above the instructions.
          const height = await page.evaluate(() => {
            window.scrollTo({ top: 0, behavior: "instant" });
            return Math.ceil(document.querySelector("[data-private-return]").getBoundingClientRect().bottom);
          });
          await page.screenshot({ path: path.join(dir, state + ".png"), captureBeyondViewport: true,
            clip: { x: 0, y: 0, width, height } });
        }
      }
      await expect("document", "unverified", { status: 409, body: {} });
      await expect("document", "preparing", { status: 409, retry: true, body: {} });
      await expect("document", "failed", { status: 503, retry: true, body: {} });
      await expect("document", "error", { status: 200, body: { state: "ready" } });
      await expect("facture", "invoicePending", { status: 409, body: {} });
      await expect("facture", "error", { status: 200, body: { href: "https://example.invalid/" } });
      await expect("relance", "mailPending", { status: 409, body: {} });
      await expect("etat", "error", { status: 200, body: { state: "paid" } });
      await expect("etat", "checking", { status: 200, hold: true, body: { state: "ready" } });
      await page.click(button("etat"));
      assert.equal(await page.evaluate(() => window.requests), 15);
      await page.click(button("clear"));
      await page.evaluate(() => window.release());
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.ok(await page.$("[data-state=idle]"));
      assert.equal(await page.$eval(field, el => el.value.length), 0);
      assert.deepEqual(incidents, []);
      console.log("PASS simulated UI", locale, width, "6 states, 8 recovery cases, duplicate suppressed, stale reply ignored");
    }
  } finally { await browser.close(); }
}

assert.ok(!fs.readdirSync(".").some(f => /^\.env($|\.)/.test(f)), "clean checkout required");
withBuild(false).then(() => withBuild(true, inspect)).catch(error => { console.error(error); process.exitCode = 1; });
