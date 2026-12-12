import "server-only";

const ENDPOINT = "https://api.pdfshift.io/v3/convert/pdf";
const MAX_PDF_BYTES = 20 * 1024 * 1024;

// Only fictitious reports are accepted by either review adapter.
function validateFictionalHtml(html:string):void {
  const markers = [
    ['<html lang="fr">', "SPÉCIMEN • DONNÉES FICTIVES • NON VALABLE"],
    ['<html lang="en">', "SPECIMEN • FICTIONAL DATA • NOT VALID"],
    ['<html lang="de">', "MUSTER • FIKTIVE DATEN • UNGÜLTIG"],
  ] as const;
  if (!markers.some(([lang, marker]) => html.includes(lang) && html.split(marker).length === 5)) {
    throw new Error("FICTIONAL_PDF_REQUIRED");
  }
  if (!html.includes("</head>")) throw new Error("FICTIONAL_PDF_REQUIRED");
}

// Existing sandbox path: anonymous, watermarked and no conversion credits.
export async function renderReviewPdfWithPdfShift(html:string,fetcher:typeof fetch=fetch):Promise<Uint8Array>{
  validateFictionalHtml(html);
  // The provider adds a watermark element after the last section. Do not rely
  // on :last-child to suppress the final break, and never crop pages blindly.
  // Its sandbox badge also covers the normal top-right QR position; shift
  // just the test QR into clear header space, without changing the model.
  const source = html.replace("</head>", "<style>@media print { section.page:nth-of-type(4) { page-break-after: auto !important; break-after: auto !important; } section.page:first-of-type .slot:has(> img.qr) { left: 315pt !important; } }</style></head>");
  return requestPdf(source,true,fetcher);
}

/**
 * Explicit authenticated rendering test, not enabled by either checkout route.
 * Consumes conversion credits; use only with an authorized dedicated test key
 * after checking the account's free quota. No fallback to a production key.
 * Retain the report's own non-valid specimen markings and original QR position.
 */
export async function renderCleanFictionalPdfWithPdfShift(html:string,apiKey:string,fetcher:typeof fetch=fetch):Promise<Uint8Array>{
  validateFictionalHtml(html);
  if(typeof apiKey!=="string"||!/^sk_[A-Za-z0-9_-]{12,256}$/.test(apiKey))throw Error("PDFSHIFT_REVIEW_KEY_REQUIRED");
  // Authenticate without consuming conversion credits before conversion.
  const usage=await fetcher("https://api.pdfshift.io/v3/credits/usage",{
    method:"GET",headers:{"X-API-Key":apiKey},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000),
  });
  const authenticated=usage.ok&&Boolean(usage.headers.get("content-type")?.toLowerCase().includes("application/json"));
  await usage.body?.cancel();
  if(!authenticated)throw Error("PDFSHIFT_REVIEW_AUTHENTICATION_FAILED");
  return requestPdf(html,false,fetcher,apiKey);
}

async function requestPdf(source:string,sandbox:boolean,fetcher:typeof fetch,apiKey?:string):Promise<Uint8Array>{
  const response = await fetcher(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(apiKey?{"X-API-Key":apiKey}:{}) },
    body: JSON.stringify({source, format: "A4", use_print: true, sandbox}),
    redirect: "error",
    signal: AbortSignal.timeout(25_000),
  });
  if (!response.ok || !response.headers.get("content-type")?.toLowerCase().startsWith("application/pdf") || !response.body) {
    await response.body?.cancel();
    throw new Error("PDFSHIFT_SANDBOX_FAILED");
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.length;
      if (size > MAX_PDF_BYTES) {
        await reader.cancel();
        throw new Error("PDFSHIFT_SANDBOX_PDF_TOO_LARGE");
      }
      chunks.push(chunk.value);
    }
  } finally {
    reader.releaseLock();
  }
  const result = Buffer.concat(chunks, size);
  if (!result.subarray(0, 5).equals(Buffer.from("%PDF-"))) throw new Error("PDFSHIFT_SANDBOX_INVALID_PDF");
  return result;
}
