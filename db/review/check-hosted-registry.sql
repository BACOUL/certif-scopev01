-- PostgreSQL hosted sandbox only. Uses invented data and rolls back all writes.
-- Run against the dedicated review registry as a database operator, never in production.
BEGIN;
DO $fixture$
DECLARE
  key text := 'hosted_registry_proof_20261203';
  session text := 'cs_test_hosted_registry_proof_20261203';
  fixture_body text := '{"fictional":true,"purpose":"hosted registry proof"}';
  digest text := encode(sha256(convert_to(fixture_body,'UTF8')),'hex');
  claim text := repeat('c',48);
  token text := repeat('a',48);
  qty int;
BEGIN
  IF has_schema_privilege('anon','cs_v2','USAGE') OR has_schema_privilege('authenticated','cs_v2','USAGE') THEN
    RAISE EXCEPTION 'Registry must not be accessible to client roles';
  END IF;
  IF NOT cs_v2.prepare_test_order(key,fixture_body,digest) OR cs_v2.prepare_test_order(key,fixture_body,digest) THEN RAISE EXCEPTION 'Snapshot not idempotent'; END IF;
  IF EXISTS(SELECT 1 FROM cs_v2.read_paid_test_snapshot(key)) THEN RAISE EXCEPTION 'Unpaid snapshot exposed'; END IF;
  IF NOT cs_v2.bind_test_checkout(key,session) OR cs_v2.bind_test_checkout(key,session) THEN RAISE EXCEPTION 'Session not idempotent'; END IF;
  IF NOT cs_v2.record_test_payment(key,session,digest) OR cs_v2.record_test_payment(key,session,digest) THEN RAISE EXCEPTION 'Payment not idempotent'; END IF;
  IF NOT EXISTS(SELECT 1 FROM cs_v2.read_paid_test_snapshot(key) x WHERE x.body=fixture_body AND x.sha256=digest) THEN RAISE EXCEPTION 'Paid snapshot mismatch'; END IF;
  SELECT count(*) INTO qty FROM cs_v2.issue_test_report(key,digest,token,'CS-TEST-HOSTED-PROOF','Entreprise fictive','000000000',DATE '2025-01-01',DATE '2025-12-31',DATE '2026-12-03',convert_to('%PDF-1.4 fixture only','UTF8'));
  IF qty<>1 OR NOT EXISTS(SELECT 1 FROM cs_v2.lookup_test_report(token)) THEN RAISE EXCEPTION 'Report not registered'; END IF;
  SELECT count(*) INTO qty FROM cs_v2.claim_test_delivery(key,claim);
  IF qty<>1 OR NOT cs_v2.finish_test_delivery(key,claim,'sandbox-hosted-proof-only') OR EXISTS(SELECT 1 FROM cs_v2.claim_test_delivery(key,claim)) THEN RAISE EXCEPTION 'Delivery not idempotent'; END IF;
END
$fixture$;
ROLLBACK;
