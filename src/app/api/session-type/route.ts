import { checkoutReturn } from "@/lib/checkout-return";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Keep the historical POST response shape with the same checks as GET.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  return checkoutReturn(body?.session_id, "product");
}
