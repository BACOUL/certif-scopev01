import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Retour de commande test | Certif-Scope",
  robots: { index: false, follow: false },
};

// The browser return is not proof of payment. No query parameter is read and
// no legacy issuance or download is started here. Only the signed sandbox
// webhook may confirm and fulfill a B3 test order.
export default function ReviewCheckoutReturn() {
  return (
    <section className="mx-auto max-w-3xl px-6 pb-20 pt-10 md:px-8">
      <p className="text-sm font-bold text-[#0B3A63]">Environnement de test</p>
      <h1 className="mt-3 text-3xl font-extrabold text-[#0B3A63]">Retour de commande test</h1>
      <p className="mt-4 leading-relaxed text-[#475569]">
        Cette page ne confirme pas le paiement. Le rapport de test est généré
        uniquement après réception de la confirmation de Stripe.
      </p>
      <p className="mt-4 text-sm text-[#475569]">Ne relancez pas la commande pour vérifier son état.</p>
      <Link href="/fr/generate/#simulation-fournisseur" className="mt-6 inline-block font-semibold text-[#0B3A63] underline">
        Revenir au diagnostic
      </Link>
    </section>
  );
}
