"""Isolated PostgreSQL transaction tests: synthetic values only."""
import os, subprocess, concurrent.futures
def sql(query, success=True):
    run=subprocess.run(["psql","-X","-qAt","-v","ON_ERROR_STOP=1","-c",query],text=True,capture_output=True,timeout=30)
    assert (run.returncode==0)==success, (run.returncode,run.stderr[:500])
    return run.stdout.strip()
def issue(order="order-one",token="a"*48,reference="CS-TEST-001",snapshot="b"*64,pdf="255044462d312e340a"):
    return f"SELECT * FROM cs_v2.issue_test_report('{order}','{snapshot}','{token}','{reference}','SOCIETE FICTIVE','000000000','2023-01-01','2023-12-31','2026-11-29',decode('{pdf}','hex'));"
sql("INSERT INTO cs_v2.orders VALUES ('order-one','cs_test_one','single',8900,'eur',now(),repeat('b',64)),('order-two','cs_test_two','single',8900,'eur',now(),repeat('b',64));")
sql("INSERT INTO cs_v2.orders VALUES ('order-live','cs_live_one','single',8900,'eur',now(),repeat('b',64));",False)
sql("INSERT INTO cs_v2.orders VALUES ('order-bad','cs_test_bad','single',1,'eur',now(),repeat('b',64));",False)
sql(issue(order="unknown"),False)
sql(issue(snapshot="c"*64),False)
sql(issue(pdf="0000000000"),False)
assert sql("SELECT count(*) FROM cs_v2.reports;")=="0"
# Two real concurrent database connections. One committed report and one outbox.
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    first=pool.submit(sql,issue())
    second=pool.submit(sql,issue(token="d"*48,reference="CS-TEST-002"))
    a,b=first.result(),second.result()
assert a==b, (a,b)
reference,token,digest=a.split("|")
assert sql("SELECT count(*) FROM cs_v2.reports;")=="1"
assert sql("SELECT count(*) FROM cs_v2.delivery;")=="1"
assert sql("SELECT pdf_sha256=encode(sha256(pdf),'hex') FROM cs_v2.reports;")=="t"
assert sql(issue(token="e"*48,reference="CS-TEST-003",pdf="255044462d414243"))==a
sql(issue(order="order-two",token=token,reference="CS-TEST-004"),False)
assert sql("SELECT count(*) FROM cs_v2.delivery;")=="1"
# Database read role can call only the token lookup, not read tables or issue.
sql("CREATE ROLE cs_test_reader NOLOGIN; GRANT USAGE ON SCHEMA cs_v2 TO cs_test_reader; GRANT EXECUTE ON FUNCTION cs_v2.lookup_test_report(text) TO cs_test_reader;")
assert sql(f"SET ROLE cs_test_reader; SELECT reference||'|'||status FROM cs_v2.lookup_test_report('{token}');")==reference+"|valid"
assert sql("SET ROLE cs_test_reader; SELECT count(*) FROM cs_v2.lookup_test_report('unknown');")=="0"
sql("SET ROLE cs_test_reader; SELECT pdf FROM cs_v2.reports;",False)
sql("SET ROLE cs_test_reader; "+issue(),False)
assert sql("SELECT cs_v2.change_test_status('order-one','replaced');")=="t"
assert sql("SELECT cs_v2.change_test_status('order-one','replaced');")=="f"
assert sql("SELECT cs_v2.change_test_status('order-one','revoked');")=="t"
sql("SELECT cs_v2.change_test_status('order-one','valid');",False)
sql("SELECT cs_v2.change_test_status('order-one','replaced');",False)
assert sql("SELECT count(*) FROM cs_v2.status_history;")=="2"
assert sql(f"SET ROLE cs_test_reader; SELECT status FROM cs_v2.lookup_test_report('{token}');")=="revoked"
print("PASS: real isolated PostgreSQL transactions, concurrent issue, immutable retries, PDF SHA-256, atomic outbox, test-only payments, access isolation and terminal revocation.")
