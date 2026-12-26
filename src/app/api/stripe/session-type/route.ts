import { checkoutReturn } from "@/lib/checkout-return";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const ids = new URL(req.url).searchParams.getAll("session_id");
  return checkoutReturn(ids.length === 1 ? ids[0] : null, "type");
}
