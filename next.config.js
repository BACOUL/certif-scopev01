/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  reactStrictMode: true,
  trailingSlash: true,

  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },

  experimental: {
    optimizeCss: false,
    optimizePackageImports: ["react", "react-dom"],
  },

  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },

  // REVIEW_ONLY_LOCK: this draft branch is a display-only copy of the old site.
  // All API endpoints, including GET-based Stripe pack checkout, must be unreachable.
  // Remove only as part of a separately approved and tested production release.
  async rewrites() {
    // All hosted builds keep the full rewrite lock. The explicitly enabled
    // loopback development run still enforces the request guard in proxy.ts.
    const localCheckout = process.env.NODE_ENV === "development"
      && process.env.NEXT_PUBLIC_CS_LOCAL_REVIEW_CHECKOUT === "1"
      && !process.env.VERCEL && !process.env.VERCEL_ENV;
    return {
      beforeFiles: [
        { source: localCheckout ? "/api/:path((?!checkout/?$).*)" : "/api/:path*", destination: "/review-blocked" },
        { source: "/success", destination: "/review-blocked" },
        { source: "/:locale/success", destination: "/review-blocked" },
        { source: "/:locale/erfolg", destination: "/review-blocked" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          // REVIEW_ONLY_LOCK: never index this unpublished candidate.
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "certif-scope.com" }],
        destination: "https://www.certif-scope.com/:path*",
        permanent: true,
      },
      // Legacy DE paths reported as 404 by Search Console. Preserve the correct locale.
      { source: "/de/pricing/", destination: "/de/preise/", permanent: true },
      { source: "/de/generate/", destination: "/de/erstellen/", permanent: true },
      { source: "/de/verify/", destination: "/de/pruefen/", permanent: true },
      { source: "/de/product/methodology/", destination: "/de/methodik/", permanent: true },
      { source: "/de/why-companies-ask/", destination: "/de/warum-unternehmen-co2-angaben-anfordern/", permanent: true },
      { source: "/", destination: "/fr/", permanent: true },
      { source: "/generate", destination: "/fr/generate/", permanent: true },
      { source: "/verify", destination: "/fr/verify/", permanent: true },
      { source: "/verify/technical", destination: "/fr/verify/technical/", permanent: true },
      { source: "/pricing", destination: "/fr/pricing/", permanent: true },
      { source: "/product", destination: "/fr/product/", permanent: true },
      { source: "/product/methodology", destination: "/fr/product/methodology/", permanent: true },
      { source: "/product/compliance", destination: "/fr/product/compliance/", permanent: true },
      { source: "/partners", destination: "/fr/partners/", permanent: true },
      { source: "/contact", destination: "/fr/contact/", permanent: true },
      { source: "/legal", destination: "/fr/legal/", permanent: true },
      { source: "/privacy", destination: "/fr/privacy/", permanent: true },
      { source: "/terms", destination: "/fr/terms/", permanent: true },
      { source: "/cookies", destination: "/fr/cookies/", permanent: true },
      { source: "/data-processing", destination: "/fr/data-processing/", permanent: true },
      { source: "/about", destination: "/fr/", permanent: true },
      // Certif-Scope has no account sign-in or registration flow.
      { source: "/signin", destination: "/fr/generate/", permanent: false },
      { source: "/signup", destination: "/fr/generate/", permanent: false },
    ];
  },
};

module.exports = nextConfig;
