// PATH: src/app/fr/partners/page.tsx

import type { Metadata } from "next";

import Section1 from "./sections/Section1";
import Section2 from "./sections/Section2";
import Section3 from "./sections/Section3";
import Section4 from "./sections/Section4";
import Section5 from "./sections/Section5";
import Section6 from "./sections/Section6";

/* ======================================================
   SEO METADATA — PARTENAIRES (FR)
====================================================== */

export const metadata: Metadata = {
  title: "Partenariats & Packs — Certif-Scope",
  description:
    "Partenaires Certif-Scope : packs de bilans carbone simplifiés énergie et scopes 1 et 2, simulation gratuite, informations pour les détenteurs de crédits historiques.",
  alternates: {
    canonical: "https://www.certif-scope.com/fr/partners",
    languages: {
      en: "https://www.certif-scope.com/partners",
      fr: "https://www.certif-scope.com/fr/partners",
    },
  },
  openGraph: {
    title: "Partenariats & Packs — Certif-Scope",
    description:
      "Packs de rapports de bilan carbone simplifié et accompagnement des partenaires existants. Ouverture commerciale après validation.",
    url: "https://www.certif-scope.com/fr/partners",
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
};

/* ======================================================
   PAGE
====================================================== */

export default function PartnersPageFR() {
  return (
    <section
      id="partners"
      data-section="partners"
      className="max-w-7xl mx-auto px-6 pt-8 pb-16 md:pt-12 md:pb-24"
    >
      {/* JSON-LD — WebPage (STRICT, NON-COMMERCIAL CLAIMS) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Partenaires Certif-Scope",
            url: "https://www.certif-scope.com/fr/partners",
            description:
              "Informations sur les packs prévus de bilan carbone simplifié et le fonctionnement historique des clés partenaires.",
            isPartOf: {
              "@type": "WebSite",
              name: "Certif-Scope",
              url: "https://www.certif-scope.com",
            },
            inLanguage: "fr-FR",
          }),
        }}
      />

      {/* TOP ANCHOR */}
      <div id="top" />

      {/* CANONICAL PAGE HEADER */}
      <header className="mb-8 md:mb-14">
        <p className="uppercase text-xs tracking-wider text-[#64748B] mb-3">
          Bilan carbone simplifié — Partenaires
        </p>

        <h1 className="text-3xl md:text-4xl font-extrabold text-[#0B3A63] mb-6">
          Partenaires — Packs & modèle de clé partenaire
        </h1>

        <p className="text-lg text-gray-700 leading-relaxed max-w-3xl">
          Certif-Scope actualise son offre unique de bilan carbone simplifié : énergie et
          émissions des scopes 1 et 2. Les packs de 5, 10 et 50 rapports sont conservés
          dans l’offre prévue ; les achats et la migration des crédits restent soumis à
          validation. Les droits des clients existants sont préservés.
        </p>

        <div className="w-20 h-[2px] bg-gray-300 mt-10" />
      </header>

      <div className="mb-12 max-w-4xl rounded-xl border border-[#0B3A63]/15 bg-[#F8FAFC] p-6">
        <h2 className="text-xl font-bold text-[#0B3A63]">Préparer vos demandes carbone</h2>
        <p className="mt-3 text-gray-700 leading-relaxed">
          Simulez gratuitement les indicateurs énergie et scopes 1 et 2. Le rapport individuel est prévu à 89 €, sans abonnement.
          Vérifiez que le périmètre est accepté par vos clients ; aucun audit, inventaire exhaustif ou rapport VSME complet n’est fourni.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href="/fr/generate/" className="rounded-lg bg-[#0B3A63] px-5 py-3 font-semibold text-white">Calculer gratuitement</a>
          <a href="/fr/pricing/" className="rounded-lg border border-[#0B3A63] px-5 py-3 font-semibold text-[#0B3A63]">Consulter les packs prévus</a>
          <a href="/fr/contact/" className="rounded-lg border border-[#0B3A63] px-5 py-3 font-semibold text-[#0B3A63]">Contacter Certif-Scope</a>
        </div>
      </div>
      <h2 className="mb-3 text-2xl font-bold text-[#0B3A63]">Documentation historique — anciens packs d’attestations</h2>
      <p className="mb-6 max-w-4xl text-gray-700">
        Les sections ci-dessous décrivent exclusivement le fonctionnement de la version historique. Elles ne constituent pas les conditions de vente ou d’utilisation du nouveau rapport.
        La migration des crédits, la durée de validité et les modalités de délivrance du nouveau service restent à valider. Aucune nouvelle commande ni évolution API n’est garantie.
      </p>
      {/* TABLE OF CONTENTS */}
      <nav
        aria-label="Documentation historique des partenaires"
        className="mb-16 max-w-4xl p-6 bg-[#F8FAFC] border border-gray-200 rounded-xl shadow-sm"
      >
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-[#0B3A63] font-medium">
          <li>
            <a href="#s1" className="hover:text-[#15B097] transition">
              1. Présentation du modèle partenaire
            </a>
          </li>
          <li>
            <a href="#s2" className="hover:text-[#15B097] transition">
              2. Packs & crédits
            </a>
          </li>
          <li>
            <a href="#s3" className="hover:text-[#15B097] transition">
              3. Émission de la clé partenaire
            </a>
          </li>
          <li>
            <a href="#s4" className="hover:text-[#15B097] transition">
              4. Validité de la clé & limites d’usage
            </a>
          </li>
          <li>
            <a href="#s5" className="hover:text-[#15B097] transition">
              5. Modèle de sécurité & récupération
            </a>
          </li>
          <li>
            <a href="#s6" className="hover:text-[#15B097] transition">
               6. API & accès volume élevé (ancienne feuille de route)
            </a>
          </li>
        </ul>
      </nav>

      {/* CONTENT */}
      <div className="max-w-4xl space-y-24">
        <div id="s1" className="scroll-mt-28">
          <Section1 />
        </div>
        <div id="s2" className="scroll-mt-28">
          <Section2 />
        </div>
        <div id="s3" className="scroll-mt-28">
          <Section3 />
        </div>
        <div id="s4" className="scroll-mt-28">
          <Section4 />
        </div>
        <div id="s5" className="scroll-mt-28">
          <Section5 />
        </div>
        <div id="s6" className="scroll-mt-28">
          <Section6 />
        </div>
      </div>
    </section>
  );
}
