// Offline only. Install @electric-sql/pglite@0.3.14 in an external test prefix,
// set NODE_PATH to that prefix's node_modules. Same Poppler/QR tools as test-candidate-dossiers.
// node scripts/test-review-pdf-binding.cjs [new private output directory]
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { PGlite } = require("@electric-sql/pglite");
const { load, fixture, verifySummary, readQr } = require("./test-candidate-dossiers.cjs");
const { prepareFictionalReviewOrder, loadPaidFictionalReviewOrder } = load("review-order-snapshot");
const { issuePaidReviewReport } = load("review-fulfillment-v2");
const { deliverReviewReport, postgresReviewDeliveryStore } = load("review-delivery-v2");
const { renderReportQr } = load("report-qr");
const { REVIEW_LOGO_BASE64 } = load("review-diagnostic-logo");
const { createPostgresReportRegistry } = load("report-registry-postgres");
const { lookupReport, matchesReportPdf } = load("report-verification-v2");
const { simulationCsv } = load("b3-preview-reporting");
const { calculate } = load("carbon/calculate");
const origin = "http://127.0.0.1:35874";

async function run(out) {
  const db = new PGlite();
  let browser, renders = 0;
  try {
    for (const migration of ["registry", "checkout", "delivery"])
      await db.exec(fs.readFileSync("db/review/v2-" + migration + ".sql", "utf8"));
    const query = async (sql, params = []) => (await db.query(sql, params)).rows.map(row =>
      row.pdf instanceof Uint8Array ? { ...row, pdf: Buffer.from(row.pdf) } : row);
    const registry = createPostgresReportRegistry(query);
    const chromium = (await import("@sparticuz/chromium")).default;
    browser = await require("puppeteer-core").launch({
      executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || await chromium.executablePath(),
      args: chromium.args.filter(flag => flag !== "--disable-web-security"), headless: true,
    });
    const render = async html => {
      renders++;
      const page = await browser.newPage();
      try {
        await page.setOfflineMode(true);
        await page.setContent(html);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].map(img => img.decode()));
        });
        return await page.pdf({ preferCSSPageSize: true, printBackground: true });
      } finally { await page.close(); }
    };
    const issue = (id, transport = query) =>
      issuePaidReviewReport(transport, render, renderReportQr, id, REVIEW_LOGO_BASE64, "2026-12-29", origin);
    const rows = [];
    for (const [name, electricity, gas, expected] of [
      ["Atelier Tamaris", 12000, 0, "0,240"], ["Bureau Nacre", 9000, 10000, "1,990"],
    ]) {
      const input = fixture(2025, name, electricity, gas);
      if (gas) Object.assign(input.activities[1], { kind: "gas_pcs", unit: "kWh PCS" });
      input.previous = { state: "provided", values: { energy: 12, scope2: 0.42 },
        comparable: { energy: true, scope2: true } };
      const csv = simulationCsv(calculate(structuredClone(input)));
      const { id, snapshotSha256 } = await prepareFictionalReviewOrder(query, JSON.stringify(input));
      await assert.rejects(issue(id), /PAYMENT_REQUIRED/);
      const sid = "cs_test_" + id;
      await query("SELECT cs_v2.bind_test_checkout($1,$2)", [id, sid]);
      if (rows.length) await assert.rejects(
        query("SELECT cs_v2.record_test_payment($1,$2,$3)", [id, sid, rows[0].digest]), /ORDER_BINDING_INVALID/);
      // Emulate an accepted payment only in this process. No Stripe event or provider.
      await query("SELECT cs_v2.record_test_payment($1,$2,$3)", [id, sid, snapshotSha256]);
      const paid = await loadPaidFictionalReviewOrder(query, id);
      assert.equal(paid.snapshotSha256, snapshotSha256);
      assert.equal(paid.record.eligibility.canPurchase, false);
      assert.equal(simulationCsv(paid.record.calculation), csv);
      const report = await issue(id);
      const retry = await issue(id);
      assert.deepEqual(retry, report);
      const base = path.join(out, gas ? "Nacre" : "Tamaris");
      fs.writeFileSync(base + ".csv", csv);
      fs.writeFileSync(base + ".pdf", report.pdf);
      const pages = execFileSync("pdftotext", ["-layout", base + ".pdf", "-"], { encoding: "utf8" })
        .split("\f").filter(t => t.trim());
      assert.equal(pages.length, 4);
      assert.ok(pages.every(t => t.includes("NON VALABLE")));
      assert.ok(pages[0].includes(name) && pages[0].includes(report.reference));
      assert.equal(verifySummary(csv, pages[0]), expected);
      const url = readQr(base + ".pdf");
      assert.equal(url, origin + "/fr/verify/bilan/?id=" + report.token);
      assert.equal(readQr(base + ".pdf", 150), url);
      const token = new URL(url).searchParams.get("id");
      const result = await lookupReport(registry, token);
      assert.equal(result.state, "found");
      assert.deepEqual(Object.keys(result.record).sort(), [
        "company", "issuedDate", "pdfSha256", "periodEnd", "periodStart", "reference", "siren", "status",
      ]);
      assert.equal(result.record.reference, report.reference);
      assert.equal(result.record.company, name);
      assert.equal(result.record.status, "valid");
      assert.ok(matchesReportPdf(report.pdf, result.record.pdfSha256));
      rows.push({ id, token, report, csv, front: pages[0], digest: snapshotSha256 });
      console.log("PASS", name, expected, "snapshot, CSV, PDF x4, QR 150/300 dpi, lookup, identical retry");
    }
    const [a, b] = rows;
    assert.notEqual(a.token, b.token);
    assert.notEqual(a.report.reference, b.report.reference);
    assert.equal(renders, 2);
    assert.equal((await query("SELECT * FROM cs_v2.delivery WHERE state='pending'")).length, 2);
    assert.equal((await query("SELECT * FROM cs_v2.orders WHERE amount_cents=8900 AND currency='eur'")).length, 2);
    assert.equal((await lookupReport(registry, "0".repeat(48))).state, "unknown");
    assert.equal((await lookupReport(registry, "REVIEW-LOCAL")).state, "unknown");
    for (const [x, y] of [[a, b], [b, a]]) {
      assert.throws(() => verifySummary(x.csv, y.front), assert.AssertionError);
      assert.equal(matchesReportPdf(x.report.pdf, y.report.pdfSha256), false);
      // Simulate a storage adapter returning the other complete and internally
      // consistent row during a retry. The PDF hash alone cannot detect this.
      const crossed = (sql, params) => query(sql, sql.includes("FROM cs_v2.reports") ? [y.id] : params);
      await assert.rejects(issue(x.id, crossed), /PERSISTED_REPORT_INVALID/);
      for (const other of [y.report, { ...y.report, reference: x.report.reference },
        { ...x.report, reference: y.report.reference }]) {
        const wrong = { claim: async () => other, finish: async () => assert.fail("unexpected ack") };
        await assert.rejects(deliverReviewReport(wrong, async () => assert.fail("wrong PDF sent"),
          x.id, x.report), /DELIVERY_INTEGRITY_FAILURE/);
      }
    }
    for (const status of ["replaced", "revoked"]) {
      await query("SELECT cs_v2.change_test_status($1,$2)", [a.id, status]);
      assert.equal((await lookupReport(registry, a.token)).record.status, status);
      assert.equal((await lookupReport(registry, b.token)).record.status, "valid");
      assert.equal((await query("SELECT * FROM cs_v2.claim_test_delivery($1,$2)", [a.id, "1".repeat(48)])).length, 0);
    }
    await assert.rejects(query("SELECT cs_v2.change_test_status($1,$2)", [a.id, "replaced"]), /INVALID_TRANSITION/);
    const store = postgresReviewDeliveryStore(query);
    let sends = 0;
    async function sink({ pdf, reference }) {
      sends++;
      assert.equal(reference, b.report.reference);
      assert.deepEqual(pdf, b.report.pdf);
      return "local-fixture-ack";
    }
    assert.equal((await deliverReviewReport(store, sink, a.id, a.report)).state, "not_claimed");
    assert.equal((await deliverReviewReport(store, sink, b.id, b.report)).state, "sent");
    assert.equal((await deliverReviewReport(store, sink, b.id, b.report)).state, "not_claimed");
    assert.equal(sends, 1);
    console.log("PASS six crossed delivery claims blocked, one local receipt, repeat suppressed");
    assert.equal(renders, 2);
    console.log("PASS crossed snapshots, files and retries rejected; replaced/revoked isolated, delivery denied");
  } finally { if (browser) await browser.close(); await db.close(); }
}
const keep = process.argv[2];
const dir = keep || fs.mkdtempSync(path.join(require("node:os").tmpdir(), "cs-binding-"));
if (keep) fs.mkdirSync(dir);
run(dir).catch(e => { console.error(e.stack); process.exitCode = 1; })
  .finally(() => { if (!keep) fs.rmSync(dir, { recursive: true, force: true }); });
