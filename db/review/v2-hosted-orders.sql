-- Dedicated synthetic Stripe sandbox only. Orders are not exposed to the site.
BEGIN;
CREATE TABLE cs_v2.hosted_order_access (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  token_sha256 text NOT NULL CHECK (token_sha256 ~ '^[0-9a-f]{64}$')
);
REVOKE ALL ON cs_v2.hosted_order_access FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.cs_review_orders(operation text, parameters text[])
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
