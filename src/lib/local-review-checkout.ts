/** Development-only check of the actual questionnaire -> order boundary.
 * This does not start Stripe, persist client data or consume a credit. */
export function localReviewCheckoutEnabled() {
  return process.env.NODE_ENV === "development"
    && process.env.NEXT_PUBLIC_CS_LOCAL_REVIEW_CHECKOUT === "1"
    && !process.env.VERCEL
    && !process.env.VERCEL_ENV;
}

export function isLocalReviewCheckoutRequest(request: Request) {
  if (!localReviewCheckoutEnabled() || request.method !== "POST") return false;
  const host = request.headers.get("host");
  if (!host || !/^(?:127\.0\.0\.1|localhost):[0-9]{2,5}$/.test(host)) return false;
  return request.headers.get("origin") === "http://" + host;
}

export const LOCAL_REVIEW_IDENTITY = {
  company: "Entreprise fictive de recette",
  identifier: "000000000",
  declarant: "Déclarant fictif",
} as const;
