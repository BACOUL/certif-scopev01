-- Test-only, private snapshot and delivery queue. No live recipient or provider.
BEGIN;
CREATE TABLE cs_v2.checkout_snapshot (
 order_id text PRIMARY KEY REFERENCES cs_v2.pending_checkout(id),
 body text NOT NULL CHECK(octet_length(body) BETWEEN 1 AND 524288),
 sha256 text NOT NULL CHECK(sha256=encode(pg_catalog.sha256(convert_to(body,'UTF8')),'hex')),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE FUNCTION cs_v2.prepare_test_order(p_id text,p_body text,p_digest text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE saved cs_v2.pending_checkout%ROWTYPE; snap cs_v2.checkout_snapshot%ROWTYPE;
BEGIN
 IF p_id IS NULL OR p_id !~ '^[A-Za-z0-9_-]{1,80}$' OR p_body IS NULL OR octet_length(p_body) NOT BETWEEN 1 AND 524288
    OR p_digest IS DISTINCT FROM encode(sha256(convert_to(p_body,'UTF8')),'hex') THEN RAISE EXCEPTION 'SNAPSHOT_INVALID'; END IF;
 INSERT INTO cs_v2.pending_checkout(id,snapshot_sha256) VALUES(p_id,p_digest) ON CONFLICT(id) DO NOTHING;
 SELECT * INTO saved FROM cs_v2.pending_checkout WHERE id=p_id FOR UPDATE;
 IF saved.snapshot_sha256 IS DISTINCT FROM p_digest THEN RAISE EXCEPTION 'SNAPSHOT_CONFLICT'; END IF;
 SELECT * INTO snap FROM cs_v2.checkout_snapshot WHERE order_id=p_id;
 IF FOUND THEN
   IF snap.body IS DISTINCT FROM p_body OR snap.sha256 IS DISTINCT FROM p_digest THEN RAISE EXCEPTION 'SNAPSHOT_CONFLICT'; END IF;
   RETURN false;
 END IF;
 IF saved.checkout_session_id IS NOT NULL THEN RAISE EXCEPTION 'CHECKOUT_ALREADY_BOUND'; END IF;
 INSERT INTO cs_v2.checkout_snapshot(order_id,body,sha256) VALUES(p_id,p_body,p_digest);
 RETURN true;
END;
$$;
-- Only a paid order with a matching immutable snapshot can be rendered.
CREATE FUNCTION cs_v2.read_paid_test_snapshot(p_id text)
RETURNS TABLE(body text,sha256 text) LANGUAGE sql STABLE SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
 SELECT s.body,s.sha256 FROM cs_v2.checkout_snapshot s JOIN cs_v2.orders o ON o.id=s.order_id
 WHERE o.id=p_id AND o.snapshot_sha256=s.sha256;
$$;
ALTER TABLE cs_v2.delivery ADD COLUMN claim_id text,
 ADD COLUMN claimed_until timestamptz,
 ADD COLUMN first_attempt_at timestamptz,
 ADD COLUMN attempts integer NOT NULL DEFAULT 0 CHECK(attempts>=0),
 ADD COLUMN provider_message_id text,
 ADD COLUMN sent_at timestamptz;
-- Short leases, stable order idempotency key, bounded automatic retry window.
-- A provider must guarantee deduplication for the entire retry window;
-- after expiration, manual reconciliation is necessary, never blind resend.
CREATE FUNCTION cs_v2.claim_test_delivery(p_id text,p_claim text)
RETURNS TABLE(reference text,pdf bytea,pdf_sha256 text,attempts integer)
LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE d cs_v2.delivery%ROWTYPE;
BEGIN
 IF p_claim IS NULL OR p_claim !~ '^[a-f0-9]{48}$' THEN RAISE EXCEPTION 'CLAIM_INVALID'; END IF;
 SELECT * INTO d FROM cs_v2.delivery WHERE order_id=p_id FOR UPDATE;
 IF NOT FOUND OR d.state='sent' OR d.claimed_until>clock_timestamp() OR d.attempts>=5
 OR d.first_attempt_at<clock_timestamp()-interval '12 hours' THEN RETURN; END IF;
 IF NOT EXISTS(SELECT 1 FROM cs_v2.reports r WHERE r.order_id=p_id AND r.status='valid') THEN RETURN; END IF;
 UPDATE cs_v2.delivery SET claim_id=p_claim,claimed_until=clock_timestamp()+interval '5 minutes',
 first_attempt_at=coalesce(first_attempt_at,clock_timestamp()),attempts=d.attempts+1 WHERE order_id=p_id;
 RETURN QUERY SELECT r.reference,r.pdf,r.pdf_sha256,d.attempts+1 FROM cs_v2.reports r WHERE r.order_id=p_id;
END;
$$;
CREATE FUNCTION cs_v2.finish_test_delivery(p_id text,p_claim text,p_message text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
BEGIN
 IF p_message IS NULL OR length(p_message) NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'MESSAGE_ID_INVALID'; END IF;
 UPDATE cs_v2.delivery SET state='sent',provider_message_id=p_message,sent_at=clock_timestamp(),claim_id=NULL,claimed_until=NULL
 WHERE order_id=p_id AND state='pending' AND claim_id=p_claim AND claimed_until>clock_timestamp();
 RETURN FOUND;
END;
$$;
REVOKE ALL ON cs_v2.checkout_snapshot FROM PUBLIC;
REVOKE ALL ON FUNCTION cs_v2.prepare_test_order(text,text,text), cs_v2.read_paid_test_snapshot(text), cs_v2.claim_test_delivery(text,text), cs_v2.finish_test_delivery(text,text,text) FROM PUBLIC;
COMMIT;
