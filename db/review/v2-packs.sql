-- Isolated test schema for the three existing packs. No historical KV writes.
BEGIN;
CREATE TABLE cs_v2.pack_orders (
 id text PRIMARY KEY CHECK(id ~ '^[A-Za-z0-9_-]{1,80}$'),
 sku text NOT NULL CHECK(sku IN ('pack5','pack10','pack50')),
 amount_cents integer NOT NULL,
 credits integer NOT NULL,
 checkout_session_id text UNIQUE CHECK(checkout_session_id ~ '^cs_test_[A-Za-z0-9_]{1,200}$'),
 paid_at timestamptz,
 CHECK((sku='pack5' AND amount_cents=34900 AND credits=5) OR (sku='pack10' AND amount_cents=59000 AND credits=10) OR (sku='pack50' AND amount_cents=245000 AND credits=50))
);
CREATE TABLE cs_v2.pack_keys (
 key_digest text PRIMARY KEY CHECK(key_digest ~ '^[a-f0-9]{64}$'),
 pack_id text NOT NULL REFERENCES cs_v2.pack_orders(id),
 ordinal integer NOT NULL CHECK(ordinal BETWEEN 1 AND 50),
 redeemed_order text UNIQUE REFERENCES cs_v2.pending_checkout(id),
 redeemed_at timestamptz,
 UNIQUE(pack_id,ordinal),
 CHECK((redeemed_order IS NULL)=(redeemed_at IS NULL))
);
-- Credit-funded reports use the same paid-order/registry path, without pretending
-- a second Stripe charge took place. Existing single purchases stay unchanged.
ALTER TABLE cs_v2.orders ALTER COLUMN checkout_session_id DROP NOT NULL;
ALTER TABLE cs_v2.orders DROP CONSTRAINT orders_amount_cents_check;
ALTER TABLE cs_v2.orders ADD COLUMN pack_key_digest text UNIQUE REFERENCES cs_v2.pack_keys(key_digest);
ALTER TABLE cs_v2.orders ADD CONSTRAINT v2_order_funding_check CHECK(
 (checkout_session_id IS NOT NULL AND pack_key_digest IS NULL AND amount_cents=8900)
 OR (checkout_session_id IS NULL AND pack_key_digest IS NOT NULL AND amount_cents=0)
);
-- Prevent binding a new single checkout after a voucher has funded its order.
CREATE OR REPLACE FUNCTION cs_v2.bind_test_checkout(p_id text,p_session text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE existing text;
BEGIN
 SELECT checkout_session_id INTO existing FROM cs_v2.pending_checkout WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'PENDING_ORDER_NOT_FOUND'; END IF;
 IF p_session IS NULL OR p_session !~ '^cs_test_[A-Za-z0-9_]{1,200}$' THEN RAISE EXCEPTION 'INVALID_TEST_SESSION'; END IF;
 IF EXISTS(SELECT 1 FROM cs_v2.orders WHERE id=p_id AND pack_key_digest IS NOT NULL) THEN RAISE EXCEPTION 'ORDER_ALREADY_FUNDED'; END IF;
 IF existing IS NOT NULL AND existing<>p_session THEN RAISE EXCEPTION 'SESSION_ALREADY_BOUND'; END IF;
 IF existing=p_session THEN RETURN false; END IF;
 UPDATE cs_v2.pending_checkout SET checkout_session_id=p_session WHERE id=p_id;
 RETURN true;
END;
$$;
CREATE FUNCTION cs_v2.bind_test_pack(p_id text,p_session text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE p cs_v2.pack_orders%ROWTYPE;
BEGIN
 SELECT * INTO p FROM cs_v2.pack_orders WHERE id=p_id FOR UPDATE;
 IF NOT FOUND OR p_session IS NULL OR p_session !~ '^cs_test_[A-Za-z0-9_]{1,200}$' THEN RAISE EXCEPTION 'PACK_SESSION_INVALID'; END IF;
 IF p.checkout_session_id IS NOT NULL AND p.checkout_session_id<>p_session THEN RAISE EXCEPTION 'PACK_SESSION_CONFLICT'; END IF;
 IF p.checkout_session_id=p_session THEN RETURN false; END IF;
 UPDATE cs_v2.pack_orders SET checkout_session_id=p_session WHERE id=p_id;
 RETURN true;
END;
$$;
-- Only called by the trusted server after verifying the Stripe event.
-- All pack entitlements are issued atomically; identical retry returns false.
CREATE FUNCTION cs_v2.activate_test_pack(p_id text,p_session text,p_sku text,p_amount integer,p_digests text[])
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE p cs_v2.pack_orders%ROWTYPE;
BEGIN
 SELECT * INTO p FROM cs_v2.pack_orders WHERE id=p_id FOR UPDATE;
 IF NOT FOUND OR p.checkout_session_id IS NULL OR p.checkout_session_id IS DISTINCT FROM p_session
 OR p.sku IS DISTINCT FROM p_sku OR p.amount_cents IS DISTINCT FROM p_amount
 OR cardinality(p_digests) IS DISTINCT FROM p.credits
 OR EXISTS(SELECT 1 FROM unnest(p_digests) d WHERE d IS NULL OR d !~ '^[a-f0-9]{64}$')
 OR (SELECT count(DISTINCT d) FROM unnest(p_digests) d)<>p.credits THEN RAISE EXCEPTION 'PACK_BINDING_INVALID'; END IF;
 IF p.paid_at IS NOT NULL THEN
  IF (SELECT array_agg(k.key_digest ORDER BY k.ordinal) FROM cs_v2.pack_keys k WHERE k.pack_id=p_id) IS DISTINCT FROM p_digests THEN RAISE EXCEPTION 'PACK_KEYS_CONFLICT'; END IF;
  RETURN false;
 END IF;
 INSERT INTO cs_v2.pack_keys(key_digest,pack_id,ordinal)
 SELECT d,p_id,ord::integer FROM unnest(p_digests) WITH ORDINALITY AS u(d,ord);
 UPDATE cs_v2.pack_orders SET paid_at=clock_timestamp() WHERE id=p_id;
 RETURN true;
END;
$$;
CREATE FUNCTION cs_v2.redeem_test_pack_key(p_digest text,p_order text,p_snapshot text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE k cs_v2.pack_keys%ROWTYPE; o cs_v2.pending_checkout%ROWTYPE;
BEGIN
 SELECT * INTO o FROM cs_v2.pending_checkout WHERE id=p_order FOR UPDATE;
 IF NOT FOUND OR o.checkout_session_id IS NOT NULL OR o.snapshot_sha256 IS DISTINCT FROM p_snapshot
 OR NOT EXISTS(SELECT 1 FROM cs_v2.checkout_snapshot s WHERE s.order_id=p_order AND s.sha256=p_snapshot) THEN RAISE EXCEPTION 'REDEMPTION_ORDER_INVALID'; END IF;
 SELECT * INTO k FROM cs_v2.pack_keys WHERE key_digest=p_digest FOR UPDATE;
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM cs_v2.pack_orders p WHERE p.id=k.pack_id AND p.paid_at IS NOT NULL) THEN RAISE EXCEPTION 'CREDIT_NOT_FOUND'; END IF;
 IF k.redeemed_order=p_order THEN
   IF NOT EXISTS(SELECT 1 FROM cs_v2.orders r WHERE r.id=p_order AND r.pack_key_digest=p_digest AND r.snapshot_sha256=p_snapshot) THEN RAISE EXCEPTION 'CREDIT_INCONSISTENT'; END IF;
   RETURN false;
 END IF;
 IF k.redeemed_order IS NOT NULL THEN RAISE EXCEPTION 'CREDIT_USED'; END IF;
 IF EXISTS(SELECT 1 FROM cs_v2.orders r WHERE r.id=p_order) THEN RAISE EXCEPTION 'ORDER_ALREADY_FUNDED'; END IF;
 UPDATE cs_v2.pack_keys SET redeemed_order=p_order,redeemed_at=clock_timestamp() WHERE key_digest=p_digest;
 INSERT INTO cs_v2.orders(id,checkout_session_id,sku,amount_cents,currency,paid_at,snapshot_sha256,pack_key_digest)
 VALUES(p_order,NULL,'single',0,'eur',clock_timestamp(),p_snapshot,p_digest);
 RETURN true;
END;
$$;
REVOKE ALL ON cs_v2.pack_orders,cs_v2.pack_keys FROM PUBLIC;
REVOKE ALL ON FUNCTION cs_v2.bind_test_pack(text,text),cs_v2.activate_test_pack(text,text,text,integer,text[]),cs_v2.redeem_test_pack_key(text,text,text) FROM PUBLIC;
COMMIT;
 THEN RAISE EXCEPTION 'INVALID_TEST_SESSION'; END IF;
 IF EXISTS(SELECT 1 FROM cs_v2.orders WHERE id=p_id AND pack_key_digest IS NOT NULL) THEN RAISE EXCEPTION 'ORDER_ALREADY_FUNDED'; END IF;
 IF existing IS NOT NULL AND existing<>p_session THEN RAISE EXCEPTION 'SESSION_ALREADY_BOUND'; END IF;
 IF existing=p_session THEN RETURN false; END IF;
 UPDATE cs_v2.pending_checkout SET checkout_session_id=p_session WHERE id=p_id;
 RETURN true;
END;
$;
CREATE FUNCTION cs_v2.bind_test_pack(p_id text,p_session text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE p cs_v2.pack_orders%ROWTYPE;
BEGIN
 SELECT * INTO p FROM cs_v2.pack_orders WHERE id=p_id FOR UPDATE;
 IF NOT FOUND OR p_session IS NULL OR p_session !~ '^cs_test_[A-Za-z0-9_]{1,200}$' THEN RAISE EXCEPTION 'PACK_SESSION_INVALID'; END IF;
 IF p.checkout_session_id IS NOT NULL AND p.checkout_session_id<>p_session THEN RAISE EXCEPTION 'PACK_SESSION_CONFLICT'; END IF;
 IF p.checkout_session_id=p_session THEN RETURN false; END IF;
 UPDATE cs_v2.pack_orders SET checkout_session_id=p_session WHERE id=p_id;
 RETURN true;
END;
$$;
-- Only called by the trusted server after verifying the Stripe event.
-- All pack entitlements are issued atomically; identical retry returns false.
CREATE FUNCTION cs_v2.activate_test_pack(p_id text,p_session text,p_sku text,p_amount integer,p_digests text[])
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE p cs_v2.pack_orders%ROWTYPE;
BEGIN
 SELECT * INTO p FROM cs_v2.pack_orders WHERE id=p_id FOR UPDATE;
 IF NOT FOUND OR p.checkout_session_id IS NULL OR p.checkout_session_id IS DISTINCT FROM p_session
 OR p.sku IS DISTINCT FROM p_sku OR p.amount_cents IS DISTINCT FROM p_amount
 OR cardinality(p_digests) IS DISTINCT FROM p.credits
 OR EXISTS(SELECT 1 FROM unnest(p_digests) d WHERE d IS NULL OR d !~ '^[a-f0-9]{64}$')
 OR (SELECT count(DISTINCT d) FROM unnest(p_digests) d)<>p.credits THEN RAISE EXCEPTION 'PACK_BINDING_INVALID'; END IF;
 IF p.paid_at IS NOT NULL THEN
  IF (SELECT array_agg(k.key_digest ORDER BY k.ordinal) FROM cs_v2.pack_keys k WHERE k.pack_id=p_id) IS DISTINCT FROM p_digests THEN RAISE EXCEPTION 'PACK_KEYS_CONFLICT'; END IF;
  RETURN false;
 END IF;
 INSERT INTO cs_v2.pack_keys(key_digest,pack_id,ordinal)
 SELECT d,p_id,ord::integer FROM unnest(p_digests) WITH ORDINALITY AS u(d,ord);
 UPDATE cs_v2.pack_orders SET paid_at=clock_timestamp() WHERE id=p_id;
 RETURN true;
END;
$$;
CREATE FUNCTION cs_v2.redeem_test_pack_key(p_digest text,p_order text,p_snapshot text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE k cs_v2.pack_keys%ROWTYPE; o cs_v2.pending_checkout%ROWTYPE;
BEGIN
 SELECT * INTO o FROM cs_v2.pending_checkout WHERE id=p_order FOR UPDATE;
 IF NOT FOUND OR o.checkout_session_id IS NOT NULL OR o.snapshot_sha256 IS DISTINCT FROM p_snapshot
 OR NOT EXISTS(SELECT 1 FROM cs_v2.checkout_snapshot s WHERE s.order_id=p_order AND s.sha256=p_snapshot) THEN RAISE EXCEPTION 'REDEMPTION_ORDER_INVALID'; END IF;
 SELECT * INTO k FROM cs_v2.pack_keys WHERE key_digest=p_digest FOR UPDATE;
 IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM cs_v2.pack_orders p WHERE p.id=k.pack_id AND p.paid_at IS NOT NULL) THEN RAISE EXCEPTION 'CREDIT_NOT_FOUND'; END IF;
 IF k.redeemed_order=p_order THEN
   IF NOT EXISTS(SELECT 1 FROM cs_v2.orders r WHERE r.id=p_order AND r.pack_key_digest=p_digest AND r.snapshot_sha256=p_snapshot) THEN RAISE EXCEPTION 'CREDIT_INCONSISTENT'; END IF;
   RETURN false;
 END IF;
 IF k.redeemed_order IS NOT NULL THEN RAISE EXCEPTION 'CREDIT_USED'; END IF;
 IF EXISTS(SELECT 1 FROM cs_v2.orders r WHERE r.id=p_order) THEN RAISE EXCEPTION 'ORDER_ALREADY_FUNDED'; END IF;
 UPDATE cs_v2.pack_keys SET redeemed_order=p_order,redeemed_at=clock_timestamp() WHERE key_digest=p_digest;
 INSERT INTO cs_v2.orders(id,checkout_session_id,sku,amount_cents,currency,paid_at,snapshot_sha256,pack_key_digest)
 VALUES(p_order,NULL,'single',0,'eur',clock_timestamp(),p_snapshot,p_digest);
 RETURN true;
END;
$$;
REVOKE ALL ON cs_v2.pack_orders,cs_v2.pack_keys FROM PUBLIC;
REVOKE ALL ON FUNCTION cs_v2.bind_test_pack(text,text),cs_v2.activate_test_pack(text,text,text,integer,text[]),cs_v2.redeem_test_pack_key(text,text,text) FROM PUBLIC;
COMMIT;
