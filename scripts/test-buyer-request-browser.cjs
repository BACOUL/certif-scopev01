// Run after a local webpack build. Only loopback pages and synthetic inputs.
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const puppeteer = require("puppeteer-core");

const marker = "FICTIFTEST742";
const panel = "#buyer-check";
const form = "#simulation-fournisseur";
const result = '[aria-labelledby="buyer-result"]';
const verify = "Vérifier le périmètre";

async function click(page, label, root = panel) {
  const button = await page.evaluateHandle((root, label) =>
    [...document.querySelectorAll(root + " button")].find(el => el.textContent.trim() === label),
    root, label);
  assert.ok(button.asElement(), label);
  await button.asElement().click();
}

async function downloadCsv(page) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "buyer-simulation-"));
  const session = await page.createCDPSession();
  try {
    await session.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: dir, eventsEnabled: true });
    const onDownload = new Promise((resolve, reject) => {
      session.on("Browser.downloadProgress", ({ state }) => {
        if (state === "completed") resolve();
        if (state === "canceled") reject(Error("CSV download cancelled"));
      });
    });
    await page.click("[data-download-diagnostic-csv]");
    await Promise.race([onDownload, new Promise((_, reject) =>
      setTimeout(() => reject(Error("CSV timeout")), 5000).unref())]);
    const files = fs.readdirSync(dir);
    assert.equal(files.length, 1);
    assert.match(files[0], /\.csv$/i);
    return fs.readFileSync(path.join(dir, files[0]), "utf8");
  } finally {
    await session.detach();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

async function anonymousCsv(page) {
  assert.equal(await page.$eval(form + " input[placeholder='Ex. Dupont Services']", el => el.value), "");
  await page.select(form + " form select", "2025");
  const zone = form + " input[aria-describedby=carbon-site-help]";
  assert.match(await page.$eval("#carbon-site-help", el => el.innerText), /relevés par site/);
  await click(page, "Continuer vers mes consommations", form);
  assert.equal(await page.$eval(zone, el => el.validity.valueMissing), true);
  assert.equal(await page.$(form + " [data-source]"), null);
  await page.focus(zone);
  await page.keyboard.press("Space");
  assert.equal(await page.$eval(zone, el => el.checked), true);
  await click(page, "Continuer vers mes consommations", form);
  const electricity = form + " [data-source=electricity]";
  await page.waitForSelector(electricity);
  await page.select(electricity, "known");
  await page.type(form + " [data-source-card=electricity] [data-quantity]", "12000");
  await click(page, "Les autres sources ne concernent pas mon entreprise", form);
  await page.select(form + " [data-prior-state]", "provided");
  await page.type(form + " [data-prior-metric=scope2]", "0.42");
  await page.type(form + " [data-prior-metric=energy]", "12");
  await page.click(form + " [data-prior-comparable]");
  await page.click(form + " [data-confirm-assessment]");
  await click(page, "Calculer ma simulation gratuite", form);
  await page.waitForSelector("[data-diagnostic-total]");
  assert.match(await page.$eval("[data-order-scope=annual_rte_review]", el => el.innerText), /2025.*simulation.*CSV gratuit/);
  assert.match(await page.$eval("[data-diagnostic-total]", el => el.innerText), /0,240? tCO₂e/);
  assert.match(await page.$eval("[data-comparison-limit=method_change]", el => el.innerText), /méthode commune/);
  await page.click("[data-b3-comparisons] summary");
  const metric = key => page.$eval("[data-comparison-metric=" + key + "]", el => el.innerText);
  assert.match(await metric("scope2"), /2024 : 0,42.*2025 : 0,24[\s\S]*Comparabilité non établie/);
  assert.match(await metric("energy"), /Comparabilité déclarée/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
  const csv = await downloadCsv(page);
  assert.match(csv, /^resume;2025;;1\+2;;;;0\.24;12;12;/m);
  assert.match(csv, /SIMULATION_NON_CERTIFIEE/);
  assert.match(csv, /;scope2;0\.24;declare;2024;0\.42;comparabilite_non_etablie$/m);
  assert.match(csv, /;energy;12;declare;2024;12;comparable$/m);
  assert.ok(!csv.includes(marker) && !csv.includes("Berlin"));
  return csv;
}

async function exercise(page, origin, width) {
  await page.setViewport({ width, height: 850, isMobile: width < 600, hasTouch: width < 600 });
  const response = await page.goto(origin + "/fr/generate/", { waitUntil: "networkidle2" });
  assert.equal(response.status(), 200);
  assert.match(response.headers()["x-robots-tag"], /noindex/);
  const alternate = await page.$$eval("link[hreflang]", links =>
    Object.fromEntries(links.map(link => [link.hreflang, new URL(link.href).pathname])));
  assert.equal(alternate.fr, "/fr/generate/");
  assert.equal(alternate.en, "/en/generate/");
  assert.equal(alternate.de, "/de/erstellen/");
  assert.equal(await page.$("#buyer-request"), null);
  const toggle = async () => {
    await page.focus(panel + " > summary");
    await page.keyboard.press("Enter");
  };
  await toggle();
  await page.waitForSelector("#buyer-request", { visible: true });
  assert.equal(await page.$eval("#buyer-request", el => el.form === null && !!el.labels.length), true);
  await click(page, verify);
  await page.waitForSelector("#buyer-error[role=alert]");
  assert.equal(await page.evaluate(() => document.activeElement.id), "buyer-request");
  await page.keyboard.sendCharacter("x".repeat(12000) + " scope 3");
  await click(page, verify);
  assert.match(await page.$eval("#buyer-error", el => el.textContent), /12 000/);
  assert.equal(await page.$(result), null);
  await click(page, "Tout effacer");

  const insert = async text => {
    await page.focus("#buyer-request");
    await page.keyboard.sendCharacter(text);
    await click(page, verify);
    await page.waitForFunction(() => document.activeElement.id === "buyer-result");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    return page.$eval(result, el => el.innerText);
  };
  const brief = marker + " Une estimation indicative suffit. Scopes 1, 2 et 3, usine de Berlin, empreinte par unité.";
  const text = await insert(brief);
  for (const phrase of ["hors périmètre", "Scopes 1, 2 et 3", "usine de Berlin", "empreinte par unité", "Acceptez-vous"]) {
    assert.ok(text.includes(phrase), phrase);
  }
  assert.ok(!text.includes(marker));
  assert.equal(await page.$(panel + " a, " + panel + " form"), null);
  await page.focus("#buyer-request");
  await page.keyboard.press("Backspace");
  await page.waitForSelector(result, { hidden: true });
  await click(page, "Tout effacer");
  assert.match(await insert("Merci de nous retourner votre bilan carbone."), /Périmètre à préciser/);
  await click(page, "Répondre à quatre questions sans coller de texte");
  assert.equal(await page.$("#buyer-request"), null);
  const fields = await page.$$(panel + " select");
  assert.equal(fields.length, 4);
  await fields[1].select("yes");
  await click(page, verify);
  await page.waitForSelector(result);
  assert.match(await page.$eval(result, el => el.innerText), /Site hors de France continentale/);
  for (const field of fields) await field.select("no");
  assert.equal(await page.$(result), null);
  await click(page, verify);
  assert.match(await page.$eval(result, el => el.innerText), /Vérifiez les détails/);
  await click(page, "Coller plutôt une demande anonymisée");
  assert.equal(await page.$eval("#buyer-request", el => el.value), "");
  await insert(brief);
  await toggle();
  await page.waitForSelector("#buyer-request", { hidden: true });
  assert.equal(await page.$("#buyer-request"), null);
  await toggle();
  await page.waitForSelector("#buyer-request", { visible: true });
  assert.equal(await page.$eval("#buyer-request", el => el.value), "");
  // Compare identical activity data with a warning displayed and with a cleared panel.
  if (width < 600) await insert(brief);
  else await toggle();
  const csv = await anonymousCsv(page);
  assert.equal(await page.evaluate(marker =>
    JSON.stringify([localStorage, sessionStorage, document.cookie, location.href]).includes(marker), marker), false);
  // Single lab observation for the page. These are not field percentiles or a release gate.
  const metrics = await page.evaluate(() => window.lab);
  console.log(width + "px local Chromium:", metrics);
  console.log(width + "px: keyboard, scope, location, product, clarification, manual, reset and anonymous CSV OK");
  return csv;
}

async function run() {
  const chromium = (await import("@sparticuz/chromium")).default;
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || await chromium.executablePath(),
    args: chromium.args, headless: true,
  });
  const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", "0"], {
    env: { PATH: process.env.PATH, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1", VERCEL_ENV: "preview" },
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
    const page = await browser.newPage();
    page.setDefaultTimeout(7500);
    await page.evaluateOnNewDocument(() => {
      window.lab = { lcpMs: null, maxShiftWindow: 0 };
      let first = 0, last = 0, sum = 0;
      new PerformanceObserver(entries => {
        for (const entry of entries.getEntries()) window.lab.lcpMs = Math.round(entry.startTime);
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver(entries => {
        for (const entry of entries.getEntries()) {
          if (entry.hadRecentInput) continue;
          if (!sum || entry.startTime - last >= 1000 || entry.startTime - first >= 5000) {
            first = entry.startTime;
            sum = 0;
          }
          last = entry.startTime;
          sum += entry.value;
          window.lab.maxShiftWindow = Math.max(window.lab.maxShiftWindow, sum);
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    const incidents = [];
    page.on("pageerror", error => incidents.push(error.message));
    page.on("console", msg => { if (msg.text().includes(marker)) incidents.push("marker in console"); });
    await page.setRequestInterception(true);
    page.on("request", req => {
      const url = new URL(req.url());
      const forbidden = req.method() !== "GET" || url.pathname.startsWith("/api/") ||
        [req.url(), req.postData(), JSON.stringify(req.headers())].some(item => item?.includes(marker));
      if (forbidden) incidents.push("API call, write or text in request");
      if (forbidden || (url.origin !== origin && url.protocol !== "data:")) return req.abort();
      return req.continue();
    });
    const mobile = await exercise(page, origin, 390);
    const desktop = await exercise(page, origin, 1280);
    assert.equal(mobile, desktop);
    await require("./test-combustion-browser.cjs").checkFuels(page, origin, { click, downloadCsv });
    assert.deepEqual(incidents, []);
    console.log("CSV files match. No API calls, outgoing writes, marker in requests or console, or browser errors.");
  } finally {
    if (server.exitCode === null && server.signalCode === null) {
      const stopped = once(server, "exit");
      server.kill("SIGTERM");
      await stopped;
    }
    await browser.close();
  }
}

module.exports = { click, downloadCsv };
if (require.main === module) run().catch(error => { console.error(error); process.exitCode = 1; });
