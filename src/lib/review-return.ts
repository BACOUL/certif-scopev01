import type { SiteLocale } from "./site-locales";

// Isolated from public success/verification routes. Never carry query strings.
export const reviewReturnPaths = {
  fr: "/fr/retour-commande-test/",
  en: "/en/test-order-return/",
  de: "/de/testbestellung/",
} as const satisfies Record<SiteLocale, string>;

export function isReviewReturn(pathname: string) {
  const path = pathname.replace(/\/?$/, "/");
  return Object.values(reviewReturnPaths).some(value => value === path);
}

// The same restriction applies to native 303 and enhanced form navigation.
export function reviewInvoiceTarget(value: unknown) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.origin !== "https://invoice.stripe.com" || url.username || url.password ||
        !/^\/i\/acct_[A-Za-z0-9]+\/test_[A-Za-z0-9_-]+$/.test(url.pathname)) return null;
    return url.href;
  } catch {
    return null;
  }
}
