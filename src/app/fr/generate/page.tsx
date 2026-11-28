// src/app/fr/generate/page.tsx
import type { Metadata } from "next";

import SupplierPreviewForm from "@/components/fr/SupplierPreviewForm";

export const metadata: Metadata = {
  title: "Simulation gratuite — bilan carbone simplifié | Certif-Scope",
  description:
    "Simulez les consommations d’énergie et émissions des scopes 1 et 2. Version de travail de la Déclaration carbone, sans commande ni paiement ; droits historiques préservés.",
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
      "Calcul indicatif énergie, scopes 1 et 2 ; parcours historique préservé pendant la préparation de la Déclaration carbone.",
    url: "https://www.certif-scope.com/fr/generate/",
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

export default function GenerateFRPage() {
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
        <SupplierPreviewForm />
      </div>

      <p className="mt-8 text-sm text-[#475569]">Une question sur un document ou un crédit déjà acheté ? <a href="/fr/contact/" className="font-semibold underline">Contactez le support.</a></p>
    </section>
  );
}
