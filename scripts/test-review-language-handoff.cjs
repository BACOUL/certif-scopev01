const assert = require("node:assert/strict");
const puppeteer = require("puppeteer-core");

const origin = "http://127.0.0.1:3100";
const menu = 'button[aria-controls="main-navigation-mobile"]';
const handoff = '/fr/generate/#simulation-fournisseur';
const targets = {
  en: { path: "/en/generate/", verify: "/en/verify/", explanation: /No account or payment.*CSV are in French/ },
  de: { path: "/de/erstellen/", verify: "/de/pruefen/", explanation: /Kein Konto und keine Zahlung.*CSV-Download sind auf Französisch/ },
};

(async () => {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-background-networking"],
  });
  try {
    for (const [locale, expected] of Object.entries(targets)) {
      for (const width of [390, 1280]) {
        const page = await browser.newPage();
        const errors = [], writes = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.setRequestInterception(true);
        page.on("request", async request => {
          const url = new URL(request.url());
          if (url.origin === origin && (!["GET", "HEAD"].includes(request.method()) || url.pathname.startsWith("/api/"))) {
            writes.push(request.method() + " " + url.pathname);
          }
          if (["data:", "blob:"].includes(url.protocol) || (url.origin === origin &&
                 ["GET", "HEAD"].includes(request.method()) && !url.pathname.startsWith("/api/"))) {
            await request.continue();
          } else await request.abort();
        });
        await page.setViewport({ width, height: 900 });
        const layout = () => page.evaluate(() => ({
          lang: document.documentElement.lang,
          overflows: document.documentElement.scrollWidth > innerWidth + 1,
        }));
        assert.equal((await page.goto(origin + "/" + locale + "/", { waitUntil: "networkidle2" })).status(), 200);
        assert.deepEqual(await layout(), { lang: locale, overflows: false });
        const launch = 'a[href="' + expected.path + '"]';
        if (width === 390) {
          await page.click(menu);
          await page.waitForSelector(menu + '[aria-expanded="true"]');
          await page.click("#main-navigation-mobile " + launch);
          await page.waitForFunction(path => location.pathname === path, {}, expected.path);
        }
        await page.waitForSelector('[data-v2-international-review="' + locale + '"]');
        assert.deepEqual(await layout(), { lang: locale, overflows: false });
        const review = '[data-v2-international-review="' + locale + '"]';
        assert.match(await page.$eval("#diagnostic-handoff", el => el.innerText), expected.explanation);
        await page.waitForSelector(review + ' a[href="' + expected.verify + '"]');
        await page.waitForSelector(review + ' a[href="/fr/fiche-carbone-fournisseur/specimen/"][hreflang="fr"]');
        assert.equal(await page.$(review + " form"), null, "must not expose legacy checkout in review");
        await page.click(review + ' a[href="' + handoff + '"][hreflang="fr"][aria-describedby="diagnostic-handoff"]');
        await page.waitForSelector("#simulation-fournisseur form");
        assert.ok(page.url().endsWith(handoff));
        assert.deepEqual(await layout(), { lang: "fr", overflows: false });
        assert.deepEqual(writes, []);
        assert.deepEqual(errors, []);
        console.log("PASS " + locale + " " + width + "px: home → free FR diagnostic; no orders");
        await page.close();
      }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
