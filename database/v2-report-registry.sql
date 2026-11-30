-- V2 registry: isolated database, no changes to historical Cloudflare KV.
-- Apply only to a dedicated D1 database after approval. No customer data here.
CREATE TABLE IF NOT EXISTS v2_reports (
  token TEXT PRIMARY KEY NOT NULL CHECK(length(token)=48 AND token NOT GLOB '*[^0-9a-f]*'),
  order_id TEXT NOT NULL UNIQUE CHECK(length(order_id) BETWEEN 1 AND 80),
  reference TEXT NOT NULL UNIQUE CHECK(length(reference) BETWEEN 1 AND 48),
  company TEXT NOT NULL CHECK(length(trim(company)) BETWEEN 1 AND 200),
  siren TEXT NOT NULL CHECK(length(siren)=9 AND siren NOT GLOB '*[^0-9]*'),
  period_start TEXT NOT NULL,
  period_end TEXT NOT NULL CHECK(period_end>=period_start),
  issued_date TEXT NOT NULL CHECK(issued_date>=period_end),
  status TEXT NOT NULL DEFAULT 'valid' CHECK(status IN ('valid','replaced','revoked')),
  pdf_sha256 TEXT NOT NULL CHECK(length(pdf_sha256)=64 AND pdf_sha256 NOT GLOB '*[^0-9a-f]*'),
  replaced_by TEXT REFERENCES v2_reports(token),
  CHECK((status='replaced' AND replaced_by IS NOT NULL AND replaced_by<>token)
        OR (status IN ('valid','revoked') AND replaced_by IS NULL))
);
CREATE TRIGGER IF NOT EXISTS v2_report_immutable
BEFORE UPDATE ON v2_reports
WHEN OLD.token<>NEW.token OR OLD.order_id<>NEW.order_id OR OLD.reference<>NEW.reference
 OR OLD.company<>NEW.company OR OLD.siren<>NEW.siren OR OLD.period_start<>NEW.period_start
 OR OLD.period_end<>NEW.period_end OR OLD.issued_date<>NEW.issued_date OR OLD.pdf_sha256<>NEW.pdf_sha256
 OR (OLD.status<>'valid' AND (OLD.status<>NEW.status OR OLD.replaced_by IS NOT NEW.replaced_by))
BEGIN SELECT RAISE(ABORT,'IMMUTABLE_REPORT'); END;
