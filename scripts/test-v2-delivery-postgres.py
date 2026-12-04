"""Private snapshot and outbox test in the same isolated PostgreSQL CI."""
import subprocess, concurrent.futures, hashlib
def sql(query,success=True):
    r=subprocess.run(["psql","-X","-qAt","-v","ON_ERROR_STOP=1","-c",query],text=True,capture_output=True,timeout=30)
    assert (r.returncode==0)==success,(r.returncode,r.stderr[:700])
    return r.stdout.strip()
body='{"fixture":"données fictives"}'
digest=hashlib.sha256(body.encode()).hexdigest()
oid="snapshot-fixture"
prepare=f"SELECT cs_v2.prepare_test_order('{oid}','{body}','{digest}');"
sql(f"SELECT cs_v2.prepare_test_order('{oid}','{body}',repeat('0',64));",False)
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    results=list(pool.map(lambda _:sql(prepare),range(2)))
assert sorted(results)==["f","t"]
assert sql(f"SELECT count(*) FROM cs_v2.checkout_snapshot WHERE order_id='{oid}' AND sha256='{digest}';")=="1"
other="{}"
other_digest=hashlib.sha256(other.encode()).hexdigest()
sql(f"SELECT cs_v2.prepare_test_order('{oid}','{other}','{other_digest}');",False)
assert sql(f"SELECT count(*) FROM cs_v2.read_paid_test_snapshot('{oid}');")=="0"
assert sql(f"SELECT cs_v2.bind_test_checkout('{oid}','cs_test_snapshot_fixture');")=="t"
assert sql(f"SELECT cs_v2.record_test_payment('{oid}','cs_test_snapshot_fixture','{digest}');")=="t"
assert sql(f"SELECT body FROM cs_v2.read_paid_test_snapshot('{oid}');")==body
assert sql(prepare)=="f"
# The real test PDF is verified in the renderer job; these bytes test storage.
issue=f"SELECT * FROM cs_v2.issue_test_report('{oid}','{digest}',repeat('1',48),'CS-TEST-SNAPSHOT','SOCIETE FICTIVE','000000000','2023-01-01','2023-12-31','2026-11-29',decode('255044462d312e340a','hex'));"
sql(issue)
def claim(c):
    return sql(f"SELECT reference||'|'||encode(pdf,'hex')||'|'||pdf_sha256||'|'||attempts FROM cs_v2.claim_test_delivery('{oid}',repeat('{c}',48));")
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    results=list(pool.map(claim,["a","b"]))
assert len([r for r in results if r])==1
winner="a" if results[0] else "b"
loser="b" if winner=="a" else "a"
assert (results[0] or results[1]).split("|")==["CS-TEST-SNAPSHOT","255044462d312e340a",hashlib.sha256(bytes.fromhex("255044462d312e340a")).hexdigest(),"1"]
assert claim(loser)==""
assert sql(f"SELECT cs_v2.finish_test_delivery('{oid}',repeat('{loser}',48),'fake');")=="f"
# Worker crashes before acknowledgement; lease expires, then retry same document.
sql(f"UPDATE cs_v2.delivery SET claimed_until=clock_timestamp()-interval '1 second' WHERE order_id='{oid}';")
assert claim(loser).endswith("|2")
assert sql(f"SELECT cs_v2.finish_test_delivery('{oid}',repeat('{winner}',48),'stale');")=="f"
assert sql(f"SELECT cs_v2.finish_test_delivery('{oid}',repeat('{loser}',48),'fixture-provider-id');")=="t"
assert claim("c")==""
assert sql(f"SELECT state||'|'||provider_message_id FROM cs_v2.delivery WHERE order_id='{oid}';")=="sent|fixture-provider-id"
sql("SET ROLE cs_test_reader; SELECT * FROM cs_v2.checkout_snapshot;",False)
sql(f"SET ROLE cs_test_reader; SELECT * FROM cs_v2.claim_test_delivery('{oid}',repeat('a',48));",False)
print("PASS: atomic snapshot persistence and SHA-256, payment-gated access, concurrent delivery claims, crash recovery, exact PDF bytes, stale lease rejection, one acknowledged delivery and private read isolation.")
