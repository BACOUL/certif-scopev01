// src/app/fr/generate/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import {connection} from "next/server";

import {reviewOrderTrialOrigin,hostedReviewWebhookOrigin} from "@/lib/review-order-trial-state";

import BuyerRequestCheck from "@/components/fr/BuyerRequestCheck";
import SupplierPreviewForm from "@/components/fr/SupplierPreviewForm";

export const metadata: Metadata = {
  title: "Simulation gratuite — bilan carbone simplifié | Certif-Scope",
  description:
    "Simulez les consommations d’énergie et émissions des scopes 1 et 2. Simulation gratuite du bilan carbone simplifié, sans compte ni paiement.",
  alternates: {
    canonical: "https://www.certif-scope.com/fr/generate/",
    languages: {
      fr: "https://www.certif-scope.com/fr/generate/",
      en: "https://www.certif-scope.com/en/generate/",
      de: "https://www.certif-scope.com/de/erstellen/",
      "x-default": "https://www.certif-scope.com/fr/generate/",
    },
  },
  openGraph: {
    title: "Simulation gratuite — bilan carbone simplifié | Certif-Scope",
    description:
      "Estimation gratuite de l’énergie et des émissions des scopes 1 et 2.",
    url: "https://www.certif-scope.com/fr/generate/",
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

export default async function GenerateFRPage() {
  if(process.env.CS_REVIEW_ORDER_TRIAL==="1")await connection();
  return (
    <section id="generate" className="mx-auto max-w-7xl px-6 pb-20 pt-8 md:px-8 md:pt-12">
      <header className="mb-9 max-w-4xl">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0B3A63]/70">
          Certif-Scope · énergie et scopes 1 et 2
        </p>
        <h1 className="mt-3 text-3xl font-extrabold text-[#0B3A63] md:text-4xl">
          Votre bilan carbone simplifié
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-[#475569]">
          Calculez gratuitement vos consommations énergétiques et vos émissions de scopes 1 et 2. Le calcul ci-dessous est
          indicatif : les facteurs et la méthodologie restent à valider avant
          toute commercialisation.
        </p>
      </header>

      <div className="max-w-5xl">
        <BuyerRequestCheck />
        <SupplierPreviewForm hostedTrial={Boolean(reviewOrderTrialOrigin()&&hostedReviewWebhookOrigin()&&process.env.STRIPE_REVIEW_WEBHOOK_SECRET&&process.env.CS_REVIEW_ORDER_TRIAL_CODE)} />
      </div>

      <p className="mt-8 text-sm text-[#475569]">Une question sur un document ou un crédit déjà acheté ? <Link href="/fr/contact/" prefetch={false} className="font-semibold underline">Contactez le support.</Link></p>
    </section>
  );
}
