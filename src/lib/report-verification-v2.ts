import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export type ReportStatus = "valid" | "replaced" | "revoked";
export type ReportVerificationRecord = {
  token: string;
  reference: string;
  company: string;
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
    periodStart: record.periodStart,
    periodEnd: record.periodEnd,
    issuedDate: record.issuedDate,
    status: record.status,
    pdfSha256: record.pdfSha256,
  };
}
