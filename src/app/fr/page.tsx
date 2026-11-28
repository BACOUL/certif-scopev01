// PATH: src/app/fr/page.tsx

import type { Metadata } from "next";

import ScrollUp from "@/components/Common/ScrollUp";
import { EU_HOME_ALTERNATES } from "@/lib/eu-locales-core";

import Homepage from "@/components/international/Homepage";

/* ======================================================
   SEO / IA — META FR (HOME)
   Objectif : capter “bilan carbone entreprise / PME” sans mentir.
   Positionnement : indicateur CO₂e indicatif (spend-based) + attestation vérifiable.
====================================================== */

export const metadata: Metadata = {
  title:
    "Bilan carbone simplifié PME — scopes 1 et 2 | Certif-Scope",
  description:
     "Calculez gratuitement votre bilan carbone simplifié : énergie, scopes 1 et 2, indicateurs B3 du cadre volontaire européen. Rapport à 89 € envisagé ; simulation en revue.",
  keywords: [
    "bilan carbone entreprise",
    "bilan carbone PME",
    "bilan carbone fournisseur",
    "bilan carbone appel d’offres",
    "preuve carbone entreprise",
    "attestation CO2",
    "attestation CO2e",
    "indicateur CO2e",
    "screening ESG fournisseur",
    "VSME PME",
    "GHG Protocol scopes 1 et 2",
    "références carbone PME",
    "méthode physique émissions carbone",
    "attestation carbone PME",
  ],
  alternates: {
    canonical: "https://www.certif-scope.com/fr/",
    languages: EU_HOME_ALTERNATES,
  },
  openGraph: {
    type: "website",
    title:
      "Bilan carbone simplifié PME — scopes 1 et 2 | Certif-Scope",
    description:
       "Simulation gratuite de vos consommations et émissions des scopes 1 et 2. Bilan carbone simplifié et limites méthodologiques.",
    url: "https://www.certif-scope.com/fr/",
    siteName: "Certif-Scope",
    locale: "fr_FR",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Bilan carbone simplifié PME — scopes 1 et 2 | Certif-Scope",
    description:
       "Bilan carbone simplifié pour PME et TPE : énergie, scopes 1 et 2, cadre volontaire européen B3.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomeFR() {
  const pageUrl = "https://www.certif-scope.com/fr/";

  const jsonLdOrganization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Certif-Scope",
    url: "https://www.certif-scope.com",
    logo: "https://www.certif-scope.com/assets/logo.png",
  };

  const jsonLdWebSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Certif-Scope",
    url: "https://www.certif-scope.com",
    inLanguage: "fr-FR",
  };

  const jsonLdWebPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Bilan carbone simplifié PME — scopes 1 et 2 | Certif-Scope",
    url: pageUrl,
    description:
       "Bilan carbone simplifié, simulation gratuite de l’énergie et des scopes 1 et 2, inspirée des indicateurs B3 de la norme volontaire européenne. Rapport non commercialisé dans cet aperçu.",
    isPartOf: {
      "@type": "WebSite",
      name: "Certif-Scope",
      url: "https://www.certif-scope.com",
    },
    inLanguage: "fr-FR",
  };

  return (
    <>
      <ScrollUp />

      <main id="main-content" role="main">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLdOrganization),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLdWebSite),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLdWebPage),
          }}
        />

        <Homepage locale="fr" />
      </main>
    </>
  );
}
