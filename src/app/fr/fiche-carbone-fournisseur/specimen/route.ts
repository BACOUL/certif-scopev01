import { readFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-static";

/** Read the fixed fictional specimen generated at build time. */
export async function GET() {
  const bytes = await readFile(path.join(process.cwd(), "public", "specimens", "bilan-carbone-fr.pdf"));
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="certif-scope-specimen-bilan-carbone-fr.pdf"',
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}
