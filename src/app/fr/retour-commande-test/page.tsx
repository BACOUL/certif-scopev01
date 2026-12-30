import type { Metadata } from "next";
import Link from "next/link";
import {connection} from "next/server";
import {reviewOrderTrialOrigin,hostedReviewWebhookOrigin} from "@/lib/review-order-trial-state";

export const metadata: Metadata = {
  title: "Retour de commande test | Certif-Scope",
  robots: { index: false, follow: false },
};

// The browser return is not proof of payment. No query parameter is read and
// no legacy issuance or download is started here. Only the signed sandbox
// webhook or an authenticated server-side Stripe retrieval may confirm payment.
export default async function ReviewCheckoutReturn() {
  if(process.env.CS_REVIEW_ORDER_TRIAL==="1")await connection();
  const canDownload=Boolean(reviewOrderTrialOrigin()&&hostedReviewWebhookOrigin());
  return (
    <section className="mx-auto max-w-3xl px-6 pb-20 pt-10 md:px-8">
      <p className="text-sm font-bold text-[#0B3A63]">Environnement de test</p>
      <h1 className="mt-3 text-3xl font-extrabold text-[#0B3A63]">Retour de commande test</h1>
      <p className="mt-4 leading-relaxed text-[#475569]">
        Cette page ne confirme pas le paiement. Le rapport de test est généré
        uniquement après confirmation par Stripe. Si la notification est retardée,
        le téléchargement privé contrôle directement la session de test déjà liée.
      </p>
      <p className="mt-4 text-sm text-[#475569]">Ne relancez pas la commande pour vérifier son état.</p>
      {canDownload&&<form method="post" action="/fr/commande-test/document/" className="mt-6 grid max-w-sm gap-3">
        <label htmlFor="cs-download-code" className="font-semibold">Code privé d’essai</label>
        <input type="password" id="cs-download-code" name="code" minLength={64} maxLength={64} autoComplete="off" required className="rounded-xl border p-3" />
        <button type="submit" className="min-h-12 rounded-xl bg-[#0B3A63] px-4 font-semibold text-white">Télécharger le rapport fictif</button>
        <button type="submit" formAction="/fr/commande-test/facture/" className="min-h-12 rounded-xl border border-[#0B3A63] px-4 font-semibold text-[#0B3A63]">Voir la facture de test sur Stripe</button>
        <p className="text-sm text-[#475569]">La facture peut arriver après le rapport. Vous pouvez la demander à nouveau avec le même code pendant la période d’essai, sans repayer.</p>
        {process.env.CS_REVIEW_DELIVERY_MODE==="resend"&&<>
          <p id="retry-help" className="text-sm text-[#475569]">Après le retrait du rapport, si le courriel de test reste en attente, patientez cinq minutes. La relance utilise le même rapport et la même destination de test.</p>
          <button type="submit" formAction="/fr/commande-test/relance/" aria-describedby="retry-help" className="min-h-12 rounded-xl border border-[#0B3A63] px-4 font-semibold text-[#0B3A63]">Reprendre l’envoi de test en attente</button>
        </>}
      </form>}
      <Link href="/fr/generate/#simulation-fournisseur" className="mt-6 inline-block font-semibold text-[#0B3A63] underline">
        Revenir au diagnostic
      </Link>
    </section>
  );
}
