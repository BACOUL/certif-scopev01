-- V2 reference migration, isolated review only. Do not apply to production yet.
-- PostgreSQL 16+, no dependencies, no public table or PDF access.
BEGIN;
CREATE SCHEMA cs_v2;
REVOKE ALL ON SCHEMA cs_v2 FROM PUBLIC;
CREATE TABLE cs_v2.orders (
  id text PRIMARY KEY CHECK (id ~ '^[A-Za-z0-9_-]{1,80}$'),
  checkout_session_id text UNIQUE NOT NULL CHECK (checkout_session_id ~ '^cs_test_[A-Za-z0-9_]{1,200}),
  sku text NOT NULL CHECK (sku = 'single'),
  amount_cents integer NOT NULL CHECK (amount_cents = 8900),
  currency text NOT NULL CHECK (currency = 'eur'),
  paid_at timestamptz NOT NULL,
  snapshot_sha256 text NOT NULL CHECK (snapshot_sha256 ~ '^[a-f0-9]{64}$')
);
CREATE TABLE cs_v2.reports (
  order_id text PRIMARY KEY REFERENCES cs_v2.orders(id),
  token text UNIQUE NOT NULL CHECK (token ~ '^[a-f0-9]{48}$'),
  reference text UNIQUE NOT NULL CHECK (reference ~ '^CS-TEST-[A-Z0-9-]{1,40}$'),
  company text NOT NULL CHECK (length(btrim(company)) BETWEEN 1 AND 200),
  siren text NOT NULL CHECK (siren ~ '^[0-9]{9}$'),
  period_start date NOT NULL,
  period_end date NOT NULL,
  issued_date date NOT NULL,
  status text NOT NULL DEFAULT 'valid' CHECK (status IN ('valid','replaced','revoked')),
  pdf bytea NOT NULL CHECK (octet_length(pdf) BETWEEN 5 AND 20971520 AND substring(pdf from 1 for 5) = decode('255044462d','hex')),
  pdf_sha256 text GENERATED ALWAYS AS (encode(sha256(pdf),'hex')) STORED,
  CHECK (period_start <= period_end AND period_end <= issued_date)
);
CREATE TABLE cs_v2.delivery (
  order_id text PRIMARY KEY REFERENCES cs_v2.reports(order_id),
  state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','sent')),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE cs_v2.status_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id text NOT NULL REFERENCES cs_v2.reports(order_id),
  old_status text NOT NULL,
  new_status text NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
-- Trusted server only. A row may be inserted into orders only after payment
-- verification and snapshot validation. Test checkout IDs only by design.
-- All writes for a report and its outbox commit or roll back together.
CREATE FUNCTION cs_v2.issue_test_report(
  p_order text,p_snapshot text,p_token text,p_reference text,p_company text,p_siren text,
  p_start date,p_end date,p_issued date,p_pdf bytea
) RETURNS TABLE(reference text,token text,pdf_sha256 text)
LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog, cs_v2 AS $$
DECLARE o cs_v2.orders%ROWTYPE; r cs_v2.reports%ROWTYPE;
BEGIN
  SELECT * INTO o FROM cs_v2.orders WHERE id=p_order FOR UPDATE;
  IF NOT FOUND OR o.snapshot_sha256 IS DISTINCT FROM p_snapshot THEN
    RAISE EXCEPTION 'ORDER_OR_SNAPSHOT_INVALID';
  END IF;
  SELECT * INTO r FROM cs_v2.reports WHERE order_id=p_order;
  IF NOT FOUND THEN
    INSERT INTO cs_v2.reports(order_id,token,reference,company,siren,period_start,period_end,issued_date,pdf)
    VALUES(p_order,p_token,p_reference,p_company,p_siren,p_start,p_end,p_issued,p_pdf)
    RETURNING * INTO r;
    INSERT INTO cs_v2.delivery(order_id) VALUES(p_order);
  END IF;
  -- Retry returns the committed immutable document, never a new PDF or token.
  RETURN QUERY SELECT r.reference,r.token,r.pdf_sha256;
END;
$$;
CREATE FUNCTION cs_v2.change_test_status(p_order text,p_status text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE old_value text;
BEGIN
  SELECT status INTO old_value FROM cs_v2.reports WHERE order_id=p_order FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'REPORT_NOT_FOUND'; END IF;
  IF p_status IS NULL OR p_status NOT IN ('replaced','revoked') THEN RAISE EXCEPTION 'INVALID_STATUS'; END IF;
  IF old_value=p_status THEN RETURN false; END IF;
  IF old_value='revoked' OR (old_value='replaced' AND p_status<>'revoked') THEN RAISE EXCEPTION 'INVALID_TRANSITION'; END IF;
  UPDATE cs_v2.reports SET status=p_status WHERE order_id=p_order;
  INSERT INTO cs_v2.status_history(order_id,old_status,new_status) VALUES(p_order,old_value,p_status);
  RETURN true;
END;
$$;
-- Narrow read-only interface: no table listing, order ID, PDF or activity data.
CREATE FUNCTION cs_v2.lookup_test_report(p_token text)
RETURNS TABLE(token text, reference text, company text, siren text, "periodStart" text, "periodEnd" text, "issuedDate" text, status text, "pdfSha256" text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,cs_v2 AS $$
  SELECT r.token,r.reference,r.company,r.siren,to_char(r.period_start,'YYYY-MM-DD'),
    to_char(r.period_end,'YYYY-MM-DD'),to_char(r.issued_date,'YYYY-MM-DD'),r.status,r.pdf_sha256
  FROM cs_v2.reports r WHERE p_token ~ '^[a-f0-9]{48}$' AND r.token=p_token;
$$;
REVOKE ALL ON ALL TABLES IN SCHEMA cs_v2 FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA cs_v2 FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA cs_v2 FROM PUBLIC;
-- Explicit role grants are environment-specific and must be applied by an admin.
COMMIT;
),
  sku text NOT NULL CHECK (sku = 'single'),
  amount_cents integer NOT NULL CHECK (amount_cents = 8900),
  currency text NOT NULL CHECK (currency = 'eur'),
  paid_at timestamptz NOT NULL,
  snapshot_sha256 text NOT NULL CHECK (snapshot_sha256 ~ '^[a-f0-9]{64}$')
);
CREATE TABLE cs_v2.reports (
  order_id text PRIMARY KEY REFERENCES cs_v2.orders(id),
  token text UNIQUE NOT NULL CHECK (token ~ '^[a-f0-9]{48}$'),
  reference text UNIQUE NOT NULL CHECK (reference ~ '^CS-TEST-[A-Z0-9-]{1,40}$'),
  company text NOT NULL CHECK (length(btrim(company)) BETWEEN 1 AND 200),
  siren text NOT NULL CHECK (siren ~ '^[0-9]{9}$'),
  period_start date NOT NULL,
  period_end date NOT NULL,
  issued_date date NOT NULL,
  status text NOT NULL DEFAULT 'valid' CHECK (status IN ('valid','replaced','revoked')),
  pdf bytea NOT NULL CHECK (octet_length(pdf) BETWEEN 5 AND 20971520 AND substring(pdf from 1 for 5) = decode('255044462d','hex')),
  pdf_sha256 text GENERATED ALWAYS AS (encode(sha256(pdf),'hex')) STORED,
  CHECK (period_start <= period_end AND period_end <= issued_date)
);
CREATE TABLE cs_v2.delivery (
  order_id text PRIMARY KEY REFERENCES cs_v2.reports(order_id),
  state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','sent')),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE cs_v2.status_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id text NOT NULL REFERENCES cs_v2.reports(order_id),
  old_status text NOT NULL,
  new_status text NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
-- Trusted server only. A row may be inserted into orders only after payment
-- verification and snapshot validation. Test checkout IDs only by design.
-- All writes for a report and its outbox commit or roll back together.
CREATE FUNCTION cs_v2.issue_test_report(
  p_order text,p_snapshot text,p_token text,p_reference text,p_company text,p_siren text,
  p_start date,p_end date,p_issued date,p_pdf bytea
) RETURNS TABLE(reference text,token text,pdf_sha256 text)
LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog, cs_v2 AS $$
DECLARE o cs_v2.orders%ROWTYPE; r cs_v2.reports%ROWTYPE;
BEGIN
  SELECT * INTO o FROM cs_v2.orders WHERE id=p_order FOR UPDATE;
  IF NOT FOUND OR o.snapshot_sha256 IS DISTINCT FROM p_snapshot THEN
    RAISE EXCEPTION 'ORDER_OR_SNAPSHOT_INVALID';
  END IF;
  SELECT * INTO r FROM cs_v2.reports WHERE order_id=p_order;
  IF NOT FOUND THEN
    INSERT INTO cs_v2.reports(order_id,token,reference,company,siren,period_start,period_end,issued_date,pdf)
    VALUES(p_order,p_token,p_reference,p_company,p_siren,p_start,p_end,p_issued,p_pdf)
    RETURNING * INTO r;
    INSERT INTO cs_v2.delivery(order_id) VALUES(p_order);
  END IF;
  -- Retry returns the committed immutable document, never a new PDF or token.
  RETURN QUERY SELECT r.reference,r.token,r.pdf_sha256;
END;
$$;
CREATE FUNCTION cs_v2.change_test_status(p_order text,p_status text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,cs_v2 AS $$
DECLARE old_value text;
BEGIN
  SELECT status INTO old_value FROM cs_v2.reports WHERE order_id=p_order FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'REPORT_NOT_FOUND'; END IF;
  IF p_status IS NULL OR p_status NOT IN ('replaced','revoked') THEN RAISE EXCEPTION 'INVALID_STATUS'; END IF;
  IF old_value=p_status THEN RETURN false; END IF;
  IF old_value='revoked' OR (old_value='replaced' AND p_status<>'revoked') THEN RAISE EXCEPTION 'INVALID_TRANSITION'; END IF;
  UPDATE cs_v2.reports SET status=p_status WHERE order_id=p_order;
  INSERT INTO cs_v2.status_history(order_id,old_status,new_status) VALUES(p_order,old_value,p_status);
  RETURN true;
END;
$$;
-- Narrow read-only interface: no table listing, order ID, PDF or activity data.
CREATE FUNCTION cs_v2.lookup_test_report(p_token text)
RETURNS TABLE(token text, reference text, company text, siren text, "periodStart" text, "periodEnd" text, "issuedDate" text, status text, "pdfSha256" text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog,cs_v2 AS $$
  SELECT r.token,r.reference,r.company,r.siren,to_char(r.period_start,'YYYY-MM-DD'),
    to_char(r.period_end,'YYYY-MM-DD'),to_char(r.issued_date,'YYYY-MM-DD'),r.status,r.pdf_sha256
  FROM cs_v2.reports r WHERE p_token ~ '^[a-f0-9]{48}$' AND r.token=p_token;
$$;
REVOKE ALL ON ALL TABLES IN SCHEMA cs_v2 FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA cs_v2 FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA cs_v2 FROM PUBLIC;
-- Explicit role grants are environment-specific and must be applied by an admin.
COMMIT;
