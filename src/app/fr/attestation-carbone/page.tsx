// PATH: src/app/fr/attestation-carbone/page.tsx

import type { Metadata } from "next";
import Link from "next/link";

/* ======================================================
   SEO METADATA — PAGE CONVERSION / CLUSTER FR
   Objectif : capter "attestation carbone"
====================================================== */

export const metadata: Metadata = {
  title:
    "Attestation carbone entreprise : quel bilan carbone simplifié fournir ? | Certif-Scope",
  description:
    "Vous recherchez une attestation carbone entreprise ? Découvrez le bilan simplifié énergie et scopes 1 et 2, la simulation gratuite et la vérification des documents historiques.",
  alternates: {
    canonical: "https://www.certif-scope.com/fr/attestation-carbone/",
    languages: {
      fr: "https://www.certif-scope.com/fr/attestation-carbone/",
    },
  },
  openGraph: {
    title:
      "Attestation carbone entreprise : quel bilan carbone simplifié fournir ?",
    description:
      "Répondre à une demande carbone : énergie et scopes 1 et 2, simulation gratuite, méthode et limites.",
    url: "https://www.certif-scope.com/fr/attestation-carbone/",
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

export default function AttestationCarbonePageFR() {
  const pageUrl = "https://www.certif-scope.com/fr/attestation-carbone/";

  const faq = [
    {
      q: "Qu’est-ce qu’une attestation carbone ?",
      a: "Le terme attestation carbone peut désigner différents documents. Vérifiez le périmètre exigé. Certif-Scope vise désormais un bilan simplifié fondé sur les consommations physiques et limité à l’énergie et aux scopes 1 et 2.",
    },
    {
      q: "Une attestation carbone remplace-t-elle un bilan carbone complet ?",
      a: "Non. Ni les attestations historiques ni le bilan simplifié ne remplacent un inventaire exhaustif ou un audit externe.",
    },
    {
      q: "Dans quels cas une attestation carbone suffit-elle ?",
      a: "Cela dépend du destinataire : confirmez si les indicateurs énergie et scopes 1 et 2 suffisent, notamment pour un dossier client, fournisseur, bancaire ou un appel d’offres.",
    },
    {
      q: "Que contient une attestation carbone ?",
      a: "Le rapport simplifié prévu présente l’énergie en MWh, les émissions des scopes 1 et 2 en tCO₂e, l’exercice, le périmètre, la méthode, les facteurs et les limites.",
    },
    {
      q: "L’attestation carbone est-elle vérifiable ?",
      a: "Les documents historiques conservent leur parcours de vérification. La vérification du nouveau rapport reste à finaliser et ne constitue pas un audit des consommations déclarées.",
    },
    {
      q: "Une attestation carbone est-elle acceptable pour un appel d’offres ?",
      a: "Uniquement si le périmètre, la méthode et le format répondent au cahier des charges. Respectez toute exigence spécifique de vérification externe ou d’inventaire complet.",
    },
    {
      q: "Pourquoi une PME choisit-elle une attestation carbone plutôt qu’un bilan complet ?",
      a: "Un rapport limité à l’énergie et aux scopes 1 et 2 peut répondre à une demande proportionnée si son périmètre est accepté. Le scope 3 est exclu.",
    },
    {
      q: "Quelles données faut-il pour le bilan carbone simplifié ?",
      a: "Préparez vos relevés d’électricité, quantités de combustibles, autres sources directes pertinentes, votre exercice et votre périmètre. Une donnée inconnue ne vaut pas zéro.",
    },
  ];

  const relatedPages = [
    {
      title: "Bilan carbone PME",
      text: "Comprendre l’ensemble du sujet : obligation, coût, différence entre document indicatif et bilan plus complet.",
      href: "/fr/bilan-carbone-pme/",
      cta: "Voir la page pilier",
    },
    {
      title: "Bilan carbone appel d’offres",
      text: "Savoir quoi joindre dans un dossier quand un critère carbone ou ESG apparaît dans une consultation.",
      href: "/fr/bilan-carbone-appel-offres/",
      cta: "Voir le cas appel d’offres",
    },
    {
      title: "Bilan carbone fournisseur",
      text: "Répondre à une demande d’acheteur ou de référencement fournisseur avec un document CO₂e au bon niveau.",
      href: "/fr/bilan-carbone-fournisseur/",
      cta: "Voir le cas fournisseur",
    },
    {
      title: "Méthodologie",
      text: "Comprendre le calcul physique, les facteurs d’émission et les limites du bilan simplifié.",
      href: "/fr/product/methodology/",
      cta: "Voir la méthodologie",
    },
  ];

  const jsonLdOrganization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Certif-Scope",
    url: "https://www.certif-scope.com",
    logo: "https://www.certif-scope.com/assets/logo.png",
  };

  const jsonLdBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Accueil (FR)",
        item: "https://www.certif-scope.com/fr/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Attestation carbone",
        item: pageUrl,
      },
    ],
  };

  const jsonLdWebPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Attestation carbone entreprise",
    url: pageUrl,
    description:
      "Comprendre les demandes d’attestation carbone et le périmètre du bilan simplifié énergie et scopes 1 et 2.",
    isPartOf: {
      "@type": "WebSite",
      name: "Certif-Scope",
      url: "https://www.certif-scope.com",
    },
    inLanguage: "fr-FR",
  };

  const jsonLdService = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Bilan carbone simplifié pour entreprise",
    provider: {
      "@type": "Organization",
      name: "Certif-Scope",
      url: "https://www.certif-scope.com",
    },
    areaServed: "FR",
    serviceType: "Bilan carbone simplifié — énergie et scopes 1 et 2",
    description:
      "Simulation gratuite des indicateurs énergie et émissions des scopes 1 et 2.",
  };

  const jsonLdFAQ = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  const TocItem = ({ href, label }: { href: string; label: string }) => (
    <li>
      <a
        href={href}
        className="text-[#0B3A63] transition-colors hover:text-[#1FB6C1] hover:underline underline-offset-4"
      >
        {label}
      </a>
    </li>
  );

  return (
    <section
      id="attestation-carbone"
      data-section="attestation-carbone"
      className="relative overflow-hidden bg-white"
    >
      <div className="absolute inset-0 -z-30 bg-[linear-gradient(180deg,#ffffff_0%,#F8FAFC_100%)]" />
      <div className="absolute left-[-8%] top-24 -z-10 h-60 w-60 rounded-full bg-[#1FB6C1]/6 blur-3xl" />
      <div className="absolute right-[-6%] top-40 -z-10 h-80 w-80 rounded-full bg-[#0B3A63]/6 blur-3xl" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrganization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebPage) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdService) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFAQ) }}
      />

      <div id="top" />

      <div className="mx-auto max-w-7xl px-6 pb-24 pt-12 md:px-8 md:pt-16">
        {/* HERO / HEADER */}
        <header className="mx-auto max-w-5xl">
          <p className="inline-flex items-center gap-3 rounded-full border border-[#0B3A63]/10 bg-white/92 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B3A63]/75 shadow-sm backdrop-blur md:text-xs">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#1FB6C1] shadow-[0_0_0_4px_rgba(31,182,193,0.14)]" />
            Attestation carbone • PME • Fournisseur • Appel d’offres
          </p>

          <h1 className="mt-6 max-w-5xl text-3xl font-extrabold leading-[0.96] tracking-[-0.05em] text-[#0B3A63] md:text-5xl">
            Attestation carbone entreprise :
            <br />
            <span className="relative inline-block">
              bilan carbone simplifié
              <span className="absolute bottom-1 left-0 h-3 w-full rounded-full bg-[#1FB6C1]/18" />
            </span>{" "}
            — énergie et scopes 1 et 2
          </h1>

          <p className="mt-4 text-sm font-medium text-[#0B3A63]/75 md:text-base">
            Réponse rapide à une demande client, fournisseur, banque, assurance
            ou appel d’offres.
          </p>

          <div className="mt-6 max-w-4xl space-y-4">
            <p className="text-lg leading-relaxed text-[#475569]">
              <strong className="text-[#0B3A63]">
                Vous recherchez une attestation carbone pour répondre à une
                demande documentaire ?
              </strong>{" "}
              Estimez gratuitement vos consommations et vos émissions des scopes 1 et 2.
              Confirmez auprès du destinataire que ce périmètre répond à sa demande.
            </p>

            <p className="text-base leading-relaxed text-[#64748B] md:text-lg">
              Le rapport prévu à 89 € vise les indicateurs énergie et émissions de B3.
              Sa délivrance commerciale reste à valider. Les anciens documents
              conservent leur méthode et leurs droits de vérification.
              Pour comprendre le périmètre, consultez le guide{" "}
              <Link
                href="/fr/bilan-carbone-pme/"
                className="underline underline-offset-4 text-[#0B3A63] transition-colors hover:text-[#1FB6C1]"
              >
                bilan carbone PME
              </Link>{" "}
              .
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                Ce que c’est
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Le bilan simplifié porte sur l’énergie et les émissions des scopes 1 et 2,
                avec exercice, périmètre, méthode et limites.
              </p>
            </div>

            <div className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                Quand c’est utile
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Demandes de données carbone pour clients, fournisseurs, banques,
                assurances ou appels d’offres qui acceptent ce périmètre.
              </p>
            </div>

            <div className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                Ce que ce n’est pas
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Ni audit réglementaire, ni inventaire complet, ni reporting
                CSRD/ESRS.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/fr/generate/"
              className="inline-flex min-h-[52px] items-center justify-center rounded-xl bg-[#0B3A63] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(31,182,193,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#082C4B]"
            >
              Calculer gratuitement mon bilan →
            </Link>

            <Link
              href="/fr/pricing/"
              className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-[#0B3A63] bg-white px-5 py-3 text-sm font-semibold text-[#0B3A63] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0B3A63] hover:text-white"
            >
              Voir le prix
            </Link>

            <Link
              href="/fr/verify"
              className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-[#0B3A63]/14 bg-white px-5 py-3 text-sm font-semibold text-[#0B3A63] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0B3A63] hover:bg-[#0B3A63] hover:text-white"
            >
              Vérifier un document
            </Link>
          </div>
        </header>

        {/* QUICK USE CASE BLOCK */}
        <section className="mx-auto mt-12 max-w-5xl">
          <div className="rounded-[28px] border border-[#0B3A63]/10 bg-[#F8FAFC] p-6 md:p-8">
            <h2 className="text-2xl font-extrabold leading-tight text-[#0B3A63]">
              Dans la pratique, une attestation carbone est souvent demandée ici
            </h2>

            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              <li className="rounded-2xl border border-[#0B3A63]/10 bg-white p-4 text-sm leading-relaxed text-[#475569]">
                un client veut un document carbone pour compléter un dossier ;
              </li>
              <li className="rounded-2xl border border-[#0B3A63]/10 bg-white p-4 text-sm leading-relaxed text-[#475569]">
                un référencement fournisseur bloque faute de justificatif CO₂e ;
              </li>
              <li className="rounded-2xl border border-[#0B3A63]/10 bg-white p-4 text-sm leading-relaxed text-[#475569]">
                un appel d’offres mentionne un critère environnemental ;
              </li>
              <li className="rounded-2xl border border-[#0B3A63]/10 bg-white p-4 text-sm leading-relaxed text-[#475569]">
                une banque ou un assureur demande un document ESG lisible.
              </li>
            </ul>

            <p className="mt-5 text-sm leading-relaxed text-[#64748B] md:text-base">
              Dans ces cas, la vraie question n’est pas toujours{" "}
              <strong className="text-[#0B3A63]">
                “faut-il un bilan complet ?”
              </strong>{" "}
              mais souvent{" "}
              <strong className="text-[#0B3A63]">
                “quel document faut-il envoyer maintenant ?”
              </strong>
            </p>
          </div>
        </section>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* MAIN */}
          <div className="space-y-14 lg:col-span-8">
            {/* MOBILE TOC */}
            <section className="lg:hidden">
              <div className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                  Sommaire
                </p>
                <nav aria-label="Sommaire mobile attestation carbone" className="mt-4">
                  <ol className="ml-5 list-decimal space-y-2 text-sm">
                    <TocItem href="#definition" label="Qu’est-ce qu’une attestation carbone ?" />
                    <TocItem href="#when-sufficient" label="Quand une attestation suffit" />
                    <TocItem href="#content" label="Ce que doit contenir le document" />
                    <TocItem href="#difference" label="Attestation vs bilan complet" />
                    <TocItem href="#use-cases" label="Cas client, fournisseur et AO" />
                    <TocItem href="#verification" label="Vérification" />
                    <TocItem href="#related-guides" label="Guides associés" />
                    <TocItem href="#faq" label="FAQ" />
                  </ol>
                </nav>
              </div>
            </section>

            {/* 1 */}
            <section id="definition" className="scroll-mt-24">
              <h2 className="text-2xl font-extrabold text-[#0B3A63] md:text-3xl">
                1) Qu’est-ce qu’une attestation carbone ?
              </h2>

              <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
                Une attestation carbone est un{" "}
                <strong className="text-[#0B3A63]">document CO₂e</strong> qui
                présente un résultat, une année couverte, une méthode déclarée et
                des limites explicites. Son rôle principal est de fournir une
                réponse documentaire claire, lisible et archivable.
              </p>

              <p className="mt-4 text-base leading-relaxed text-[#475569] md:text-lg">
                Certif-Scope actualise son offre : le rapport de bilan carbone simplifié
                vise les indicateurs énergie et scopes 1 et 2, sans audit ni inventaire exhaustif.
                Les attestations historiques restent vérifiables. Pour la vue
                d’ensemble, consultez le guide{" "}
                <Link
                  href="/fr/bilan-carbone-pme/"
                  className="underline underline-offset-4 text-[#0B3A63] transition-colors hover:text-[#1FB6C1]"
                >
                  bilan carbone PME
                </Link>{" "}
                explique ce cadrage global.
              </p>

              <div className="mt-6 rounded-[28px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm md:p-8">
                <h3 className="text-lg font-semibold text-[#0B3A63]">
                  Ce qu’un tiers comprend immédiatement dans une bonne attestation
                </h3>
                <ul className="mt-5 ml-6 list-disc space-y-2 text-sm leading-relaxed text-[#475569] md:text-base">
                  <li>l’énergie en MWh et les émissions des scopes 1 et 2 en tCO₂e ;</li>
                  <li>la période couverte ;</li>
                  <li>le périmètre, la méthode et les facteurs d’émission ;</li>
                  <li>les limites du document ;</li>
                  <li>la référence documentaire et, lorsqu’il est disponible, le dispositif de vérification.</li>
                </ul>
              </div>
            </section>

            {/* 2 */}
            <section id="when-sufficient" className="scroll-mt-24">
              <h2 className="text-2xl font-extrabold text-[#0B3A63] md:text-3xl">
                2) Quand une attestation carbone suffit
              </h2>

              <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
                Un bilan simplifié peut convenir si le destinataire accepte les{" "}
                <strong className="text-[#0B3A63]">indicateurs énergie et scopes 1 et 2</strong>.
                La seule absence d’une norme imposée ne garantit pas que le périmètre soit suffisant.
                Confirmez les attentes avant toute commande.
              </p>

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div className="rounded-[24px] border border-[#0B3A63]/10 bg-[#F8FAFC] p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-[#0B3A63]">
                    Cas à confirmer avec le destinataire
                  </h3>
                  <ul className="mt-4 ml-6 list-disc space-y-2 text-sm leading-relaxed text-[#475569]">
                    <li>référencement fournisseur ;</li>
                    <li>appel d’offres sans standard imposé ;</li>
                    <li>demande client générique ;</li>
                    <li>banque ou assurance en lecture ESG ;</li>
                    <li>besoin d’un PDF rapide à transmettre.</li>
                  </ul>
                </div>

                <div className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-[#0B3A63]">
                    Souvent insuffisant seul
                  </h3>
                  <ul className="mt-4 ml-6 list-disc space-y-2 text-sm leading-relaxed text-[#475569]">
                    <li>standard explicitement imposé ;</li>
                    <li>périmètre détaillé exigé ;</li>
                    <li>preuves techniques demandées ;</li>
                    <li>vérification tierce imposée ;</li>
                    <li>inventaire complet attendu noir sur blanc.</li>
                  </ul>
                </div>
              </div>

              <p className="mt-6 text-base leading-relaxed text-[#475569] md:text-lg">
                Si la question principale est l’obligation ou non, le guide{" "}
                <Link
                  href="/fr/bilan-carbone-pme/obligation/"
                  className="underline underline-offset-4 text-[#0B3A63] transition-colors hover:text-[#1FB6C1]"
                >
                  bilan carbone PME obligatoire
                </Link>{" "}
                aide à distinguer l’exigence formelle du simple besoin de dossier.
              </p>
            </section>

            {/* 3 */}
            <section id="content" className="scroll-mt-24">
              <h2 className="text-2xl font-extrabold text-[#0B3A63] md:text-3xl">
                3) Ce que doit contenir une attestation carbone
              </h2>

              <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
                Une bonne attestation carbone n’a pas besoin d’être longue, mais
                elle doit être claire, stable et sans ambiguïté sur sa portée.
              </p>

              <div className="mt-6 rounded-[28px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm md:p-8">
                <h3 className="text-lg font-semibold text-[#0B3A63]">
                  Check-list du document
                </h3>

                <ul className="mt-5 ml-6 list-disc space-y-2 text-sm leading-relaxed text-[#475569] md:text-base">
                  <li>énergie consommée en MWh et émissions des scopes 1 et 2 en tCO₂e ;</li>
                  <li>année couverte et date d’émission ;</li>
                  <li>périmètre, méthode et facteurs d’émission ;</li>
                  <li>limites explicites ;</li>
                  <li>PDF standardisé ;</li>
                  <li>identifiant unique ;</li>
                  <li>vérification du nouveau rapport à finaliser.</li>
                </ul>

                <div className="mt-6 rounded-2xl border border-[#1FB6C1]/18 bg-[linear-gradient(180deg,rgba(31,182,193,0.08)_0%,rgba(31,182,193,0.03)_100%)] p-5">
                  <p className="text-sm leading-relaxed text-[#475569] md:text-base">
                    <strong className="text-[#0B3A63]">
                      Point important :
                    </strong>{" "}
                    le rapport doit préciser qu’il repose sur des données déclaratives
                    non auditées, limitées aux scopes 1 et 2, et ne constitue pas un
                    inventaire exhaustif.
                  </p>
                </div>
              </div>
            </section>

            {/* 4 */}
            <section id="difference" className="scroll-mt-24">
              <h2 className="text-2xl font-extrabold text-[#0B3A63] md:text-3xl">
                4) Bilan simplifié ou bilan carbone complet ?
              </h2>

              <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
                Le bilan simplifié et un inventaire complet ne couvrent
                pas le même périmètre. Le bon choix dépend du niveau réellement
                attendu dans le dossier.
              </p>

              <div className="mt-6 overflow-x-auto rounded-[28px] border border-[#0B3A63]/10 bg-white shadow-sm">
                <table className="min-w-[720px] w-full text-sm">
                  <thead>
                    <tr className="bg-[#F8FAFC]">
                      <th className="p-4 text-left font-semibold text-[#0B3A63]">
                        Type
                      </th>
                      <th className="p-4 text-left font-semibold text-[#0B3A63]">
                        Usage
                      </th>
                      <th className="p-4 text-left font-semibold text-[#0B3A63]">
                        Données
                      </th>
                      <th className="p-4 text-left font-semibold text-[#0B3A63]">
                        Complexité
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0B3A63]/8">
                    <tr>
                      <td className="p-4 text-[#475569]">Bilan carbone simplifié</td>
                      <td className="p-4 text-[#475569]">Énergie et scopes 1 et 2</td>
                      <td className="p-4 text-[#475569]">Consommations physiques et autres sources directes pertinentes</td>
                      <td className="p-4 text-[#475569]">Faible à modérée</td>
                    </tr>
                    <tr>
                      <td className="p-4 text-[#475569]">Bilan carbone complet</td>
                      <td className="p-4 text-[#475569]">
                        Analyse approfondie / inventaire
                      </td>
                      <td className="p-4 text-[#475569]">
                        Données d’activité, périmètres, hypothèses
                      </td>
                      <td className="p-4 text-[#475569]">Élevée</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="mt-6 text-base leading-relaxed text-[#475569] md:text-lg">
                Pour approfondir le sujet du coût, consulte aussi{" "}
                <Link
                  href="/fr/bilan-carbone-pme/cout/"
                  className="underline underline-offset-4 text-[#0B3A63] transition-colors hover:text-[#1FB6C1]"
                >
                  combien coûte un bilan carbone PME
                </Link>
                , et pour voir à quoi ressemble le document final, consulte{" "}
                <Link
                  href="/fr/bilan-carbone-pme/exemple/"
                  className="underline underline-offset-4 text-[#0B3A63] transition-colors hover:text-[#1FB6C1]"
                >
                  exemple de bilan carbone PME
                </Link>
                .
              </p>
            </section>

            {/* 5 */}
            <section id="use-cases" className="scroll-mt-24">
              <h2 className="text-2xl font-extrabold text-[#0B3A63] md:text-3xl">
                5) Cas client, fournisseur, banque et appel d’offres
              </h2>

              <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
                Le mot “attestation carbone” revient souvent dans des situations
                très concrètes. L’intérêt du document dépend du contexte dans
                lequel il est demandé.
              </p>

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-[#0B3A63]">
                    Demande client
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                    Le client veut un document simple pour compléter son dossier
                    fournisseur ou son évaluation ESG.
                  </p>
                </div>

                <div className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-[#0B3A63]">
                    Référencement fournisseur
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                    Confirmez si le client accepte les indicateurs énergie et scopes 1 et 2.
                    Le document ne garantit pas un référencement.
                  </p>
                </div>

                <div className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-[#0B3A63]">
                    Banque ou assurance
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                    Vérifiez si les indicateurs énergie et émissions demandés par la banque
                    ou l’assureur correspondent au périmètre du bilan simplifié.
                  </p>
                </div>

                <div className="rounded-[24px] border border-[#0B3A63]/10 bg-[#F8FAFC] p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-[#0B3A63]">
                    Appel d’offres
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                    Le rapport peut convenir si le cahier des charges accepte son périmètre
                    et sa méthode, sans vérification tierce imposée.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/fr/bilan-carbone-fournisseur/"
                  className="inline-flex items-center justify-center rounded-xl border border-[#0B3A63] bg-white px-5 py-3 text-sm font-semibold text-[#0B3A63] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0B3A63] hover:text-white"
                >
                  Voir le cas fournisseur →
                </Link>
                <Link
                  href="/fr/bilan-carbone-appel-offres/"
                  className="inline-flex items-center justify-center rounded-xl border border-[#0B3A63]/14 bg-white px-5 py-3 text-sm font-semibold text-[#0B3A63] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0B3A63] hover:bg-[#0B3A63] hover:text-white"
                >
                  Voir le cas appel d’offres →
                </Link>
              </div>
            </section>

            {/* 6 */}
            <section id="verification" className="scroll-mt-24">
              <h2 className="text-2xl font-extrabold text-[#0B3A63] md:text-3xl">
                6) Vérification : pourquoi c’est essentiel
              </h2>

              <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
                Les attestations historiques conservent leur vérification documentaire.
                Le dispositif du nouveau rapport reste à finaliser ; il ne permettra pas
                de garantir la véracité des consommations déclarées.
              </p>

              <div className="mt-6 rounded-[28px] border border-[#0B3A63]/10 bg-[#F8FAFC] p-6 md:p-8">
                <h3 className="text-lg font-semibold text-[#0B3A63]">
                  Ce que la vérification apporte
                </h3>
                <ul className="mt-5 ml-6 list-disc space-y-2 text-sm leading-relaxed text-[#475569] md:text-base">
                  <li>référence documentaire claire ;</li>
                  <li>contrôle plus simple par un tiers ;</li>
                  <li>réduction des doutes sur l’intégrité du document ;</li>
                  <li>meilleure archivabilité dans un dossier.</li>
                </ul>

                <div className="mt-6">
                  <Link
                    href="/fr/verify"
                    className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-[#0B3A63] bg-white px-5 py-3 text-sm font-semibold text-[#0B3A63] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0B3A63] hover:text-white"
                  >
                    Vérifier un document
                  </Link>
                </div>
              </div>
            </section>

            {/* RELATED GUIDES */}
            <section id="related-guides" className="scroll-mt-24">
              <h2 className="text-2xl font-extrabold text-[#0B3A63] md:text-3xl">
                7) Guides associés
              </h2>

              <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
                L’attestation carbone est une porte d’entrée très concrète. Les
                pages ci-dessous permettent d’approfondir selon le contexte réel
                du dossier.
              </p>

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {relatedPages.map((page) => (
                  <div
                    key={page.href}
                    className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm"
                  >
                    <h3 className="text-lg font-semibold text-[#0B3A63]">
                      {page.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                      {page.text}
                    </p>
                    <div className="mt-5">
                      <Link
                        href={page.href}
                        className="inline-flex items-center justify-center rounded-xl border border-[#0B3A63]/14 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B3A63] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0B3A63] hover:bg-[#0B3A63] hover:text-white"
                      >
                        {page.cta} →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-[28px] border border-[#0B3A63]/10 bg-[#0B3A63] p-8 text-white shadow-[0_25px_60px_rgba(11,58,99,0.10)] md:p-10">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
                  Simulation gratuite
                </p>

                <h2 className="mt-3 text-2xl font-extrabold leading-tight md:text-3xl">
                  Calculer votre bilan carbone simplifié
                </h2>

                <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/90 md:text-lg">
                  Estimez gratuitement votre énergie et vos émissions des scopes 1 et 2.
                  Le rapport prévu à 89 € reste soumis à validation avant ouverture des achats.
                  Le scope 3 et les audits externes sont exclus.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/fr/generate/"
                    className="inline-flex min-h-[52px] items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#0B3A63] transition-all duration-300 hover:-translate-y-0.5 hover:bg-gray-100"
                  >
                    Calculer gratuitement mon bilan
                  </Link>

                  <Link
                    href="/fr/pricing/"
                    className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10"
                  >
                    Voir le prix
                  </Link>
                </div>
              </div>
            </section>

            {/* FAQ */}
            <section id="faq" className="scroll-mt-24">
              <h2 className="text-2xl font-extrabold text-[#0B3A63] md:text-3xl">
                FAQ — Attestation carbone
              </h2>

              <div className="mt-6 space-y-5">
                {faq.map((item) => (
                  <div
                    key={item.q}
                    className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm"
                  >
                    <h3 className="text-lg font-semibold text-[#0B3A63]">
                      {item.q}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#475569] md:text-base">
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* SIDEBAR */}
          <aside className="lg:col-span-4">
            <div className="sticky top-6 space-y-6">
              <div className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                  Sommaire
                </p>

                <nav aria-label="Sommaire attestation carbone" className="mt-4">
                  <ol className="ml-5 list-decimal space-y-2 text-sm">
                    <TocItem href="#definition" label="Qu’est-ce qu’une attestation carbone ?" />
                    <TocItem href="#when-sufficient" label="Quand une attestation suffit" />
                    <TocItem href="#content" label="Ce que doit contenir le document" />
                    <TocItem href="#difference" label="Attestation vs bilan complet" />
                    <TocItem href="#use-cases" label="Cas client, fournisseur et AO" />
                    <TocItem href="#verification" label="Vérification" />
                    <TocItem href="#related-guides" label="Guides associés" />
                    <TocItem href="#faq" label="FAQ" />
                  </ol>
                </nav>
              </div>

              <div className="rounded-[24px] border border-[#0B3A63]/10 bg-[#F8FAFC] p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-[#0B3A63]">
                  Rappel de périmètre
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  Le bilan simplifié porte sur l’énergie et les scopes 1 et 2.
                  Les données sont déclaratives et non auditées. Il ne constitue pas
                  un BEGES réglementaire ni un rapport VSME complet.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/fr/product/methodology/"
                    className="inline-flex items-center justify-center rounded-lg border border-[#0B3A63] px-4 py-2 text-sm font-medium text-[#0B3A63] transition-colors hover:bg-[#0B3A63] hover:text-white"
                  >
                    Méthodologie
                  </Link>
                  <Link
                    href="/fr/product/compliance/"
                    className="inline-flex items-center justify-center rounded-lg border border-[#0B3A63]/14 px-4 py-2 text-sm font-medium text-[#0B3A63] transition-colors hover:bg-[#0B3A63] hover:text-white"
                  >
                    Conformité
                  </Link>
                </div>
              </div>

              <div className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-[#0B3A63]">
                  Liens utiles
                </h3>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#475569]">
                  <li>
                    <Link
                      className="underline underline-offset-4 transition-colors hover:text-[#1FB6C1]"
                      href="/fr/bilan-carbone-pme/"
                    >
                      Bilan carbone PME
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="underline underline-offset-4 transition-colors hover:text-[#1FB6C1]"
                      href="/fr/bilan-carbone-pme/obligation/"
                    >
                      Bilan carbone PME obligatoire
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="underline underline-offset-4 transition-colors hover:text-[#1FB6C1]"
                      href="/fr/bilan-carbone-pme/cout/"
                    >
                      Combien coûte un bilan carbone PME ?
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="underline underline-offset-4 transition-colors hover:text-[#1FB6C1]"
                      href="/fr/bilan-carbone-appel-offres/"
                    >
                      Bilan carbone appel d’offres
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="underline underline-offset-4 transition-colors hover:text-[#1FB6C1]"
                      href="/fr/bilan-carbone-fournisseur/"
                    >
                      Bilan carbone fournisseur
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                  Accès rapide
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href="/fr/"
                    className="inline-flex items-center justify-center rounded-lg border border-[#0B3A63]/14 px-4 py-2 text-sm font-medium text-[#0B3A63] transition-colors hover:bg-[#0B3A63] hover:text-white"
                  >
                    Accueil FR
                  </Link>
                  <a
                    href="#top"
                    className="inline-flex items-center justify-center rounded-lg border border-[#0B3A63]/14 px-4 py-2 text-sm font-medium text-[#0B3A63] transition-colors hover:bg-[#0B3A63] hover:text-white"
                  >
                    Haut de page
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
             }
