"""Isolated test pack activation, credit concurrency and report entitlement."""
import subprocess,concurrent.futures,hashlib
def sql(query,success=True):
    r=subprocess.run(["psql","-X","-qAt","-v","ON_ERROR_STOP=1","-c",query],text=True,capture_output=True,timeout=30)
    assert (r.returncode==0)==success,(r.returncode,r.stderr[:700])
    return r.stdout.strip()
def activate(pid,sid,sku,amount,keys):
    return f"SELECT cs_v2.activate_test_pack('{pid}','{sid}','{sku}',{amount},ARRAY["+",".join("'"+k+"'" for k in keys)+"]);"
for count,amount in [(5,34900),(10,59000),(50,245000)]:
    pid=f"pack-{count}";sid=f"cs_test_pack_{count}";sku=f"pack{count}"
    sql(f"INSERT INTO cs_v2.pack_orders(id,sku,amount_cents,credits) VALUES ('{pid}','{sku}',{amount},{count});")
    keys=[hashlib.sha256(f"{pid}:{i}".encode()).hexdigest() for i in range(count)]
    sql(activate(pid,sid,sku,amount,keys),False)
    assert sql(f"SELECT cs_v2.bind_test_pack('{pid}','{sid}');")=="t"
    sql(activate(pid,sid,sku,1,keys),False)
    sql(activate(pid,sid,sku,amount,keys[:-1]),False)
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        result=list(pool.map(lambda _:sql(activate(pid,sid,sku,amount,keys)),range(2)))
    assert sorted(result)==["f","t"]
    assert sql(f"SELECT count(*) FROM cs_v2.pack_keys WHERE pack_id='{pid}';")==str(count)
    sql(activate(pid,sid,sku,amount,list(reversed(keys))),False)
key=hashlib.sha256(b"pack-5:0").hexdigest()
body='{"fixture":"credit"}'; digest=hashlib.sha256(body.encode()).hexdigest()
for oid in ["credit-one","credit-two"]:
    assert sql(f"SELECT cs_v2.prepare_test_order('{oid}','{body}','{digest}');")=="t"
def redeem(oid):
    return f"SELECT cs_v2.redeem_test_pack_key('{key}','{oid}','{digest}');"
def compete(oid):
    r=subprocess.run(["psql","-X","-qAt","-v","ON_ERROR_STOP=1","-c",redeem(oid)],text=True,capture_output=True,timeout=30)
    return (oid,r.returncode,r.stdout.strip(),r.stderr)
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    results=list(pool.map(compete,["credit-one","credit-two"]))
assert sum(r[1]==0 for r in results)==1
winner=next(r[0] for r in results if r[1]==0)
loser=next(r[0] for r in results if r[1]!=0)
assert sql(redeem(winner))=="f"
sql(redeem(loser),False)
assert sql(f"SELECT count(*) FROM cs_v2.orders WHERE id='{winner}' AND amount_cents=0 AND checkout_session_id IS NULL AND pack_key_digest='{key}';")=="1"
assert sql(f"SELECT body FROM cs_v2.read_paid_test_snapshot('{winner}');")==body
assert sql(f"SELECT count(*) FROM cs_v2.read_paid_test_snapshot('{loser}');")=="0"
sql(f"SELECT cs_v2.bind_test_checkout('{winner}','cs_test_unwanted');",False)
sql(f"SELECT * FROM cs_v2.issue_test_report('{winner}','{digest}',repeat('2',48),'CS-TEST-PACK','FICTIVE','000000000','2023-01-01','2023-12-31','2026-11-29',decode('255044462d312e340a','hex'));")
assert sql(f"SELECT count(*) FROM cs_v2.delivery WHERE order_id='{winner}';")=="1"
sql("SET ROLE cs_test_reader; SELECT * FROM cs_v2.pack_keys;",False)
print("PASS: packs 5/10/50 at existing prices, atomic idempotent activation, one credit funds one report under concurrency, no duplicate charge, registry and outbox reused.")
