import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export type ReportStatus = "valid" | "replaced" | "revoked";
export type ReportVerificationRecord = {
  token: string;
  reference: string;
  company: string;
  siren: string;
  periodStart: string;
  periodEnd: string;
  issuedDate: string;
  status: ReportStatus;
  pdfSha256: string;
};
export const isReportToken = (token: string) => /^[a-f0-9]{48}$/.test(token);
export const createReportToken = () => randomBytes(24).toString("hex");
export const pdfSha256 = (pdf: Uint8Array) => createHash("sha256").update(pdf).digest("hex");
export function reportVerificationUrl(token: string) {
  if (!isReportToken(token)) throw new Error("INVALID_REPORT_TOKEN");
  return "https://www.certif-scope.com/fr/verify/bilan/?id=" + token;
}
export function matchesReportPdf(pdf: Uint8Array, expected: string) {
  if (!/^[a-f0-9]{64}$/.test(expected)) return false;
  return timingSafeEqual(Buffer.from(pdfSha256(pdf), "hex"), Buffer.from(expected, "hex"));
}
// Only an authoritative server-side registry can supply this record.
// Never derive status or identity from QR query parameters.
export function publicReportRecord(record: ReportVerificationRecord) {
  return {
    reference: record.reference,
    company: record.company,
    siren: record.siren,
    periodStart: record.periodStart,
    periodEnd: record.periodEnd,
    issuedDate: record.issuedDate,
    status: record.status,
    pdfSha256: record.pdfSha256,
  };
}

export type ReportRegistry = { findByToken(token: string): Promise<unknown> };
const date = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
export function isReportRecord(value: unknown, token: string): value is ReportVerificationRecord {
  if (!value || typeof value !== "object") return false;
  const r = value as Partial<ReportVerificationRecord>;
  return r.token === token && isReportToken(token)
    && typeof r.reference === "string" && /^[A-Z0-9-]{1,48}$/.test(r.reference)
    && typeof r.company === "string" && r.company.trim().length > 0 && r.company.length <= 200
    && typeof r.siren === "string" && /^\d{9}$/.test(r.siren)
    && date(r.periodStart) && date(r.periodEnd) && date(r.issuedDate)
    && r.periodStart <= r.periodEnd && r.periodEnd <= r.issuedDate
    && (r.status === "valid" || r.status === "replaced" || r.status === "revoked")
    && typeof r.pdfSha256 === "string" && /^[a-f0-9]{64}$/.test(r.pdfSha256);
}
export async function lookupReport(registry: ReportRegistry, token: unknown) {
  if (typeof token !== "string" || !isReportToken(token)) return { state: "unknown" as const };
  try {
    const record = await registry.findByToken(token);
    if (record === null) return { state: "unknown" as const };
    if (!isReportRecord(record, token)) return { state: "unavailable" as const };
    return { state: "found" as const, record: publicReportRecord(record) };
  } catch {
    return { state: "unavailable" as const };
  }
}
