-- Isolated Certif-Scope test registry only. No live data and no application rows exposed.
BEGIN;
CREATE TABLE cs_v2.hosted_health_access (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  token_sha256 text NOT NULL CHECK (token_sha256 ~ '^[0-9a-f]{64}$')
);
REVOKE ALL ON cs_v2.hosted_health_access FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.cs_review_registry_ready()
RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $health$
DECLARE
  supplied text := COALESCE(pg_catalog.current_setting('request.headers', true), '{}')::jsonb
    ->> 'x-cs-registry-health';
BEGIN
  IF supplied IS NULL OR supplied !~ '^[0-9a-f]{64}$' OR NOT EXISTS (
    SELECT 1 FROM cs_v2.hosted_health_access a
    WHERE a.token_sha256 = pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(supplied, 'UTF8')), 'hex')
  ) THEN
    RAISE EXCEPTION 'Registry access denied' USING ERRCODE = '42501';
  END IF;
  RETURN pg_catalog.to_regclass('cs_v2.checkout_snapshot') IS NOT NULL
    AND pg_catalog.to_regclass('cs_v2.reports') IS NOT NULL
    AND pg_catalog.to_regclass('cs_v2.delivery') IS NOT NULL
    AND pg_catalog.to_regprocedure('cs_v2.finish_test_delivery(text,text,text)') IS NOT NULL;
END;
$health$;

REVOKE ALL ON FUNCTION public.cs_review_registry_ready() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cs_review_registry_ready() TO anon;
COMMIT;
