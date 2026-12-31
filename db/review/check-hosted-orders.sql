-- Run after the hosted-order migration in the dedicated synthetic database.
-- The caller encloses this file in a transaction and rolls all fixture rows back.
INSERT INTO cs_v2.hosted_order_access(singleton,token_sha256)
VALUES(true,encode(sha256(convert_to(repeat('e',64),'UTF8')),'hex'))
ON CONFLICT(singleton) DO UPDATE SET token_sha256=EXCLUDED.token_sha256;
SET LOCAL ROLE anon;
DO $check$
DECLARE
  order_id text := repeat('a',48);
  token text := repeat('b',48);
  claim text := repeat('c',48);
  session text := 'cs_test_isolated_hosted_order';
  body text := '{"record":{"calculation":{"assessment":{"identifier":"TEST-ONLY","locale":"fr"}}}}';
  digest text := encode(sha256(convert_to(body,'UTF8')),'hex');
  pdf text := encode(convert_to('%PDF-1.4 '||repeat('x',2492),'UTF8'),'hex');
BEGIN
  BEGIN
    PERFORM public.cs_review_orders('pending',ARRAY[order_id]);
    RAISE EXCEPTION 'Missing token accepted';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  PERFORM set_config('request.headers',jsonb_build_object('x-cs-registry-orders',repeat('e',64))::text,true);
  BEGIN
    PERFORM public.cs_review_orders('prepare',ARRAY[order_id,'{}',encode(sha256(convert_to('{}','UTF8')),'hex')]);
    RAISE EXCEPTION 'Nonfixture accepted';
  EXCEPTION WHEN invalid_parameter_value THEN NULL;
  END;
  IF public.cs_review_orders('prepare',ARRAY[order_id,body,digest]) <> '[{"changed":true}]' THEN RAISE EXCEPTION 'Prepare failed'; END IF;
  IF public.cs_review_orders('prepare',ARRAY[order_id,body,digest]) <> '[{"changed":false}]' THEN RAISE EXCEPTION 'Prepare retry failed'; END IF;
  IF public.cs_review_orders('paid_snapshot',ARRAY[order_id]) <> '[]' THEN RAISE EXCEPTION 'Unpaid snapshot read'; END IF;
  IF public.cs_review_orders('confirmed',ARRAY[order_id]) <> '[]' THEN RAISE EXCEPTION 'Premature receipt'; END IF;
  BEGIN
    PERFORM public.cs_review_orders('reserve_render',ARRAY[order_id,digest,token]);
    RAISE EXCEPTION 'Unpaid reservation accepted';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'ORDER_OR_SNAPSHOT_INVALID' THEN RAISE; END IF;
  END;
  IF public.cs_review_orders('bind',ARRAY[order_id,session]) <> '[{"changed":true}]' THEN RAISE EXCEPTION 'Bind failed'; END IF;
  IF public.cs_review_orders('paid',ARRAY[order_id,session,digest]) <> '[{"changed":true}]' THEN RAISE EXCEPTION 'Payment record failed'; END IF;
  IF public.cs_review_orders('paid_snapshot',ARRAY[order_id])->0->>'body' IS DISTINCT FROM body THEN RAISE EXCEPTION 'Paid snapshot mismatch'; END IF;
  IF public.cs_review_orders('confirmed',ARRAY[order_id])->0->>'id' IS DISTINCT FROM order_id THEN RAISE EXCEPTION 'Missing receipt'; END IF;
  BEGIN
    PERFORM public.cs_review_orders('reserve_render',ARRAY[order_id,repeat('0',64),token]);
    RAISE EXCEPTION 'Mismatched snapshot accepted';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'ORDER_OR_SNAPSHOT_INVALID' THEN RAISE; END IF;
  END;
  IF public.cs_review_orders('reserve_render',ARRAY[order_id,digest,token]) <> '[{"state":"reserved"}]' THEN RAISE EXCEPTION 'Reservation failed'; END IF;
  IF public.cs_review_orders('release_render',ARRAY[order_id,claim]) <> '[{"changed":false}]' THEN RAISE EXCEPTION 'Foreign release'; END IF;
  IF public.cs_review_orders('reserve_render',ARRAY[order_id,digest,claim]) <> '[{"state":"busy"}]' THEN RAISE EXCEPTION 'Concurrent reservation'; END IF;
  BEGIN
    PERFORM public.cs_review_orders('issue',ARRAY[order_id,digest,claim,'CS-TEST-HOSTED-RPC','Entreprise fictive','000000000','2025-01-01','2025-12-31','2026-12-03',pdf]);
    RAISE EXCEPTION 'Foreign issue accepted';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM <> 'RENDER_RESERVATION_REQUIRED' THEN RAISE; END IF;
  END;
  IF public.cs_review_orders('issue',ARRAY[order_id,digest,token,'CS-TEST-HOSTED-RPC','Entreprise fictive','000000000','2025-01-01','2025-12-31','2026-12-03',pdf])->0->>'token' IS DISTINCT FROM token THEN RAISE EXCEPTION 'Issue failed'; END IF;
  IF public.cs_review_orders('reserve_render',ARRAY[order_id,digest,claim]) <> '[{"state":"issued"}]' THEN RAISE EXCEPTION 'Duplicate render'; END IF;
  IF public.cs_review_orders('lookup',ARRAY[token])->0->>'reference' IS DISTINCT FROM 'CS-TEST-HOSTED-RPC' THEN RAISE EXCEPTION 'QR lookup failed'; END IF;
  IF public.cs_review_orders('lookup',ARRAY[repeat('f',48)]) <> '[]' THEN RAISE EXCEPTION 'Unknown QR lookup failed'; END IF;
  IF public.cs_review_orders('report',ARRAY[order_id])->0->>'pdf_base64' IS NULL THEN RAISE EXCEPTION 'PDF read failed'; END IF;
  IF (public.cs_review_orders('claim',ARRAY[order_id,claim])->0->>'attempts')::int IS DISTINCT FROM 1 THEN RAISE EXCEPTION 'Claim failed'; END IF;
  IF public.cs_review_orders('finish',ARRAY[order_id,claim,'sandbox-proof']) <> '[{"changed":true}]' THEN RAISE EXCEPTION 'Finish failed'; END IF;
  IF public.cs_review_orders('claim',ARRAY[order_id,claim]) <> '[]' THEN RAISE EXCEPTION 'Duplicate claim accepted'; END IF;
END;
$check$;
RESET ROLE;
