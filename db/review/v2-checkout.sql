-- Test-only extension to the existing PostgreSQL review migration.
-- Preserves legacy and V2 paid-order tables. Never apply to production as-is.
BEGIN;
CREATE TABLE cs_v2.pending_checkout (
 id text PRIMARY KEY CHECK(id ~ '^[A-Za-z0-9_-]{1,80}$'),
 snapshot_sha256 text NOT NULL CHECK(snapshot_sha256 ~ '^[a-f0-9]{64}$'),
 checkout_session_id text UNIQUE CHECK(checkout_session_id ~ '^cs_test_[A-Za-z0-9_]{1,200}$'),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE FUNCTION cs_v2.bind_test_checkout(p_id text,p_session text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE existing text;
BEGIN
 SELECT checkout_session_id INTO existing FROM cs_v2.pending_checkout WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'PENDING_ORDER_NOT_FOUND'; END IF;
 IF p_session IS NULL OR p_session !~ '^cs_test_[A-Za-z0-9_]{1,200}$' THEN RAISE EXCEPTION 'INVALID_TEST_SESSION'; END IF;
 IF existing IS NOT NULL AND existing<>p_session THEN RAISE EXCEPTION 'SESSION_ALREADY_BOUND'; END IF;
 IF existing=p_session THEN RETURN false; END IF;
 UPDATE cs_v2.pending_checkout SET checkout_session_id=p_session WHERE id=p_id;
 RETURN true;
END;
$$;
-- Trusted server calls this only after Stripe signature + full session check.
-- The locked row binds the session and the immutable calculation digest.
CREATE FUNCTION cs_v2.record_test_payment(p_id text,p_session text,p_snapshot text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE p cs_v2.pending_checkout%ROWTYPE; saved cs_v2.orders%ROWTYPE;
BEGIN
 SELECT * INTO p FROM cs_v2.pending_checkout WHERE id=p_id FOR UPDATE;
 IF NOT FOUND OR p.checkout_session_id IS NULL OR p.checkout_session_id IS DISTINCT FROM p_session OR p.snapshot_sha256 IS DISTINCT FROM p_snapshot THEN
  RAISE EXCEPTION 'ORDER_BINDING_INVALID';
 END IF;
 SELECT * INTO saved FROM cs_v2.orders WHERE id=p_id;
 IF FOUND THEN
  IF saved.checkout_session_id IS DISTINCT FROM p_session OR saved.snapshot_sha256 IS DISTINCT FROM p_snapshot THEN RAISE EXCEPTION 'PAID_ORDER_CONFLICT'; END IF;
  RETURN false;
 END IF;
 INSERT INTO cs_v2.orders(id,checkout_session_id,sku,amount_cents,currency,paid_at,snapshot_sha256)
 VALUES(p_id,p_session,'single',8900,'eur',clock_timestamp(),p_snapshot);
 RETURN true;
END;
$$;
REVOKE ALL ON cs_v2.pending_checkout FROM PUBLIC;
REVOKE ALL ON FUNCTION cs_v2.bind_test_checkout(text,text), cs_v2.record_test_payment(text,text,text) FROM PUBLIC;
COMMIT;
