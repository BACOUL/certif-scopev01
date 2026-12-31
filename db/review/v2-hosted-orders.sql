-- Dedicated synthetic Stripe sandbox only. Orders are not exposed to the site.
-- Reapply on an existing review DB while the trial is closed. Keep the token,
-- orders and issued files. The hosted app and RPC must be upgraded together.
BEGIN;
CREATE TABLE IF NOT EXISTS cs_v2.hosted_order_access (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  token_sha256 text NOT NULL CHECK (token_sha256 ~ '^[0-9a-f]{64}$')
);
REVOKE ALL ON cs_v2.hosted_order_access FROM PUBLIC, anon, authenticated;

-- One short reservation across workers. Never hold a transaction during a
-- network render. The fresh QR token fences stale workers at commit.
CREATE TABLE IF NOT EXISTS cs_v2.render_claim (
  order_id text PRIMARY KEY REFERENCES cs_v2.orders(id),
  token text NOT NULL CHECK (token ~ '^[a-f0-9]{48}$'),
  expires_at timestamptz NOT NULL
);
REVOKE ALL ON cs_v2.render_claim FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.cs_review_orders(operation text, parameters text[])
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $orders$
DECLARE
  supplied text := COALESCE(pg_catalog.current_setting('request.headers',true),'{}')::jsonb ->> 'x-cs-registry-orders';
  argument_count integer;
  result jsonb;
BEGIN
  IF supplied IS NULL OR supplied !~ '^[0-9a-f]{64}$' OR NOT EXISTS (
    SELECT 1 FROM cs_v2.hosted_order_access a
    WHERE a.token_sha256 = pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(supplied,'UTF8')),'hex')
  ) THEN
    RAISE EXCEPTION 'Registry access denied' USING ERRCODE='42501';
  END IF;
  argument_count := CASE operation
    WHEN 'pending' THEN 1 WHEN 'prepare' THEN 3 WHEN 'snapshot' THEN 1
    WHEN 'bind' THEN 2 WHEN 'paid' THEN 3 WHEN 'paid_snapshot' THEN 1
    WHEN 'confirmed' THEN 1 WHEN 'progress' THEN 1 WHEN 'reserve_render' THEN 3 WHEN 'release_render' THEN 2
    WHEN 'report' THEN 1 WHEN 'issue' THEN 10 WHEN 'claim' THEN 2
    WHEN 'finish' THEN 3 WHEN 'delivery' THEN 1 WHEN 'lookup' THEN 1 ELSE 0 END;
  IF argument_count=0 OR parameters IS NULL OR pg_catalog.cardinality(parameters)<>argument_count
    OR pg_catalog.array_ndims(parameters)<>1 OR pg_catalog.array_lower(parameters,1)<>1
    OR pg_catalog.array_position(parameters,NULL) IS NOT NULL
    OR parameters[1] !~ '^[0-9a-f]{48}$' THEN
    RAISE EXCEPTION 'INVALID_REVIEW_ORDER_REQUEST' USING ERRCODE='22023';
  END IF;
  CASE operation
    WHEN 'pending' THEN
      SELECT pg_catalog.jsonb_agg(r) INTO result FROM (
        SELECT id,snapshot_sha256,checkout_session_id FROM cs_v2.pending_checkout WHERE id=parameters[1]
      ) r;
    WHEN 'prepare' THEN
      IF pg_catalog.octet_length(parameters[2]) NOT BETWEEN 1 AND 524288
         OR parameters[2]::jsonb#>>'{record,calculation,assessment,identifier}' IS DISTINCT FROM 'TEST-ONLY'
         OR parameters[2]::jsonb#>>'{record,calculation,assessment,locale}' IS DISTINCT FROM 'fr' THEN
        RAISE EXCEPTION 'FICTIONAL_FIXTURE_REQUIRED' USING ERRCODE='22023';
      END IF;
      result := pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('changed',
        cs_v2.prepare_test_order(parameters[1],parameters[2],parameters[3])));
    WHEN 'snapshot' THEN
      SELECT pg_catalog.jsonb_agg(r) INTO result FROM (
        SELECT body,sha256 FROM cs_v2.checkout_snapshot WHERE order_id=parameters[1]
      ) r;
    WHEN 'bind' THEN
      result := pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('changed',
        cs_v2.bind_test_checkout(parameters[1],parameters[2])));
    WHEN 'paid' THEN
      result := pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('changed',
        cs_v2.record_test_payment(parameters[1],parameters[2],parameters[3])));
    WHEN 'paid_snapshot' THEN
      SELECT pg_catalog.jsonb_agg(r) INTO result FROM cs_v2.read_paid_test_snapshot(parameters[1]) r;
    WHEN 'confirmed' THEN
      SELECT pg_catalog.jsonb_agg(r) INTO result FROM (
        SELECT o.id FROM cs_v2.orders o JOIN cs_v2.pending_checkout p ON p.id=o.id
        WHERE o.id=parameters[1] AND o.checkout_session_id=p.checkout_session_id
          AND o.snapshot_sha256=p.snapshot_sha256 AND o.sku='single'
          AND o.amount_cents=8900 AND o.currency='eur'
      ) r;
    WHEN 'progress' THEN
      -- One consistent read, no payment lookup, render, lease or personal fields.
      -- No receipt can simply mean the signed notification has not arrived yet.
      SELECT pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('state',
        CASE
          WHEN p.checkout_session_id IS NULL THEN 'missing'
          WHEN o.id IS NULL THEN 'waiting'
          WHEN o.checkout_session_id IS DISTINCT FROM p.checkout_session_id
            OR o.snapshot_sha256 IS DISTINCT FROM p.snapshot_sha256
            OR o.sku<>'single' OR o.amount_cents<>8900 OR o.currency<>'eur' THEN 'unavailable'
          WHEN r.order_id IS NOT NULL THEN
            CASE WHEN r.status='valid' AND d.state IN ('sent','pending')
              AND r.reference='CS-TEST-'||pg_catalog.upper(pg_catalog.left(o.id,24))
              THEN 'ready' ELSE 'unavailable' END
          WHEN c.expires_at>pg_catalog.clock_timestamp() THEN 'preparing'
          ELSE 'confirmed'
        END)) INTO result
      FROM cs_v2.pending_checkout p
      LEFT JOIN cs_v2.orders o ON o.id=p.id
      LEFT JOIN cs_v2.reports r ON r.order_id=p.id
      LEFT JOIN cs_v2.delivery d ON d.order_id=p.id
      LEFT JOIN cs_v2.render_claim c ON c.order_id=p.id
      WHERE p.id=parameters[1];
      RETURN COALESCE(result,'[{"state":"missing"}]'::jsonb);
    WHEN 'reserve_render' THEN
      PERFORM 1 FROM cs_v2.orders o JOIN cs_v2.pending_checkout p ON p.id=o.id
        WHERE o.id=parameters[1] AND o.checkout_session_id=p.checkout_session_id
          AND o.snapshot_sha256=p.snapshot_sha256 AND o.snapshot_sha256=parameters[2]
          AND o.sku='single' AND o.amount_cents=8900 AND o.currency='eur'
        FOR UPDATE OF o;
      IF NOT FOUND OR parameters[3] !~ '^[a-f0-9]{48}$' THEN
        RAISE EXCEPTION 'ORDER_OR_SNAPSHOT_INVALID';
      END IF;
      IF EXISTS (SELECT 1 FROM cs_v2.reports WHERE order_id=parameters[1]) THEN
        RETURN '[{"state":"issued"}]'::jsonb;
      END IF;
      INSERT INTO cs_v2.render_claim AS c(order_id,token,expires_at)
        VALUES(parameters[1],parameters[3],pg_catalog.clock_timestamp()+interval '90 seconds')
        ON CONFLICT (order_id) DO UPDATE SET token=excluded.token,expires_at=excluded.expires_at
        WHERE c.expires_at<=pg_catalog.clock_timestamp();
      IF NOT FOUND THEN RETURN '[{"state":"busy"}]'::jsonb; END IF;
      RETURN '[{"state":"reserved"}]'::jsonb;
    WHEN 'release_render' THEN
      DELETE FROM cs_v2.render_claim WHERE order_id=parameters[1] AND token=parameters[2];
      RETURN pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('changed',FOUND));
    WHEN 'report' THEN
      SELECT pg_catalog.jsonb_agg(r) INTO result FROM (
        SELECT reference,token,pg_catalog.encode(pdf,'base64') AS pdf_base64,pdf_sha256
        FROM cs_v2.reports WHERE order_id=parameters[1]
      ) r;
    WHEN 'issue' THEN
      IF pg_catalog.octet_length(parameters[10]) NOT BETWEEN 5000 AND 4194304
         OR parameters[6] <> '000000000' THEN
        RAISE EXCEPTION 'INVALID_REVIEW_PDF' USING ERRCODE='22023';
      END IF;
      PERFORM 1 FROM cs_v2.orders WHERE id=parameters[1] FOR UPDATE;
      DELETE FROM cs_v2.render_claim
        WHERE order_id=parameters[1] AND token=parameters[3] AND expires_at>pg_catalog.clock_timestamp();
      IF NOT FOUND AND NOT EXISTS (SELECT 1 FROM cs_v2.reports WHERE order_id=parameters[1]) THEN
        RAISE EXCEPTION 'RENDER_RESERVATION_REQUIRED';
      END IF;
      SELECT pg_catalog.jsonb_agg(r) INTO result FROM cs_v2.issue_test_report(
        parameters[1],parameters[2],parameters[3],parameters[4],parameters[5],parameters[6],
        parameters[7]::date,parameters[8]::date,parameters[9]::date,pg_catalog.decode(parameters[10],'hex')
      ) r;
    WHEN 'claim' THEN
      SELECT pg_catalog.jsonb_agg(r) INTO result FROM (
        SELECT reference,pg_catalog.encode(pdf,'base64') AS pdf_base64,pdf_sha256,attempts
        FROM cs_v2.claim_test_delivery(parameters[1],parameters[2])
      ) r;
    WHEN 'finish' THEN
      result := pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('changed',
        cs_v2.finish_test_delivery(parameters[1],parameters[2],parameters[3])));
    WHEN 'lookup' THEN
      SELECT pg_catalog.jsonb_agg(r) INTO result FROM cs_v2.lookup_test_report(parameters[1]) r
        WHERE r.reference LIKE 'CS-TEST-%' AND r.siren='000000000';
    WHEN 'delivery' THEN
      SELECT pg_catalog.jsonb_agg(r) INTO result FROM (
        SELECT state FROM cs_v2.delivery WHERE order_id=parameters[1]
      ) r;
  END CASE;
  RETURN COALESCE(result,'[]'::jsonb);
END;
$orders$;

REVOKE ALL ON FUNCTION public.cs_review_orders(text,text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cs_review_orders(text,text[]) TO anon;
COMMIT;
