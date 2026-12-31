// Offline only, using the external PGlite prefix from test-review-recovery.cjs.
// git show 487ce7c:db/review/v2-hosted-orders.sql > /tmp/previous-orders.sql
// node scripts/test-review-upgrade.cjs /tmp/previous-orders.sql
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { createHash, randomBytes } = require("node:crypto");
const { PGlite } = require("@electric-sql/pglite");
const sha = value => createHash("sha256").update(value).digest("hex");
const previous = readFileSync(process.argv[2], "utf8");
assert.equal(sha(previous), "22e933843716a83bba3c3255c20eb45ceebfc8f93eb376aeb0c4474d9fb677fd");
const script = name => readFileSync("db/review/v2-" + name + ".sql", "utf8");

async function exercise() {
  let db = new PGlite();
  const rows = async (s, args = []) => (await db.query(s, args)).rows;
  const rpc = async (op, ...args) =>
    (await rows("SELECT public.cs_review_orders($1,$2) AS result", [op, args]))[0].result;
  const key = randomBytes(32).toString("hex");
  const headers = () => rows("SELECT set_config('request.headers',$1,false)",
    [JSON.stringify({ "x-cs-registry-orders": key })]);
  const old = "a".repeat(48), active = "b".repeat(48);
  const body = JSON.stringify({ record: { calculation: { assessment: { identifier: "TEST-ONLY", locale: "fr" } } } });
  const digest = sha(body);
  // Storage probes only. PDF contents and QR are checked separately in the browser suite.
  const issue = (id, token) => rpc("issue", id, digest, token, "CS-TEST-" + id.slice(0, 24).toUpperCase(),
    "Fixture", "000000000", "2025-01-01", "2025-12-31", "2026-12-01",
    Buffer.from("%PDF-" + id.repeat(55)).toString("hex"));
  const state = () => rows("SELECT o.id,o.paid_at,o.checkout_session_id,o.snapshot_sha256,r.token,r.pdf_sha256,d.state,d.attempts " +
    "FROM cs_v2.orders o LEFT JOIN cs_v2.reports r ON r.order_id=o.id LEFT JOIN cs_v2.delivery d ON d.order_id=o.id ORDER BY o.id");
  try {
    await db.exec("CREATE ROLE anon; CREATE ROLE authenticated;");
    for (const name of ["registry", "checkout", "delivery"]) await db.exec(script(name));
    await db.exec(previous);
    await rows("INSERT INTO cs_v2.hosted_order_access(token_sha256) VALUES ($1)", [sha(key)]);
    await headers();
    for (const id of [old, active]) {
      await rpc("prepare", id, body, digest);
      await rpc("bind", id, "cs_test_" + id);
      await rpc("paid", id, "cs_test_" + id, digest);
    }
    await issue(old, "c".repeat(48));
    const sent = "d".repeat(48);
    await rpc("claim", old, sent);
    await rpc("finish", old, sent, "mock");
    const before = await state(), bytes = await rpc("report", old);
    assert.equal(before[0].state, "sent");
    assert.equal(before[1].pdf_sha256, null);
    const backup = await db.dumpDataDir("none");
    await db.exec(script("hosted-orders"));
    await db.exec(script("hosted-orders"));
    assert.deepEqual(await state(), before);
    assert.deepEqual(await rpc("report", old), bytes);
    assert.deepEqual(await rpc("confirmed", active), [{ id: active }]);
    assert.deepEqual(await rpc("progress", old), [{ state: "ready" }]);
    assert.deepEqual(await rpc("progress", active), [{ state: "confirmed" }]);
    await db.exec("BEGIN");
    await rows("UPDATE cs_v2.reports SET status='revoked' WHERE order_id=$1", [old]);
    assert.deepEqual(await rpc("progress", old), [{ state: "unavailable" }]);
    await db.exec("ROLLBACK");
    assert.deepEqual(await state(), before);
    console.log("PASS state after migration: ready, paid without PDF, unavailable on revocation, rollback unchanged");
    assert.deepEqual(await rpc("claim", old, sent), []);
    console.log("PASS repeat upgrade from 487ce7c, old PDF identical, delivery sent once, paid order without PDF retained");

    const stale = "e".repeat(48), owner = "f".repeat(48);
    await assert.rejects(issue(active, stale), /RENDER_RESERVATION_REQUIRED/);
    assert.deepEqual(await rpc("reserve_render", active, digest, stale), [{ state: "reserved" }]);
    await rows("UPDATE cs_v2.render_claim SET expires_at=clock_timestamp()-interval '1 second' WHERE order_id=$1", [active]);
    await assert.rejects(issue(active, stale), /RENDER_RESERVATION_REQUIRED/);
    assert.deepEqual(await rpc("reserve_render", active, digest, owner), [{ state: "reserved" }]);
    await assert.rejects(issue(active, stale), /RENDER_RESERVATION_REQUIRED/);
    assert.deepEqual(await rpc("release_render", active, stale), [{ changed: false }]);
    assert.deepEqual(await state(), before);
    const committed = await issue(active, owner);
    assert.equal(committed[0].token, owner);
    assert.deepEqual(await issue(active, stale), committed);
    assert.equal((await state())[1].state, "pending");
    assert.deepEqual(await rows("SELECT order_id FROM cs_v2.render_claim"), []);
    console.log("PASS unreserved, expired and superseded writes denied, new owner commits once, stale replay reuses committed row");

    // Revert only the RPC after the trial has stopped. A backup restore alone
    // would discard the second PDF. Prove these two different outcomes.
    const after = await state(), nextBytes = await rpc("report", active);
    const oldRpc = previous.slice(previous.indexOf("CREATE FUNCTION public.cs_review_orders"))
      .split("REVOKE ALL ON FUNCTION")[0].replace("CREATE FUNCTION", "CREATE OR REPLACE FUNCTION");
    await db.exec("BEGIN;\n" + oldRpc + "\nCOMMIT;");
    await assert.rejects(rpc("confirmed", active), /INVALID_REVIEW_ORDER_REQUEST/);
    assert.deepEqual(await state(), after);
    assert.deepEqual(await rpc("report", old), bytes);
    assert.deepEqual(await rpc("report", active), nextBytes);
    console.log("PASS old RPC restored in place, both documents and sent/pending states retained");
    await db.close();
    db = new PGlite({ loadDataDir: backup });
    await headers();
    assert.deepEqual(await state(), before);
    assert.deepEqual(await rpc("report", old), bytes);
    assert.deepEqual(await rpc("report", active), []);
    console.log("PASS pre-upgrade backup restores only old state, never restore it over subsequent writes");
  } finally { await db.close(); }
}
exercise().catch(error => { console.error(error); process.exitCode = 1; });
