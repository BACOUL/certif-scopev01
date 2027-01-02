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

// Exercise the actual server-rendered return form without scripts or any
// external navigation. Pass its POST bytes to the private route in memory.
async function withdrawInBrowser(browser, load, origin, item) {
  const page = await browser.newPage();
  const session = await page.createCDPSession();
  const dir = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "cs-withdraw-"));
  const local = "http://127.0.0.1:35874";
  const done = Promise.withResolvers();
  const actions = [];
  try {
    const width = item.item.width;
    await page.setViewport({ width, height: 850, isMobile: width < 600, hasTouch: width < 600 });
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on("request", async req => {
      try {
        if (req.url() === local + "/fr/retour-commande-test/" && req.method() === "GET")
          return await req.respond({ status: 200, contentType: "text/html; charset=utf-8", body: item.returnHtml });
        if (req.method() !== "POST") return await req.abort();
        const action = new URL(req.url()).pathname;
        const kind = actions.length === 0 ? "document" : "facture";
        assert.equal(req.url(), local + "/fr/commande-test/" + kind + "/");
        const body = req.postData();
        assert.ok(body === "code=" + item.code);
        const response = await load("app/fr/commande-test/" + kind + "/route").POST(new Request(origin + action, {
          method: "POST", headers: { origin, "content-type": req.headers()["content-type"],
            "content-length": String(Buffer.byteLength(body)) }, body,
        }));
        assert.match(response.headers.get("cache-control"), /no-store/);
        actions.push(kind);
        if (kind === "facture") {
          assert.equal(response.status, 303);
          assert.equal(response.headers.get("location"), item.bill.hosted_invoice_url);
          // Verify the exact destination but do not follow the link.
          await req.respond({ status: 204 });
          done.resolve();
          return;
        }
        assert.equal(response.status, 200);
        await req.respond({ status: 200, headers: Object.fromEntries(response.headers),
          body: Buffer.from(await response.arrayBuffer()) });
      } catch (error) {
        done.reject(error);
        await req.abort().catch(() => {});
      }
    });
    await page.goto(local + "/fr/retour-commande-test/");
    await session.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: dir, eventsEnabled: true });
    const saved = Promise.withResolvers();
    session.on("Browser.downloadProgress", ({ state }) => {
      if (state === "completed") saved.resolve();
      if (state === "canceled") saved.reject(Error("Private PDF cancelled"));
    });
    const timeout = new Promise((_, reject) => setTimeout(() => reject(Error("Return form timeout")), 12000).unref());
    await page.focus("#cs-download-code");
    await page.keyboard.sendCharacter(item.code);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await Promise.race([saved.promise, done.promise, timeout]);
    const files = fs.readdirSync(dir);
    assert.equal(files.length, 1);
    assert.equal(files[0], "CS-TEST-" + item.id.slice(0, 24).toUpperCase() + ".pdf");
    const pdf = fs.readFileSync(path.join(dir, files[0]));
    assert.ok(pdf.equals(item.pdf));
    await page.focus("#cs-download-code");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await Promise.race([done.promise, timeout]);
    assert.deepEqual(actions, ["document", "facture"]);
    console.log("PASS", width, "px, return form keyboard, downloaded PDF identical, invoice target checked without navigation");
    return pdf;
  } finally {
    await session.detach();
    await page.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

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

async function exercise(cases, out, local) {
  let db = new PGlite(), browser, renders = 0, sessionReads = 0, current;
  let paymentOffline = false, lostCommit = false, failedCleanup = false;
  const failedRenders = new Set(), rendering = Promise.withResolvers(), resume = Promise.withResolvers();
  const attempts = [], messages = new Map(), sessions = new Map();
  const waiting = Promise.withResolvers(), release = Promise.withResolvers();
  const { env, origin, load, post: send } = require("./review-route-test-utils.cjs")(transport);
  const post = (kind, code = current.code) => send(kind, code);
  const activity = () => [sessions.size, sessionReads, renders, messages.size, attempts.length];
  async function progress(state) {
    const before = activity();
    const response = await post("etat");
    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control"), /no-store/);
    assert.match(response.headers.get("x-robots-tag"), /noindex/);
    assert.deepEqual(await response.json(), { state });
    assert.deepEqual(activity(), before);
  }
  const unknownCode = random();
  Object.assign(env, {
    CS_REVIEW_ORDER_TRIAL_CODE: cases[0].code, CS_REVIEW_ORDER_TRIAL_SECOND_CODE: cases[1].code,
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
      if (operation === "release_render" && current === cases[1]) {
        failedCleanup = true;
        return new Response(null, { status: 503 });
      }
      try {
        const [row] = await sql("SELECT public.cs_review_orders($1,$2) AS result", [operation, parameters]);
        if (operation === "issue" && current === cases[0] && !lostCommit) {
          lostCommit = true;
          return new Response(null, { status: 503 });
        }
        return Response.json(row.result);
      } catch (error) {
        if (error.message !== "SNAPSHOT_CONFLICT") throw error;
        return Response.json({ message: error.message }, { status: 409 });
      }
    }
    if (url === "https://api.pdfshift.io/v3/convert/pdf") {
      const request = JSON.parse(options.body);
      assert.equal(request.sandbox, true);
      assert.equal(request.format, "A4");
      assert.equal(request.use_print, true);
      assert.equal(options.headers["X-API-Key"], undefined);
      if (!failedRenders.has(current.id)) {
        failedRenders.add(current.id);
        return new Response(null, { status: 503 });
      }
      if (current === cases[1]) {
        rendering.resolve();
        await resume.promise;
      }
      return new Response(await render(request.source), { headers: { "content-type": "application/pdf" } });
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
        if (paymentOffline) throw Error("offline checkout provider");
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
  const query = load("lib/review-hosted-orders").createHostedReviewOrderQuery();
  // Replay the unmodified browser POST at the isolated origin in memory.
  // Only service adapters are simulated. The route chooses the assessment.
  function begin(body = current.formBody) {
    return load("app/fr/commande-test/questionnaire/route").POST(new Request(origin + "/fr/commande-test/questionnaire/", {
      method: "POST", headers: { origin, "content-type": "application/x-www-form-urlencoded",
        "content-length": String(Buffer.byteLength(body)) }, body,
    }));
  }
  function change(body, name, value) {
    const fields = new URLSearchParams(body);
    fields.set(name, value);
    return fields.toString();
  }
  async function restart() {
    const backup = await db.dumpDataDir("none");
    await db.close();
    db = new PGlite({ loadDataDir: backup });
    await setHeaders();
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
  const claims = () => sql("SELECT token FROM cs_v2.render_claim WHERE order_id=$1", [current.id]);
  async function pendingRender(status = 409) {
    const response = await post("document");
    assert.equal(response.status, status);
    assert.equal(response.headers.get("retry-after"), "90");
    assert.match(response.headers.get("cache-control"), /no-store/);
    assert.match(response.headers.get("x-robots-tag"), /noindex/);
    const text = await response.text();
    assert.match(text, status === 409 ? /en préparation/ : /temporairement indisponible/);
    assert.match(text, /même code.*sans repayer/);
    assert.ok(!text.includes(current.code) && !text.includes(current.id));
  }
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
    await db.exec("BEGIN;\n" + fs.readFileSync("db/review/check-hosted-orders.sql", "utf8") + "\nROLLBACK;");
    console.log("PASS restricted SQL role, unpaid and wrong snapshot denied, foreign release and issue denied");
    await sql("INSERT INTO cs_v2.hosted_order_access(token_sha256) VALUES ($1)", [digest(env.CS_REVIEW_REGISTRY_ORDER_TOKEN)]);
    await setHeaders();
    const chromium = (await import("@sparticuz/chromium")).default;
    browser = await require("puppeteer-core").launch({ headless: true,
      executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || await chromium.executablePath(),
      args: chromium.args.filter(flag => flag !== "--disable-web-security") });
    for (const [i, dossier] of cases.entries()) {
      current = dossier;
      const body = current.formBody;
      if (i === 0) {
        for (const bad of [current.code, "short"]) {
          env.CS_REVIEW_ORDER_TRIAL_SECOND_CODE = bad;
          assert.equal(load("lib/review-order-trial-state").canReviewOrder(), false);
          assert.equal((await post("etat")).status, 404);
          assert.equal((await begin()).status, 404);
        }
        env.CS_REVIEW_ORDER_TRIAL_SECOND_CODE = cases[1].code;
        assert.equal((await post("demarrer", cases[1].code)).status, 403);
      }
      const fields = new URLSearchParams(body);
      const altered = JSON.parse(fields.get("dossier"));
      altered.activities[0].quantity++;
      for (const [bad, status] of [
        [change(body, "dossier", JSON.stringify(altered)), 422],
        [change(body, "dossier", "{}"), 422],
        [change(body, "csv", digest(cases[1-i].csv)), 422],
        [change(body, "code", unknownCode), 403],
        [change(body, "synthetic", "no"), 422],
        [body + "&email=extra", 400], [body + "&csv=duplicate", 400],
        ["code=" + current.code, 400], [body + "X".repeat(4096), 413],
      ]) assert.equal((await begin(bad)).status, status);
      assert.equal(sessions.size, i);
      assert.deepEqual(await counts(), [i, i, i, i, i]);
      assert.equal(load("lib/review-order-trial-state").canReviewOrder(), true);
      await progress("missing");
      assert.equal((await begin()).status, 303);
      await progress("waiting");
      assert.equal((await begin()).headers.get("location"), current.session.url);
      assert.equal((await begin(change(cases[1-i].formBody, "code", current.code))).status, 409);
      assert.equal(sessions.size, i + 1);
      console.log("PASS 9 invalid forms before persistence, duplicate reuses session, conflicting sample refused", i + 1);
      if (i === 0) assert.equal(await confirm(), 204);
      assert.equal((await post("relance")).status, 409);
      assert.equal((await post("document")).status, 409);
      Object.assign(current.session, { status: "complete", payment_status: "paid" });
      if (i === 0) assert.equal(await confirm(false), 400);
      current.session.amount_total = 8899;
      if (i === 0) assert.equal(await confirm(), 400);
      assert.equal((await post("document")).status, 409);
      await progress("waiting");
      current.session.amount_total = 8900;
      assert.deepEqual(await counts(), [i + 1, i + 1, i, i, i]);
      // Payment is persisted but conversion fails before a single byte is stored.
      if (i === 0) assert.equal(await confirm(), 503);
      else await pendingRender(503);
      assert.equal(failedRenders.size, i + 1);
      assert.deepEqual(await counts(), [i + 1, i + 1, i + 1, i, i]);
      assert.equal(messages.size, i);
      assert.equal((await claims()).length, i);
      const paidRows = () => sql("SELECT id,paid_at,amount_cents FROM cs_v2.orders WHERE id=$1", [current.id]);
      const receipt = await paidRows();
      assert.equal(receipt[0].amount_cents, 8900);
      const reads = sessionReads;
      paymentOffline = true;
      await restart();
      assert.deepEqual(await paidRows(), receipt);
      await progress(i === 0 ? "confirmed" : "preparing");
      assert.equal((await post("relance")).status, 409);
      if (i === 0) {
        // The second conversion commits, then the RPC response is lost.
        assert.equal(await confirm(), 503);
        assert.ok(lostCommit);
        assert.deepEqual(await counts(), [1, 1, 1, 1, 1]);
        assert.deepEqual(await delivery(), { state: "pending", attempts: 0 });
        assert.equal(attempts.length, 0);
        await restart();
        const [preserved] = await sql("SELECT pdf_sha256 FROM cs_v2.reports WHERE order_id=$1", [current.id]);
        assert.equal(renders, 1);
        console.log("PASS signed payment, render outage, restored receipt, lost commit response, restored unsent PDF");
        // Signed event with no browser return. Hold the delivery acknowledgment open.
        const first = confirm();
        try {
          await Promise.race([waiting.promise, first.then(s => { throw Error("Early confirmation " + s); })]);
          assert.deepEqual(await delivery(), { state: "pending", attempts: 1 });
          assert.equal(await confirm(), 503);
          assert.equal((await post("relance")).status, 409);
          const before = sessionReads;
          const [a, b] = await Promise.all([download(), download()]);
          assert.equal(sessionReads, before);
          assert.ok(a.equals(b));
          assert.equal(digest(a), preserved.pdf_sha256);
          current.pdf = a;
        } finally { release.resolve(); assert.equal(await first, 204); }
      } else {
        // No webhook ever arrives for this order, even after the database restarts.
        assert.ok(failedCleanup);
        const [abandoned] = await claims();
        await pendingRender();
        await sql("UPDATE cs_v2.render_claim SET expires_at=clock_timestamp()-interval '1 second' WHERE order_id=$1", [current.id]);
        await progress("confirmed");
        const first = download();
        try {
          await Promise.race([rendering.promise, first.then(() => { throw Error("Premature download"); })]);
          const [owner] = await claims();
          await progress("preparing");
          assert.notEqual(owner.token, abandoned.token);
          const [late] = await sql("SELECT public.cs_review_orders('release_render',$1) AS reply", [[current.id, abandoned.token]]);
          assert.deepEqual(late.reply, [{ changed: false }]);
          await pendingRender();
          assert.deepEqual(await claims(), [owner]);
          assert.deepEqual(await counts(), [2, 2, 2, 1, 1]);
          assert.equal(messages.size, 1);
        } finally { resume.resolve(); current.pdf = await first; }
        assert.ok((await download()).equals(current.pdf));
        assert.equal(renders, 2);
        assert.equal(sessionReads, reads);
        console.log("PASS no webhook, abandoned lock restored, simulated expiry, overlapping withdrawals 409 / 200, retry 200 identical, no new payment read");
        assert.deepEqual(await delivery(), { state: "pending", attempts: 1 });
        await progress("ready");
        assert.equal((await post("relance")).status, 409);
        assert.equal((await post("relance", unknownCode)).status, 403);
        env.CS_REVIEW_DELIVERY_MODE = "download";
        assert.equal((await post("relance")).status, 404);
        env.CS_REVIEW_DELIVERY_MODE = "resend";
        assert.equal((await post("document", unknownCode)).status, 403);
        // A pending delivery is never permission to serve a revoked report.
        await db.exec("BEGIN");
        try {
          await sql("SELECT cs_v2.change_test_status($1,'revoked')", [current.id]);
          assert.equal((await post("document")).status, 503);
          assert.equal((await post("relance")).status, 503);
        } finally { await db.exec("ROLLBACK"); }
        const before = [sessionReads, renders, sessions.size, attempts.length];
        await restart();
        assert.deepEqual(await delivery(), { state: "pending", attempts: 1 });
        assert.ok((await download()).equals(current.pdf));
        await sql("UPDATE cs_v2.delivery SET claimed_until=clock_timestamp()-interval '1 second' WHERE order_id=$1", [current.id]);
        for (const limit of ["attempts=5", "first_attempt_at=clock_timestamp()-interval '13 hours'"]) {
          await db.exec("BEGIN");
          try {
            await sql("UPDATE cs_v2.delivery SET " + limit + " WHERE order_id=$1", [current.id]);
            assert.equal((await post("relance")).status, 409);
          } finally { await db.exec("ROLLBACK"); }
        }
        assert.deepEqual([sessionReads, renders, sessions.size, attempts.length], before);
        const retry = await post("relance");
        assert.equal(retry.status, 200);
        assert.match(retry.headers.get("cache-control"), /no-store/);
        assert.match(await retry.text(), /confirmé la prise en charge/);
        assert.deepEqual([sessionReads, renders, sessions.size], before.slice(0, 3));
        console.log("PASS no webhook, lost mail ack, cold restore pending, retry caps, revoked PDF, no new payment lookup or render");
      }
      assert.equal(sessionReads, reads);
      assert.deepEqual(await paidRows(), receipt);
      assert.deepEqual(await claims(), []);
      paymentOffline = false;
      if (i === 0) assert.equal(await confirm(), 204);
      assert.match(await (await post("relance")).text(), /déjà traitée/);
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
      current.assessment = paid.record.calculation.assessment;
      assert.equal(load("lib/review-trial-payload").trialPayload(current.assessment), fields.get("dossier"));
      assert.equal(current.assessment.identifier, "TEST-ONLY");
      assert.equal(load("lib/b3-preview-reporting").simulationCsv(paid.record.calculation), current.csv);
      const file = path.join(out, "issued-" + current.item.width + ".pdf");
      fs.writeFileSync(file, await withdrawInBrowser(browser, load, origin, current));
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
    await restart();
    for (const [i, item] of cases.entries()) {
      current = item;
      await progress("ready");
      assert.equal((await post("etat", unknownCode)).status, 403);
      assert.equal((await post("etat", item.code + "&orderId=" + cases[1-i].id)).status, 403);
      const before = activity();
      await require("./test-review-return-browser.cjs")({ browser, local, load, origin, item, env, unknownCode });
      // Only the two explicit invoice requests read a checkout session.
      before[1] += 2;
      assert.deepEqual(activity(), before);
      assert.equal((await post("document", unknownCode)).status, 403);
      assert.equal((await post("facture", unknownCode)).status, 403);
      assert.ok((await download()).equals(item.pdf));
      const other = await post("document", cases[1-i].code);
      assert.equal(other.status, 200);
      const otherPdf = Buffer.from(await other.arrayBuffer());
      assert.ok(otherPdf.equals(cases[1-i].pdf) && !otherPdf.equals(item.pdf));
      assert.equal((await post("document", item.code + "&orderId=" + cases[1-i].id)).status, 403);
      // Same price on both orders. Isolate each mismatch after cold restore.
      const original = item.bill, foreign = cases[1-i].bill;
      const snapshot = activity();
      const mismatches = [foreign, { ...original, customer: foreign.customer },
        { ...original, metadata: foreign.metadata }, { ...original, amount_paid: 8899 },
        { ...original, amount_remaining: 1 }, { ...original, status: "open" }];
      try {
        for (const bill of mismatches) {
          item.bill = bill;
          const denied = await post("facture");
          assert.equal(denied.status, 409);
          assert.equal(denied.headers.get("location"), null);
          assert.match(denied.headers.get("cache-control"), /no-store/);
          assert.ok(!(await denied.text()).includes(bill.hosted_invoice_url));
        }
      } finally {
        item.bill = original;
      }
      assert.ok((await download()).equals(item.pdf));
      snapshot[1] += mismatches.length;
      assert.deepEqual(activity(), snapshot);
      console.log("PASS six invoice mismatches after restart, unchanged PDF and no duplicate", i + 1);
      assert.equal((await post("facture")).headers.get("location"), item.bill.hosted_invoice_url);
      if (i === 0) assert.equal(await confirm(), 204);
      assert.equal((await post("relance")).status, 200);
      assert.deepEqual(await delivery(), { state: "sent", attempts: i + 1 });
    }
    console.log("PASS two active codes, both PDFs isolated across restart, foreign order selection and unknown code denied");
    await checkCredit();
    assert.deepEqual(await counts(), [4, 4, 3, 2, 2]);
    assert.deepEqual([sessions.size, renders, messages.size, attempts.length], [2, 2, 2, 3]);
    console.log("PASS 2 simulated paid orders, 2 failed and 2 successful conversions, 2 saved reports, 2 unique mock messages in 3 attempts, no live services");
  } finally { if (browser) await browser.close(); await db.close(); }
}
if (require.main === module) {
  const out = process.argv[2] ? path.resolve(process.argv[2]) : fs.mkdtempSync(path.join(require("node:os").tmpdir(), "cs-recovery-"));
  if (process.argv[2]) fs.mkdirSync(out);
  run(out, true, (cases, local) => exercise(cases, out, local)).catch(e => { console.error(e); process.exitCode = 1; })
    .finally(() => { if (!process.argv[2]) fs.rmSync(out, { recursive: true, force: true }); });
}
