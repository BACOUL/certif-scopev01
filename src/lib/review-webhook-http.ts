import "server-only";
import type { createFictionalReviewCompletion } from "./review-finish-checkout";

type Complete = ReturnType<typeof createFictionalReviewCompletion>;
const MAX_BYTES = 256 * 1024;
const MAX_SIGNATURE = 2048;

const empty = (status: number, extra?: Record<string, string>) =>
  new Response(null, { status, headers: { "Cache-Control": "no-store", ...extra } });

/**
 * HTTP boundary of the isolated sandbox webhook. Pass the server-composed
 * completion function, never a request-selected store, renderer or recipient.
 * A hosting route must separately enforce the dedicated sandbox project gate.
 */
export function createReviewWebhookHttpHandler(complete: Complete) {
  return async (request: Request): Promise<Response> => {
    if (request.method !== "POST") return empty(405, { Allow: "POST" });
    if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
      return empty(415);
    }
    const signature = request.headers.get("stripe-signature");
    if (!signature || signature.length > MAX_SIGNATURE) return empty(400);
    const length = request.headers.get("content-length");
    if (length !== null && (!/^\d+$/.test(length) || Number(length) > MAX_BYTES)) return empty(413);
    const reader = request.body?.getReader();
    if (!reader) return empty(400);
    const chunks: Uint8Array[] = [];
    let total = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > MAX_BYTES) {
          // Stop reading. Cancelling a Node IncomingMessage-backed stream
          // can destroy the socket before its 413 response is delivered.
          return empty(413);
        }
        chunks.push(value);
      }
    } catch {
      return empty(400);
    } finally {
      reader.releaseLock();
    }
    if (total === 0) return empty(400);
    try {
      // Verify these exact bytes; parsing and re-stringifying breaks the signature.
      const result = await complete({ rawBody: Buffer.concat(chunks, total), signature });
      if (result.accepted === true) return empty(204);
      switch (result.reason) {
        case "NOT_REVIEW_SESSION":
        case "NOT_REVIEW_PAYMENT":
        case "EVENT_NOT_PAYABLE":
        case "NOT_PAID":
          // Acknowledge unrelated signed events and let later async success proceed.
          return empty(204);
        case "ORDER_NOT_FOUND":
          // The signed event may arrive before the test order is fully bound.
          return empty(503);
        default:
          return empty(400);
      }
    } catch {
      // Never acknowledge a failure to persist, render or deliver as a success.
      // Return no provider error, order id, email address, or secret.
      return empty(503);
    }
  };
}
