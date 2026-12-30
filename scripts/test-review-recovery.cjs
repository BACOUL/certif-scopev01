// Local only. Node 24, clean app checkout, Poppler and zbarimg (or Pillow + zxing-cpp).
// Set NODE_PATH to an external prefix containing @electric-sql/pglite@0.3.14.
// node scripts/test-review-recovery.cjs [new private directory]
// Real form, SQL RPC, signature checks, PDF, QR, return handlers. No provider traffic.
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { PGlite } = require("@electric-sql/pglite");
const { readQr, verifySummary } = require("./test-candidate-dossiers.cjs");
const { run, checkReport } = require("./test-diagnostic-handoff.cjs");
const random = () => crypto.randomBytes(32).toString("hex");
const digest = data => crypto.createHash("sha256").update(data).digest("hex");

// Exercise a separate pack-5 ledger in the same backup. No historical key or real customer.
async function prepareCreditCheck(load, sql, cases) {
  const { prepareTestPack, recordTestPackPayment, redeemFictionalPackCredit } = load("lib/review-packs-v2");
  const { prepareFictionalReviewOrder } = load("lib/review-order-snapshot");
  const { id } = await prepareTestPack(sql, "pack5"), sid = "cs_test_" + id;
  await sql("SELECT cs_v2.bind_test_pack($1,$2)", [id, sid]);
  const secret = random(), signing = "whsec_" + random(), hooks = require("stripe").webhooks;
  const payload = JSON.stringify({ type: "checkout.session.completed", livemode: false, data: { object: {
    id: sid, object: "checkout.session", client_reference_id: id, livemode: false, status: "complete", mode: "payment",
    payment_status: "paid", amount_total: 34900, currency: "eur", metadata: { product: "certif-scope-v2", orderId: id, sku: "pack5" },
  } } });
  const activate = () => {
    const event = hooks.constructEvent(payload, hooks.generateTestHeaderString({ payload, secret: signing }), signing);
    return recordTestPackPayment(sql, event.type, event.data.object, secret);
  };
  const activation = await activate();
  assert.equal(activation.changed, true);
  assert.equal(activation.keys.length, 5);
  const orders = [];
  for (const { assessment } of cases)
    orders.push(await prepareFictionalReviewOrder(sql, JSON.stringify({ ...assessment, identifier: "TEST-ONLY" })));
  const redeem = (key, order) => redeemFictionalPackCredit(sql, activation.keys[key], order.id, order.snapshotSha256);
  assert.equal((await redeem(0, orders[0])).changed, true);
  return async () => {
    const repeated = await activate();
    assert.equal(repeated.changed, false);
    assert.deepEqual(repeated.keys, activation.keys);
    assert.equal((await redeem(0, orders[0])).changed, false);
    await assert.rejects(redeem(0, orders[1]), /CREDIT_USED/);
    await assert.rejects(redeem(1, orders[0]), /ORDER_ALREADY_FUNDED/);
    const [remaining] = await sql("SELECT count(*)::int AS n FROM cs_v2.pack_keys WHERE pack_id=$1 AND redeemed_order IS NULL", [id]);
    assert.equal(remaining.n, 4);
    assert.deepEqual(await sql("SELECT id,amount_cents FROM cs_v2.orders WHERE pack_key_digest IS NOT NULL"),
      [{ id: orders[0].id, amount_cents: 0 }]);
    console.log("PASS restored synthetic pack of 5, one credit consumed once, 4 remaining, no second funding");
  };
}

async function exercise(cases, out) {
  let db = new PGlite(), browser, renders = 0, sessionReads = 0, current;
  const attempts = [], messages = new Map(), sessions = new Map();
  const waiting = Promise.withResolvers(), release = Promise.withResolvers();
  const { env, origin, load, cache, post } = require("./review-route-test-utils.cjs")(transport);
  Object.assign(env, {
    CS_REVIEW_REGISTRY_URL: "https://ruuyieypopvyxmmylsyy.supabase.co",
    CS_REVIEW_REGISTRY_PUBLISHABLE_KEY: "sb_publishable_fake-for-unit-tests",
    CS_REVIEW_REGISTRY_ORDER_TOKEN: random(), STRIPE_REVIEW_WEBHOOK_SECRET: "whsec_" + random(),
    CS_REVIEW_DELIVERY_MODE: "resend", CS_REVIEW_RESEND_API_KEY: "re_fixture", STRIPE_PRICE_ID: "price_fixture",
  });
  const sql = async (s, args = []) => (await db.query(s, args)).rows;
  const setHeaders = () => sql("SELECT set_config('request.headers',$1,false)",
    [JSON.stringify({ "x-cs-registry-orders": env.CS_REVIEW_REGISTRY_ORDER_TOKEN })]);
  async function transport(url, options) {
    if (url === env.CS_REVIEW_REGISTRY_URL + "/rest/v1/rpc/cs_review_orders") {
      assert.equal(options.headers["x-cs-registry-orders"], env.CS_REVIEW_REGISTRY_ORDER_TOKEN);
      const { operation, parameters } = JSON.parse(options.body);
      try {
        const [row] = await sql("SELECT public.cs_review_orders($1,$2) AS result", [operation, parameters]);
        return Response.json(row.result);
      } catch (error) {
        if (error.message !== "SNAPSHOT_CONFLICT") throw error;
        return Response.json({ message: error.message }, { status: 409 });
      }
    }
    assert.equal(url, "https://api.resend.com/emails");
    const key = options.headers["Idempotency-Key"];
    assert.equal(key, "review:cs-v2-delivery:" + current.id);
    const message = JSON.parse(options.body);
    assert.deepEqual(message.to, ["delivered@resend.dev"]);
    attempts.push({ key, hash: digest(options.body) });
    if (messages.has(key)) assert.equal(options.body, messages.get(key));
    else {
      messages.set(key, options.body);
      if (current === cases[0]) {
        waiting.resolve();
        await release.promise;
      } else {
        // Lost response after acceptance. Only the fake transport deduplicates here.
        return new Response(null, { status: 503 });
      }
    }
    return Response.json({ id: "local-" + current.id });
  }
  async function render(html) {
    renders++;
    const page = await browser.newPage();
    try {
      await page.setOfflineMode(true);
      await page.setContent(html);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map(image => image.decode()));
      });
      return await page.pdf({ preferCSSPageSize: true, printBackground: true });
    } finally { await page.close(); }
  }
  const sdk = {
    prices: { retrieve: async id => ({ id, active: true, livemode: false, currency: "eur", unit_amount: 8900, type: "one_time" }) },
    checkout: { sessions: {
      retrieve: async sid => {
        sessionReads++;
        assert.equal(sid, current.session.id);
        return sessions.get(sid);
      },
      create: async (params, options) => {
        const id = params.client_reference_id, sid = "cs_test_" + id;
        assert.equal(options.idempotencyKey, "cs-v2-test-checkout:" + id);
        assert.equal(params.line_items[0].price, env.STRIPE_PRICE_ID);
        assert.equal(params.line_items[0].quantity, 1);
        assert.equal(params.invoice_creation.enabled, true);
        assert.equal(JSON.stringify(params).includes(current.item.company), false);
        assert.ok(!sessions.has(sid));
        current.id = id;
        current.invoiceMetadata = params.invoice_creation.invoice_data.metadata;
        current.session = { id: sid, url: "https://checkout.stripe.com/c/pay/" + sid, object: "checkout.session",
          mode: params.mode, metadata: params.metadata, customer: "cus_" + id, client_reference_id: id,
          currency: "eur", amount_total: 8900, livemode: false, status: "open", payment_status: "unpaid", invoice: null };
        sessions.set(sid, current.session);
        return current.session;
      },
    } },
    invoices: { retrieve: async id => {
      assert.equal(id, current.session.invoice);
      if (!current.bill) throw Error("offline invoice failure");
      return current.bill;
    } },
  };
  const adapters = load("lib/review-checkout-adapters");
  const gateway = adapters.stripeReviewGateway(sdk);
  const reader = adapters.sandboxInvoiceReader("sk_test_fixture", () => sdk);
  adapters.createSandboxStripeGateway = () => gateway;
  adapters.sandboxInvoiceReader = () => reader;
  cache.set("lib/review-pdfshift", { renderReviewPdfWithPdfShift: render });
  const query = load("lib/review-hosted-orders").createHostedReviewOrderQuery();
  const { startFictionalReviewCheckout } = load("lib/review-start-checkout");
  const { createReviewTrialHandler } = load("lib/review-order-trial");
  // The actual hosted start still uses its fixed fixture. Here only the test
  // server supplies fictional identity, preserving all anonymous form values.
  const start = createReviewTrialHandler(input => startFictionalReviewCheckout(query, gateway, {
    ...input, rawAssessment: JSON.stringify({ ...current.assessment, company: current.item.company, identifier: "TEST-ONLY" }),
  }));
  function begin() {
    const body = "code=" + env.CS_REVIEW_ORDER_TRIAL_CODE;
    return start(new Request(origin + "/fr/commande-test/demarrer/", {
      method: "POST", headers: { origin, "content-type": "application/x-www-form-urlencoded", "content-length": String(body.length) }, body,
    }));
  }
  async function confirm(valid = true) {
    const eventId = ["evt", current.id, current.session.payment_status, current.session.amount_total].join("_");
    const body = JSON.stringify({ id: eventId, type: "checkout.session.completed",
      livemode: false, data: { object: { ...current.session, invoice: null } } });
    const signature = require("stripe").webhooks.generateTestHeaderString({
      payload: body, secret: valid ? env.STRIPE_REVIEW_WEBHOOK_SECRET : random(),
    });
    const response = await load("app/fr/commande-test/confirmation/route").POST(
      new Request(origin + "/fr/commande-test/confirmation/", {
        method: "POST", headers: { "content-type": "application/json", "stripe-signature": signature }, body,
      }));
    return response.status;
  }
  async function download() {
    const response = await post("document");
    assert.equal(response.status, 200, "private retrieval during delivery");
    assert.match(response.headers.get("cache-control"), /no-store/);
    assert.equal(response.headers.get("content-type"), "application/pdf");
    return Buffer.from(await response.arrayBuffer());
  }
  const delivery = async () => (await sql("SELECT state,attempts FROM cs_v2.delivery WHERE order_id=$1", [current.id]))[0];
  const counts = async () => {
    const rows = [];
    for (const table of ["checkout_snapshot", "pending_checkout", "orders", "reports", "delivery"])
      rows.push((await sql("SELECT count(*)::int AS n FROM cs_v2." + table))[0].n);
    return rows;
  };
  try {
    await db.exec("CREATE ROLE anon; CREATE ROLE authenticated;");
    for (const name of ["registry", "checkout", "delivery", "hosted-orders"])
      await db.exec(fs.readFileSync("db/review/v2-" + name + ".sql", "utf8"));
    await sql("INSERT INTO cs_v2.hosted_order_access(token_sha256) VALUES ($1)", [digest(env.CS_REVIEW_REGISTRY_ORDER_TOKEN)]);
    await setHeaders();
    const chromium = (await import("@sparticuz/chromium")).default;
    browser = await require("puppeteer-core").launch({ headless: true,
      executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || await chromium.executablePath(),
      args: chromium.args.filter(flag => flag !== "--disable-web-security") });
    for (const [i, dossier] of cases.entries()) {
      current = dossier;
      env.CS_REVIEW_ORDER_TRIAL_CODE = current.code = random();
      assert.equal((await begin()).status, 303);
      assert.equal((await begin()).headers.get("location"), current.session.url);
      const changed = structuredClone(current.assessment);
      changed.activities[0].quantity++;
      await assert.rejects(startFictionalReviewCheckout(query, gateway, {
        rawAssessment: JSON.stringify({ ...changed, company: current.item.company, identifier: "TEST-ONLY" }),
        trustedOrderId: current.id, priceId: env.STRIPE_PRICE_ID, reviewOrigin: origin,
      }), /SNAPSHOT_CONFLICT/);
      assert.equal(sessions.size, i + 1);
      assert.equal(await confirm(), 204);
      assert.equal((await post("document")).status, 409);
      Object.assign(current.session, { status: "complete", payment_status: "paid" });
      assert.equal(await confirm(false), 400);
      current.session.amount_total = 8899;
      assert.equal(await confirm(), 400);
      assert.equal((await post("document")).status, 409);
      current.session.amount_total = 8900;
      assert.deepEqual(await counts(), [i + 1, i + 1, i, i, i]);
      if (i === 0) {
        // Signed event with no browser return. Hold the delivery acknowledgment open.
        const first = confirm();
        try {
          await Promise.race([waiting.promise, first.then(s => { throw Error("Early confirmation " + s); })]);
          assert.deepEqual(await delivery(), { state: "pending", attempts: 1 });
          assert.equal(await confirm(), 503);
          const before = sessionReads;
          const [a, b] = await Promise.all([download(), download()]);
          assert.equal(sessionReads, before);
          assert.ok(a.equals(b));
          current.pdf = a;
        } finally { release.resolve(); assert.equal(await first, 204); }
      } else {
        // Return before notification. A mail outage must not swallow a committed PDF.
        current.pdf = await download();
        assert.deepEqual(await delivery(), { state: "pending", attempts: 1 });
        assert.equal(await confirm(), 503);
        assert.equal((await post("document", cases[0].code)).status, 403);
        // A pending delivery is never permission to serve a revoked report.
        await db.exec("BEGIN");
        try {
          await sql("SELECT cs_v2.change_test_status($1,'revoked')", [current.id]);
          assert.equal((await post("document")).status, 503);
        } finally { await db.exec("ROLLBACK"); }
        assert.ok((await download()).equals(current.pdf));
        await sql("UPDATE cs_v2.delivery SET claimed_until=clock_timestamp()-interval '1 second' WHERE order_id=$1", [current.id]);
        assert.equal(await confirm(), 204);
      }
      assert.equal(await confirm(), 204);
      assert.deepEqual(await delivery(), { state: "sent", attempts: i + 1 });
      assert.equal((await post("facture")).status, 409);
      current.session.invoice = "in_" + current.id;
      assert.equal((await post("facture")).status, 503);
      assert.ok((await download()).equals(current.pdf));
      current.bill = { id: current.session.invoice, metadata: current.invoiceMetadata, customer: current.session.customer,
        livemode: false, status: "paid", currency: "eur", total: 8900, amount_paid: 8900, amount_remaining: 0,
        hosted_invoice_url: "https://invoice.stripe.com/i/acct_mock/test_" + current.id };
      const invoice = await post("facture");
      assert.equal(invoice.status, 303);
      assert.equal(invoice.headers.get("location"), current.bill.hosted_invoice_url);
      const paid = await load("lib/review-order-snapshot").loadPaidFictionalReviewOrder(query, current.id);
      assert.equal(paid.record.eligibility.canPurchase, false);
      assert.equal(load("lib/b3-preview-reporting").simulationCsv(paid.record.calculation), current.csv);
      const file = path.join(out, "issued-" + current.item.width + ".pdf");
      fs.writeFileSync(file, current.pdf);
      const pages = execFileSync("pdftotext", ["-layout", file, "-"], { encoding: "utf8" }).split("\f").filter(s => s.trim());
      checkReport(pages, current.csv, current.old, current.item);
      assert.throws(() => verifySummary(cases[1-i].csv, pages[0]), assert.AssertionError);
      const url = readQr(file, 150);
      assert.equal(readQr(file, 300), url);
      const registry = load("lib/report-registry-postgres").createPostgresReportRegistry(query);
      const lookup = await load("lib/report-verification-v2").lookupReport(registry, new URL(url).searchParams.get("id"));
      assert.equal(lookup.state, "found");
      assert.deepEqual(Object.keys(lookup.record).sort(), [
        "company", "issuedDate", "pdfSha256", "periodEnd", "periodStart", "reference", "siren", "status",
      ]);
      assert.equal(lookup.record.company, current.item.company);
      assert.equal(lookup.record.status, "valid");
      assert.equal(lookup.record.pdfSha256, digest(current.pdf));
      assert.ok(pages[0].includes(lookup.record.reference));
      const [row] = await sql("SELECT token,pdf_sha256 FROM cs_v2.reports WHERE order_id=$1", [current.id]);
      assert.equal(url, origin + "/fr/verify/bilan/?id=" + row.token);
      assert.equal(row.pdf_sha256, digest(current.pdf));
      const mail = JSON.parse(messages.get("review:cs-v2-delivery:" + current.id));
      assert.equal(mail.attachments[0].filename, lookup.record.reference + ".pdf");
      assert.ok(Buffer.from(mail.attachments[0].content, "base64").equals(current.pdf));
      console.log("PASS", current.item.company, "CSV, SQL order, recovery, invoice, 4 pages, QR 150/300, attachment", digest(current.pdf));
    }
    assert.ok(!cases[0].pdf.equals(cases[1].pdf));
    assert.deepEqual(await counts(), [2, 2, 2, 2, 2]);
    assert.deepEqual(attempts[1], attempts[2]);
    // Upgrade an existing registry. Both documents must survive the migration
    // and a cold restart. Keep the two credit probes separate from the two purchases.
    await db.exec(fs.readFileSync("db/review/v2-packs.sql", "utf8"));
    const checkCredit = await prepareCreditCheck(load, sql, cases);
    const backup = await db.dumpDataDir("none");
    await db.close();
    db = new PGlite({ loadDataDir: backup });
    await setHeaders();
    for (const [i, item] of cases.entries()) {
      current = item;
      env.CS_REVIEW_ORDER_TRIAL_CODE = item.code;
      assert.equal((await post("document", cases[1-i].code)).status, 403);
      assert.equal((await post("facture", cases[1-i].code)).status, 403);
      assert.ok((await download()).equals(item.pdf));
      assert.equal((await post("facture")).headers.get("location"), item.bill.hosted_invoice_url);
      assert.equal(await confirm(), 204);
      assert.deepEqual(await delivery(), { state: "sent", attempts: i + 1 });
    }
    await checkCredit();
    assert.deepEqual(await counts(), [4, 4, 3, 2, 2]);
    assert.deepEqual([sessions.size, renders, messages.size, attempts.length], [2, 2, 2, 3]);
    console.log("PASS local database restored, 2 single purchases, 2 renders, 2 unique mock messages in 3 attempts, repeated events, no live services");
  } finally { if (browser) await browser.close(); await db.close(); }
}
if (require.main === module) {
  const out = process.argv[2] ? path.resolve(process.argv[2]) : fs.mkdtempSync(path.join(require("node:os").tmpdir(), "cs-recovery-"));
  if (process.argv[2]) fs.mkdirSync(out);
  run(out).then(cases => exercise(cases, out)).catch(e => { console.error(e); process.exitCode = 1; })
    .finally(() => { if (!process.argv[2]) fs.rmSync(out, { recursive: true, force: true }); });
}
