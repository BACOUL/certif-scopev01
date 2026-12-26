// Component smoke test after a webpack build. No server, customer data, or provider connection.
// Use the installed React runtime, real TSX and compiled site CSS, with local links and fake fetch.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const ts = require("typescript");
const puppeteer = require("puppeteer-core");

function bundle() {
  const sources = {
    react: "node_modules/react/cjs/react.production.js",
    "react/jsx-runtime": "node_modules/react/cjs/react-jsx-runtime.production.js",
    scheduler: "node_modules/scheduler/cjs/scheduler.production.js",
    "react-dom": "node_modules/react-dom/cjs/react-dom.production.js",
    "react-dom/client": "node_modules/react-dom/cjs/react-dom-client.production.js",
    "@/lib/eu-locales-core": "src/lib/eu-locales-core.ts",
    "@/lib/site-locales": "src/lib/site-locales.ts",
    "@/lib/international-copy": "src/lib/international-copy.ts",
    "@/components/CheckoutReturn": "src/components/CheckoutReturn.tsx",
    fr: "src/app/success/SuccessClient.tsx",
    international: "src/components/international/Success.tsx",
  };
  let js = 'const modules = {"next/link":"a"}; const require = name => modules[name];\n';
  for (const [name, path] of Object.entries(sources)) {
    let source = fs.readFileSync(path, "utf8");
    if (path.startsWith("src/")) {
      source = ts.transpileModule(source, { fileName: path, compilerOptions: {
        module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2022, esModuleInterop: true,
      }}).outputText;
    }
    js += `{const module={exports:{}},exports=module.exports;\n${source}\nmodules["${name}"]=module.exports;}\n`;
  }
  return js;
}

async function run() {
  const chromium = (await import("@sparticuz/chromium")).default;
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || await chromium.executablePath(),
    args: chromium.args, headless: true,
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.setOfflineMode(true);
    await page.setContent('<main id="root"></main>');
    const styles = fs.globSync(".next/static/css/*.css");
    assert.ok(styles.length, "Run the webpack build first");
    for (const css of styles) {
      // Ignore remote fonts. The component test must also work fully offline.
      const content = fs.readFileSync(css, "utf8").replace(/@import url\("https:\/\/fonts\.googleapis\.com\/[^"]+"\);/g, "");
      await page.addStyleTag({ content });
    }
    await page.addScriptTag({ content: bundle() });
    assert.deepEqual(errors, []);
    await page.evaluate(() => {
      const root = require("react-dom/client").createRoot(document.querySelector("#root"));
      window.calls = [];
      window.fetch = async (path, options) => {
        calls.push([path, options?.method || "GET", options?.cache]);
        return Response.json(window.reply, { status: window.reply.error ? 403 : 200 });
      };
      window.show = (locale, sessionId, reply) => {
        window.reply = reply;
        const component = require(locale === "fr" ? "fr" : "international").default;
        root.render(require("react").createElement(component, { locale, sessionId, key: locale + sessionId }));
      };
    });
    const text = () => document.body.innerText;
    const wait = word => page.waitForFunction(
      value => document.body.innerText.includes(value), { timeout: 3000 }, word,
    );
    const copy = {
      fr: ["Session introuvable", "autre crédit", "a échoué", "en attente", "Vérifier à nouveau", "Télécharger mon", "clés d’accès"],
      en: ["Session not found", "another credit", "attempt failed", "is pending", "Check again", "Download my", "Keys are emailed"],
      de: ["nicht gefunden", "weiteres Guthaben", "fehlgeschlagen", "steht noch aus", "Erneut prüfen", "Mein PDF", "Schlüssel werden"],
    };
    for (const width of [390, 1280]) {
      await page.setViewport({ width, height: 844 });
      for (const [locale, [missing, credit, failed, pending, retry, download, pack]] of Object.entries(copy)) {
        const show = (id, reply) => page.evaluate((...args) => window.show(...args), locale, id, reply);
        await page.evaluate(() => { calls.length = 0; });
        await show(null);
        await wait(missing);
        await show("key_fixture");
        await wait(credit);
        assert.equal(await page.evaluate(() => calls.length), 0);
        await show("cs_declined", { error: "PAYMENT_NOT_COMPLETED", state: "failed" });
        await wait(failed);
        assert.ok(!(await page.evaluate(text)).includes(download));
        await show("cs_pending", { error: "PAYMENT_NOT_COMPLETED", state: "pending" });
        await wait(pending);
        await wait(retry);
        assert.ok(!(await page.evaluate(text)).includes(download));
        await page.evaluate(() => { window.reply = { type: "attestation", paid: true }; });
        await page.keyboard.press("Tab");
        assert.equal(await page.evaluate(() => document.activeElement.innerText), retry);
        await page.keyboard.press("Enter");
        await wait(download);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await show("cs_pack", { type: "pack", paid: true });
        await wait(pack);
        assert.ok(!(await page.evaluate(text)).includes(download));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        assert.deepEqual(await page.evaluate(() => calls), ["declined", "pending", "pending", "pack"].map(
          id => ["/api/stripe/session-type?session_id=cs_" + id, "GET", "no-store"],
        ));
        assert.deepEqual(errors, []);
        console.log("PASS", locale, width, "missing, credit, declined, pending, keyboard retry, unit, pack");
      }
    }
  } finally { await browser.close(); }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
