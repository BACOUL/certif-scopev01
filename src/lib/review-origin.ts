/** Only trusted configuration, never a request Host, Origin or browser parameter. */
export function requireReviewOrigin(value: string): string {
  let origin: URL;
  try { origin = new URL(value); } catch { throw Error("INVALID_REVIEW_ORIGIN"); }
  const loopback = origin.protocol === "http:" && origin.hostname === "127.0.0.1" && origin.port === "35874";
  const preview = origin.protocol === "https:" &&
    /^certif-scope-revue-2026-[a-z0-9-]+-jeason1\.vercel\.app$/.test(origin.hostname) && !origin.port;
  if ((!loopback && !preview) || origin.username || origin.password ||
      origin.pathname !== "/" || origin.search || origin.hash ||
      (value !== origin.origin && value !== origin.origin + "/")) {
    throw Error("INVALID_REVIEW_ORIGIN");
  }
  return origin.origin;
}
