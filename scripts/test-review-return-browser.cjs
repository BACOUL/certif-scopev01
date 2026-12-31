// Called by test-review-recovery.cjs after closing the original questionnaire
// and restarting PGlite. Next serves the UI locally. Trusted preview origin
// and provider transports are injected in memory. Never follow a Stripe URL.
const assert = require("node:assert/strict");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const diagnostic = { fr: "/fr/generate/", en: "/en/generate/", de: "/de/erstellen/" };
const back = { fr: "/fr/retour-commande-test/", en: "/en/test-order-return/", de: "/de/testbestellung/" };
const field = "#cs-download-code";
const action = kind => '[data-action="' + kind + '"]';

module.exports = async function reopen({ browser, local, load, origin, item, env, unknownCode }) {
  const page = await browser.newPage();
  const cdp = await page.createCDPSession();
  const width = item.item.width;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cs-reopen-"));
  const writes = [], errors = [];
  let navigation = 0;
  try {
    await page.setViewport({ width, height: 900, isMobile: width < 600, hasTouch: width < 600 });
    page.on("pageerror", e => errors.push(e.message));
    await page.setRequestInterception(true);
    page.on("request", async req => {
      try {
        const url = new URL(req.url());
        if (["blob:", "data:"].includes(url.protocol)) return await req.continue();
        if (url.origin !== local) {
          if (req.isNavigationRequest()) {
            assert.ok(req.url() === item.bill.hosted_invoice_url);
            assert.equal(req.method(), "GET");
            assert.equal(req.headers().referer, undefined);
            navigation++;
            return await req.respond({ status: 204 });
          }
          return await req.abort();
        }
        assert.ok(!req.url().includes(item.code));
        if (req.method() === "GET" && !url.pathname.startsWith("/api/")) return await req.continue();
        assert.equal(req.method(), "POST");
        assert.equal(req.headers().origin, local);
        const kind = /^\/fr\/commande-test\/(document|etat|facture|relance)\/$/.exec(url.pathname)?.[1];
        assert.ok(kind && !url.search);
        const body = req.postData();
        assert.ok(body === "code=" + item.code || body === "code=" + unknownCode);
        assert.equal(req.headers().accept, "application/json");
        writes.push(kind);
        const response = await load("app/fr/commande-test/" + kind + "/route").POST(new Request(origin + url.pathname, {
          method: "POST", headers: { origin, accept: req.headers().accept, "content-type": req.headers()["content-type"],
            "content-length": String(Buffer.byteLength(body)) }, body,
        }));
        assert.match(response.headers.get("cache-control"), /no-store/);
        assert.equal(response.headers.has("location"), false);
        await req.respond({ status: response.status, headers: Object.fromEntries(response.headers),
          body: Buffer.from(await response.arrayBuffer()) });
      } catch (e) {
        errors.push(e.message);
        await req.abort().catch(() => {});
      }
    });
    const check = async lang => {
      await page.waitForSelector('[data-private-return="' + lang + '"] form[data-hydrated=true]', { timeout: 60000 });
      await page.waitForFunction(l => document.documentElement.lang === l, {}, lang);
      assert.equal(page.url(), local + back[lang]);
      assert.equal(await page.$eval(field, el => el.value.length), 0);
      assert.ok(await page.$('[data-state=idle][role=status][aria-live=polite]'));
      assert.ok(await page.$('[data-private-return] a[href="' + diagnostic[lang] + '#simulation-fournisseur"]'));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    };
    const enter = async code => {
      await page.focus(field);
      await page.keyboard.sendCharacter(code);
    };
    const click = async (kind, state) => {
      await page.click(action(kind));
      await page.waitForSelector('[data-state="' + state + '"]', { timeout: 10000 }).catch(async err => {
        throw Error(kind + " expected " + state + ", got " +
          await page.$eval("[data-state]", el => el.dataset.state) + " " + errors.join(", ") + " " + err.message);
      });
      assert.deepEqual(errors, []);
    };
    // A user returning via the diagnostic needs neither a CSV nor the original tab.
    const lang = width < 600 ? "de" : "en";
    const get = await page.goto(local + diagnostic[lang], { waitUntil: "networkidle2", timeout: 60000 });
    assert.equal(get.status(), 200);
    await page.click('[data-resume-trial="' + lang + '"]');
    await check(lang);
    await enter(item.code);
    await page.select("select[aria-label]","fr");
    await check("fr");
    await enter(unknownCode);
    await click("etat", "invalid");
    assert.equal(await page.$eval(field, el => el.value.length), 0);
    const until = env.CS_REVIEW_ORDER_TRIAL_UNTIL;
    try {
      env.CS_REVIEW_ORDER_TRIAL_UNTIL = new Date(Date.now() - 60000).toISOString();
      await enter(item.code);
      await click("etat", "invalid");
      assert.equal(await page.$eval(field, el => el.value.length), 0);
    } finally { env.CS_REVIEW_ORDER_TRIAL_UNTIL = until; }
    await page.select("select[aria-label]",lang === "de" ? "en" : "de");
    await check(lang === "de" ? "en" : "de");
    await enter(item.code);
    await click("etat", "ready");
    const id = item.session.invoice;
    try {
      item.session.invoice = null;
      await click("facture", "invoicePending");
      assert.equal(navigation, 0);
    } finally { item.session.invoice = id; }
    await cdp.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: dir, eventsEnabled: true });
    const saved = Promise.withResolvers();
    cdp.on("Browser.downloadProgress", ({ state }) => { if (state === "completed") saved.resolve(); });
    await click("document", "downloaded");
    await Promise.race([saved.promise, new Promise((_, reject) => setTimeout(() => reject(Error("PDF timeout")), 10000).unref())]);
    const file = "CS-TEST-" + item.id.slice(0, 24).toUpperCase() + ".pdf";
    assert.deepEqual(fs.readdirSync(dir), [file]);
    assert.ok(fs.readFileSync(path.join(dir, file)).equals(item.pdf));
    await click("relance", "mailAccepted");
    await click("clear", "idle");
    assert.ok(await page.$eval(field, el => el === document.activeElement && !el.value));
    await enter(item.code);
    assert.ok(await page.evaluate(code => ![localStorage, sessionStorage].some(s => JSON.stringify(s).includes(code)), item.code));
    const bill = page.waitForRequest(req => req.url() === item.bill.hosted_invoice_url, { timeout: 10000 });
    await page.click(action("facture"));
    await bill;
    assert.equal(navigation, 1);
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, ["etat","etat","etat","facture","document","relance","facture"]);
    console.log("PASS reopen", width, "px FR EN DE, no overflow, invalid/expired refused, status, delayed invoice, same PDF, mail replay, invoice GET intercepted");
  } finally {
    await page.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
};
