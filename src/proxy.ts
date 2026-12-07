import { NextRequest, NextResponse } from "next/server";
import { isEuLocale } from "@/lib/eu-locales-core";
import { hostedReviewWebhookOrigin, reviewOrderTrialOrigin, hostedReviewLegacyTarget } from "@/lib/review-order-trial-state";
import { isLocalReviewCheckoutRequest } from "@/lib/local-review-checkout";

/**
 * Display-only safeguard for the original Certif-Scope website on Vercel Preview\n * and the isolated review project. This draft branch denies writes on EVERY target.
 *
 * The historical site has live Stripe/credits/PDF routes (including GET endpoints).
 * Never call them from a visual review deployment. This is NOT a replacement
 * for isolated project credentials or an audit of the business routes.
 */
export function proxy(request: NextRequest) {
  // REVIEW_ONLY_LOCK: this separate draft branch MUST remain read-only on any target.
  // Explicitly remove this guard only in a future, approved, tested release.
  
  const path = request.nextUrl.pathname;
  const isApi = path === "/api" || path.startsWith("/api/");
  const isPrivateFlow = /\/(?:success|erfolg)(?:\/|$)/i.test(path);
  const isReadOnlyMethod = request.method === "GET" || request.method === "HEAD";

  // Reuse the historical API addresses for the sandbox integration. Rewrite
  // only exact POST routes in the isolated project; all other historical API
  // traffic remains blocked. Never trust a browser-supplied target.
  const legacyTarget=hostedReviewLegacyTarget(path,request.method,request.headers.get("content-type"));
  if(legacyTarget){
    const target=request.nextUrl.clone();
    target.pathname=legacyTarget;
    target.search="";
    const response=NextResponse.rewrite(target);
    response.headers.set("Cache-Control","no-store");
    response.headers.set("X-Robots-Tag","noindex, nofollow, noarchive");
    return response;
  }

  const localCheckout = (path === "/api/checkout" || path === "/api/checkout/") && isLocalReviewCheckoutRequest(request);
  // Only this isolated synthetic form can pass; it also validates its own
  // origin, time window and private code before any Stripe or registry call.
  const trialStart = request.method === "POST" && /^\/fr\/commande-test\/(?:demarrer|document)\/?$/.test(path) && reviewOrderTrialOrigin() !== null;
  const trialWebhook = request.method === "POST" && /^\/fr\/commande-test\/confirmation\/?$/.test(path) && hostedReviewWebhookOrigin() !== null;
  if (!localCheckout && !trialStart && !trialWebhook && (isApi || isPrivateFlow || !isReadOnlyMethod)) {
    return new NextResponse("Preview de consultation uniquement : paiement, API et donnees clients desactives.", {
      status: 403,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      },
    });
  }

  const headers = new Headers(request.headers);
  const segment = path.split("/").filter(Boolean)[0] || "fr";
  headers.set("x-site-locale", isEuLocale(segment) ? segment : "fr");
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
