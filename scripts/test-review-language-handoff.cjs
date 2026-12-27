const assert = require("node:assert/strict");
const puppeteer = require("puppeteer-core");

const origin = "http://127.0.0.1:3100";
const menu = 'button[aria-controls="main-navigation-mobile"]';
const targets = {
  en: { path: "/en/generate/", verify: "/en/verify/", explanation: /No account or payment.*results are in English/, next:"Continue to consumption", other:"Other sources do not apply to my company", submit:"Calculate my free simulation", total:/0\.42 tCO₂e/, partial:/Why is the result partial/ },
  de: { path: "/de/erstellen/", verify: "/de/pruefen/", explanation: /Kein Konto und keine Zahlung.*Ergebnisse sind auf Deutsch/, next:"Weiter zum Verbrauch", other:"Weitere Quellen betreffen mein Unternehmen nicht", submit:"Kostenlose Simulation berechnen", total:/0,42 tCO₂e/, partial:/Warum ist das Ergebnis unvollständig/ },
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
        const handoff=expected.path+"#simulation-fournisseur";
        await page.click(review + ' a[href="' + handoff + '"][hreflang="'+locale+'"][aria-describedby="diagnostic-handoff"]');
        const root="#simulation-fournisseur";
        await page.waitForSelector(root+" form",{visible:true});
        await page.waitForFunction(path=>location.pathname+location.hash===path,{},handoff);
        assert.ok(page.url().endsWith(handoff));
        assert.deepEqual(await layout(), { lang: locale, overflows: false });
        assert.equal(await page.$eval(root,el=>el.lang),locale);
        const click=async text=>{
          const found=await page.evaluate((root,text)=>{
            const button=[...document.querySelectorAll(root+" button")].find(b=>b.textContent.trim()===text);
            if(!button)return false;
            button.click();return true;
          },root,text);
          assert.ok(found,"Missing translated button "+text);
        };
        await page.select(root+" form select","2024");
        assert.match(await page.$eval("#carbon-site-help",el=>el.innerText),
          locale==="en" ? /meter readings for each site/ : /Messwerte je Standort/);
        await page.click(root+" input[aria-describedby=carbon-site-help]");
        await click(expected.next);
        await page.waitForSelector(root+" [data-source=electricity]",{visible:true});
        await page.select(root+" [data-source=electricity]","known");
        await page.select(root+" [data-source=gas]","unknown");
        await page.type(root+" [data-source-card=electricity] [data-quantity]","12000");
        await click(expected.other);
        await page.select(root+" [data-prior-state]","provided");
        await page.type(root+" [data-prior-metric=scope2]","0.4728");
        await page.click(root+" [data-prior-comparable]");
        await page.click(root+" [data-confirm-assessment]");
        await click(expected.submit);
        await page.waitForSelector(root+" [data-diagnostic-total]",{visible:true});
        assert.match(await page.$eval(root+" [data-diagnostic-total]",el=>el.innerText),expected.total);
        assert.match(await page.$eval(root+" [data-diagnostic-partial]",el=>el.innerText),expected.partial);
        assert.match(await page.$eval("[data-comparison-limit=method_change]",el=>el.innerText),
          locale==="en" ? /same method/ : /derselben Methode/);
        await page.click("[data-b3-comparisons] summary");
        assert.match(await page.$eval("[data-comparison-metric=scope2]",el=>el.innerText),
          locale==="en" ? /Comparability not established/ : /Vergleichbarkeit ungeklärt/);
        assert.deepEqual(await layout(), { lang: locale, overflows: false });
        assert.ok(await page.$(root+" [data-download-diagnostic-csv]"));
        assert.equal(await page.$(root+" [data-local-checkout]"),null);
        assert.equal(await page.$(root+" [data-hosted-trial]"),null);
        assert.deepEqual(await layout(), { lang: locale, overflows: false });
        assert.deepEqual(writes, []);
        assert.deepEqual(errors, []);
        console.log("PASS " + locale + " " + width + "px: localized three-step diagnostic, numeric result, no orders");
        await page.close();
      }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
