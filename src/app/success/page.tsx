import SuccessClient from "./SuccessClient";

// ⛔️ OBLIGATOIRE — empêche le rendu statique
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Order status — Certif-Scope",
  description: "Check the status of your Certif-Scope order.",
};

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" ? session_id : null;

  return (
    <main className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-6">
      <SuccessClient sessionId={sessionId} />
    </main>
  );
}
