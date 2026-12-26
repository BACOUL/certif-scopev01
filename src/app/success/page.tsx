import SuccessClient from "./SuccessClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Suivi de commande | Certif-Scope",
  description: "Vérifiez l’état de votre commande Certif-Scope.",
  robots: { index: false, follow: false },
};

// A visit or reload is not a purchase event. Keep this page free of side effects.
export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" ? session_id : null;
  return (
    <main className="min-h-screen bg-[#F8FAFC] px-6 py-12 md:py-16">
      <SuccessClient key={sessionId} sessionId={sessionId} />
    </main>
  );
}
