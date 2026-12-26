import "server-only";
import { NextResponse } from "next/server";
import Stripe from "stripe";

let stripe: Stripe | undefined;

function returnJson(body: object, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

// Read only. An order lookup must never issue a PDF, redeem a credit or start
// another payment. The V2 sandbox has its own order-bound confirmation path.
export async function checkoutReturn(id: unknown, format: "type" | "product") {
  if (typeof id !== "string" || !id.trim()) {
    return returnJson({ error: "MISSING_SESSION_ID" }, 400);
  }
  if (id.startsWith("key_")) {
    // Redemption returns a signed download URL. The ID alone carries no rights.
    return returnJson({ error: "CREDIT_LINK_REQUIRED" }, 403);
  }
  if (!/^cs_[A-Za-z0-9_]+$/.test(id)) {
    return returnJson({ error: "INVALID_SESSION_ID" }, 400);
  }

  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return returnJson({ error: "SESSION_LOOKUP_FAILED" }, 503);
  try {
    stripe ??= new Stripe(secret);
    const session = await stripe.checkout.sessions.retrieve(id, {
      expand: ["payment_intent"],
    });
    if (session.id !== id || session.mode !== "payment") {
      return returnJson({ error: "INVALID_SESSION" }, 403);
    }
    const product = session.metadata?.product;
    if (product !== "certif-scope-pack" && product !== "certif-scope-attestation") {
      return returnJson({ error: "UNKNOWN_SESSION_TYPE" }, 400);
    }

    // Checkout can be complete while an asynchronous payment is still pending.
    if (session.payment_status !== "paid" || session.status !== "complete") {
      const intent = session.payment_intent;
      const failed =
        intent &&
        typeof intent !== "string" &&
        (intent.status === "canceled" ||
          (intent.status === "requires_payment_method" && intent.last_payment_error));
      let state = "unconfirmed";
      if (session.status === "expired") state = "expired";
      else if (failed) state = "failed";
      else if (session.payment_status === "unpaid") state = "pending";
      return returnJson({ error: "PAYMENT_NOT_COMPLETED", state }, 403);
    }

    if (format === "product") return returnJson({ ok: true, product });
    return returnJson({
      type: product === "certif-scope-pack" ? "pack" : "attestation",
      paid: true,
    });
  } catch (error) {
    // Do not log or forward provider errors, personal data or session IDs.
    if (error && typeof error === "object" && "statusCode" in error && error.statusCode === 404) {
      return returnJson({ error: "SESSION_NOT_FOUND" }, 404);
    }
    return returnJson({ error: "SESSION_LOOKUP_FAILED" }, 503);
  }
}
