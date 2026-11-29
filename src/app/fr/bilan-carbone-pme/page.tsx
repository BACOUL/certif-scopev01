// PATH: src/app/fr/bilan-carbone-pme/page.tsx

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title:
    "Bilan carbone PME : obligatoire ? Prix et document à fournir | Certif-Scope",
  description:
    "Un client vous demande un bilan carbone ? Découvrez les obligations des PME, le coût et le périmètre du bilan carbone simplifié. Simulation gratuite.",
  alternates: {
    canonical: "https://www.certif-scope.com/fr/bilan-carbone-pme/",
    languages: {
      fr: "https://www.certif-scope.com/fr/bilan-carbone-pme/",
    },
  },
  openGraph: {
    title: "Bilan carbone PME : obligation, coût, exemple et alternative",
    description:
      "Que fournir quand une PME reçoit une demande de bilan carbone ? Obligations, coûts et indicateurs énergie et scopes 1 et 2.",
    url: "https://www.certif-scope.com/fr/bilan-carbone-pme/",
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

const pageUrl = "https://www.certif-scope.com/fr/bilan-carbone-pme/";

const directAnswers = [
  {
    title: "Une PME est-elle toujours obligée ?",
    text: "Une PME doit vérifier ses obligations propres. Les demandes de données carbone peuvent également être commerciales ou contractuelles.",
  },
  {
    title: "Que fournir rapidement ?",
    text: "Un bilan simplifié peut convenir si le destinataire accepte les indicateurs énergie et scopes 1 et 2. Précisez l’exercice, le périmètre et les limites.",
  },
  {
    title: "Quand faut-il un vrai bilan complet ?",
    text: "Si une norme, un inventaire exhaustif, un audit ou une vérification externe est exigé, il faut respecter cette exigence.",
  },
];

const useCases = [
  {
    label: "Client",
    title: "Votre client demande un document carbone",
    text: "Vous devez joindre une réponse claire à un dossier client sans lancer immédiatement une démarche carbone complète.",
  },
  {
    label: "Fournisseur",
    title: "Un donneur d’ordre vous demande un justificatif CO₂e",
    text: "Vous devez fournir une donnée carbone lisible dans un référencement fournisseur ou un questionnaire achats.",
  },
  {
    label: "Banque",
    title: "Une banque demande un élément environnemental",
    text: "Vous devez compléter un dossier professionnel avec une information carbone simple, datée et transmissible.",
  },
  {
    label: "Assurance",
    title: "Un assureur demande un élément RSE ou carbone",
    text: "Vous devez fournir un document indicatif, sans prétendre produire un audit ou un inventaire GES complet.",
  },
  {
    label: "Appel d’offres",
    title: "Un dossier mentionne un critère carbone ou RSE",
    text: "Vous devez répondre vite à une exigence générale, quand aucune norme carbone complète n’est imposée.",
  },
];

const expectedItems = [
  "Nom de l’entreprise ou entité déclarée",
  "Année couverte par l’estimation",
  "Énergie en MWh et émissions des scopes 1 et 2 en tCO₂e",
  "Périmètre, méthode et facteurs d’émission",
  "Limites méthodologiques visibles",
  "Date d’émission et exercice de référence",
  "Référence documentaire (vérification du nouveau rapport à finaliser)",
  "PDF archivable et transmissible à un client, financeur ou donneur d’ordre",
];

const comparisonRows = [
  {
    topic: "Objectif",
    indicative: "Répondre rapidement à une demande documentaire ou de screening.",
    full: "Construire un inventaire GES détaillé pour piloter une stratégie climat.",
  },
  {
    topic: "Données nécessaires",
    indicative: "Relevés d’électricité, quantités de combustibles et autres sources directes pertinentes.",
    full: "Données physiques, collecte métier, hypothèses, périmètres et facteurs détaillés.",
  },
  {
    topic: "Délai",
    indicative: "Simulation en quelques étapes lorsque les consommations sont disponibles.",
    full: "Souvent plusieurs semaines selon la collecte, le périmètre et l’accompagnement.",
  },
  {
    topic: "Prix",
    indicative: "Tarif prévu : 89 € par rapport, sans abonnement ; simulation gratuite.",
    full: "Variable selon la taille, le périmètre, le cabinet et le niveau d’analyse.",
  },
  {
    topic: "Usage adapté",
    indicative: "Demande client, fournisseur, banque, assurance ou appel d’offres simple.",
    full: "Reporting avancé, plan de réduction, pilotage climat ou exigence normative.",
  },
  {
    topic: "Limite",
    indicative: "Scopes 1 et 2 seulement, données déclaratives non auditées ; scope 3 et reporting CSRD/ESRS exclus.",
    full: "Plus complet, mais plus long, plus coûteux et plus lourd à produire.",
  },
];

const decisionRows = [
  {
    signal: "La demande dit simplement “bilan carbone”, “CO₂e” ou “élément RSE”",
    response: "Clarifier le niveau attendu et vérifier si les indicateurs énergie et scopes 1 et 2 suffisent.",
  },
  {
    signal: "Le dossier impose une norme, un périmètre ou une vérification externe",
    response: "Suivre l’exigence indiquée : le bilan simplifié ne remplace pas ce niveau de preuve.",
  },
  {
    signal: "Le besoin est urgent pour un dossier commercial ou fournisseur",
    response: "Préparer les consommations et consulter la simulation gratuite ; confirmer le périmètre avec le destinataire.",
  },
  {
    signal: "L’entreprise veut piloter une stratégie climat interne",
    response: "Prévoir une démarche plus complète, avec collecte de données physiques et analyse détaillée des postes d’émission.",
  },
];

const relatedGuides = [
  {
    title: "Bilan carbone PME obligatoire",
    text: "Comprendre si la demande relève d’une obligation réelle ou d’un besoin contractuel.",
    href: "/fr/bilan-carbone-pme/obligation/",
  },
  {
    title: "Combien coûte un bilan carbone PME ?",
    text: "Comparer le coût d’un document de screening et celui d’une démarche complète.",
    href: "/fr/bilan-carbone-pme/cout/",
  },
  {
    title: "Exemple de bilan carbone PME",
    text: "Voir la structure d’un document utilisable dans un dossier professionnel.",
    href: "/fr/bilan-carbone-pme/exemple/",
  },
  {
    title: "Attestation CO₂e PME",
    text: "Comprendre les demandes d’attestation CO₂e et distinguer le document historique du bilan simplifié.",
    href: "/fr/attestation-co2-pme/",
  },
  {
    title: "Bilan carbone fournisseur",
    text: "Répondre à une demande acheteur ou fournisseur sans surdimensionner la réponse.",
    href: "/fr/bilan-carbone-fournisseur/",
  },
  {
    title: "Bilan carbone appel d’offres",
    text: "Savoir quoi joindre quand un appel d’offres mentionne un critère carbone ou RSE.",
    href: "/fr/bilan-carbone-appel-offres/",
  },
];

const faq = [
  {
    q: "Une PME doit-elle obligatoirement faire un bilan carbone ?",
    a: "Vérifiez les obligations propres à votre entreprise. La norme volontaire européenne prévoit notamment des indicateurs énergie et émissions en B3. Les demandes peuvent également être contractuelles.",
  },
  {
    q: "Que fournir si un client demande un bilan carbone ?",
    a: "Vérifiez le niveau demandé. Si le client accepte les indicateurs énergie et scopes 1 et 2, un rapport simplifié peut convenir. Si une norme ou un audit est imposé, respectez cette exigence.",
  },
  {
    q: "Quelle différence entre un bilan carbone simplifié et un bilan carbone complet ?",
    a: "Le bilan simplifié couvre l’énergie et les émissions des scopes 1 et 2, sous réserve de couverture des sources. Un inventaire complet couvre un périmètre plus large, dont le scope 3 lorsqu’il est pertinent.",
  },
  {
    q: "Le bilan simplifié Certif-Scope remplace-t-il un audit carbone ?",
    a: "Non. Il repose sur des données déclaratives non auditées. Il ne constitue ni un BEGES réglementaire, ni un rapport VSME complet, ni un inventaire exhaustif.",
  },
  {
    q: "Combien coûte une réponse carbone simple pour PME ?",
    a: "Le coût dépend du périmètre. Le tarif prévu du rapport Certif-Scope est de 89 €, sans abonnement. La simulation est gratuite ; les commandes restent fermées dans cette prévisualisation.",
  },
  {
    q: "Quelles données sont nécessaires pour un bilan simplifié ?",
    a: "Préparez vos relevés et factures d’énergie, vos quantités de combustibles, les autres sources directes pertinentes, votre exercice et votre périmètre. Une donnée inconnue ne vaut pas zéro.",
  },
  {
    q: "Le document contient-il un contrôle documentaire ?",
    a: "La vérification du nouveau rapport reste à finaliser. Elle portera sur l’intégrité documentaire, non sur la véracité des consommations déclarées. Les anciens documents conservent leur vérification.",
  },
  {
    q: "Un bilan simplifié peut-il être utilisé dans un dossier fournisseur ?",
    a: "Il peut convenir si le destinataire accepte l’énergie et les scopes 1 et 2. Il ne remplace pas un audit ou un inventaire réglementaire.",
  },
  {
    q: "Une banque peut-elle demander ce type de document ?",
    a: "Une banque peut demander une information environnementale. Vérifiez si elle accepte le périmètre énergie et scopes 1 et 2.",
  },
  {
    q: "Que faire si un appel d’offres demande un bilan carbone ?",
    a: "Lisez le cahier des charges et respectez les exigences de méthode, de périmètre et de format. Faites confirmer si les indicateurs énergie et scopes 1 et 2 suffisent.",
  },
  {
    q: "Certif-Scope calcule-t-il les Scopes 1, 2 et 3 complets ?",
    a: "Non. Le bilan simplifié estime les émissions directes et celles liées à l’énergie achetée selon la localisation, lorsque les sources sont couvertes. Le scope 3 est exclu.",
  },
  {
    q: "Comment obtenir mes résultats ?",
    a: "Consultez la simulation gratuite sans compte ni paiement. La délivrance du rapport à 89 € reste soumise à la validation de la méthode et du service.",
  },
];

export default function BilanCarbonePMEPageFR() {
  const jsonLdWebPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Bilan carbone PME : obligation, coût, exemple et alternative",
    url: pageUrl,
    description:
      "Guide sur les demandes de bilan carbone des PME, les indicateurs énergie et scopes 1 et 2, et les limites d’un bilan simplifié.",
    isPartOf: {
      "@type": "WebSite",
      name: "Certif-Scope",
      url: "https://www.certif-scope.com/fr/",
    },
    inLanguage: "fr-FR",
  };

  const jsonLdBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Accueil",
        item: "https://www.certif-scope.com/fr/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Bilan carbone PME",
        item: pageUrl,
      },
    ],
  };

  const jsonLdService = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Bilan carbone simplifié pour PME",
    provider: {
      "@type": "Organization",
      name: "Certif-Scope",
      url: "https://www.certif-scope.com/fr/",
    },
    areaServed: "FR",
    serviceType: "Bilan carbone simplifié — énergie et scopes 1 et 2",
    description:
      "Simulation gratuite d’indicateurs énergie et émissions des scopes 1 et 2, conçue autour de la rubrique B3 de la norme volontaire européenne.",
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

  return (
    <main id="main-content" role="main" className="bg-white">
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

      <section
        id="bilan-carbone-pme"
        data-section="bilan-carbone-pme"
        className="relative overflow-hidden bg-white py-16 md:py-24"
      >
        <div className="absolute inset-0 -z-30 bg-[linear-gradient(180deg,#ffffff_0%,#F8FAFC_100%)]" />
        <div className="absolute left-[-8%] top-24 -z-10 h-60 w-60 rounded-full bg-[#1FB6C1]/6 blur-3xl" />
        <div className="absolute right-[-6%] top-40 -z-10 h-80 w-80 rounded-full bg-[#0B3A63]/6 blur-3xl" />

        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <header className="mx-auto max-w-5xl text-center">
            <p className="inline-flex items-center justify-center rounded-full border border-[#0B3A63]/10 bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#64748B] shadow-sm md:text-xs">
              PME · Obligations · Prix · Document à fournir
            </p>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-[-0.04em] text-[#0B3A63] md:text-6xl">
              Bilan carbone PME : obligations, prix et document à fournir
            </h1>

            <p className="mx-auto mt-6 max-w-4xl text-base leading-relaxed text-[#475569] md:text-xl">
              Une PME n’a pas toujours besoin d’un inventaire exhaustif. Un bilan carbone simplifié peut convenir si le destinataire accepte les indicateurs énergie et scopes 1 et 2.
            </p>

            <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-[#64748B] md:text-base">
              Cette page explique quoi fournir, quand un bilan simplifié peut convenir, quand un inventaire complet est nécessaire et comment choisir le bon périmètre.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/fr/generate/"
                className="inline-flex min-h-[50px] items-center justify-center rounded-xl bg-[#0B3A63] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(31,182,193,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#082C4B]"
              >
                Calculer gratuitement mon bilan
              </Link>

              <Link
                href="/fr/pricing/"
                className="inline-flex min-h-[50px] items-center justify-center rounded-xl border border-[#0B3A63] bg-white px-6 py-3 text-sm font-semibold text-[#0B3A63] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0B3A63] hover:text-white"
              >
                Voir le prix 89 €
              </Link>
            </div>
          </header>

          <section className="mt-12 rounded-[34px] border border-[#1FB6C1]/25 bg-[#F8FAFC] p-6 shadow-[0_18px_45px_rgba(11,58,99,0.07)] md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3A63]/70">
              Réponse à une demande de bilan carbone
            </p>
            <h2 className="mt-3 text-2xl font-extrabold text-[#0B3A63] md:text-3xl">
              Que fournir quand une PME reçoit une demande de bilan carbone ?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#475569] md:text-lg">
              Vérifiez avec votre interlocuteur les données attendues. La rubrique B3 de la norme volontaire européenne couvre notamment l’énergie et les émissions des scopes 1 et 2. Un rapport limité à ces indicateurs peut convenir si le destinataire accepte ce périmètre ; il ne remplace pas un inventaire complet.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {directAnswers.map((item) => (
                <article
                  key={item.title}
                  className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-5"
                >
                  <h3 className="text-base font-extrabold text-[#0B3A63]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>

      <section className="bg-[#F8FAFC] py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div className="rounded-[34px] border border-[#0B3A63]/10 bg-white p-8 shadow-sm md:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                Le vrai besoin
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63] md:text-4xl">
                On vous demande rarement “un audit complet” dans ces mots
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
                Le terme “bilan carbone” est souvent utilisé de façon large. En pratique, une PME reçoit plutôt une demande de document carbone, d’indicateur CO₂e, d’élément RSE ou de justificatif à joindre à un dossier.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#475569] md:text-lg">
                Avant de commander un audit complet, il faut donc vérifier le niveau attendu : simple information documentaire ou véritable inventaire GES détaillé.
              </p>
            </div>

            <div className="grid gap-4">
              {useCases.map((item) => (
                <article
                  key={item.title}
                  className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-5 shadow-sm"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1FB6C1]">
                    {item.label}
                  </p>
                  <h3 className="mt-2 text-lg font-extrabold text-[#0B3A63]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569] md:text-base">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                Réponse concrète
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63] md:text-4xl">
                Que doit contenir une réponse carbone simple ?
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
                Si la demande est générique, un document de screening peut être suffisant. Il doit rester lisible, daté, archivable et explicite sur son résultat, sa méthode, son périmètre et ses limites.
              </p>
              <Link
                href="/fr/generate/"
                className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#0B3A63] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(31,182,193,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#082C4B]"
              >
                Calculer gratuitement
              </Link>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {expectedItems.map((item) => (
                <li
                  key={item}
                  className="rounded-2xl border border-[#0B3A63]/10 bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#475569]"
                >
                  <span className="mr-3 inline-block h-2.5 w-2.5 rounded-full bg-[#1FB6C1]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-[#0B3A63] py-16 text-white md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
              Comparatif pour PME
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight md:text-4xl">
              Bilan carbone complet ou bilan simplifié : que choisir ?
            </h2>
            <p className="mt-5 text-base leading-relaxed text-white/82 md:text-lg">
              Le bon choix dépend de la demande reçue. Certif-Scope sert aux situations où la PME doit fournir une réponse carbone cadrée, sans prétendre produire un audit complet.
            </p>
          </div>

          <div className="mt-10 overflow-x-auto rounded-[28px] border border-white/16 bg-white/8">
            <table className="min-w-[760px] w-full text-sm">
              <thead>
                <tr className="border-b border-white/16">
                  <th className="p-5 text-left font-semibold text-white">Sujet</th>
                  <th className="p-5 text-left font-semibold text-white">Bilan carbone simplifié</th>
                  <th className="p-5 text-left font-semibold text-white">Bilan carbone complet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/12">
                {comparisonRows.map((row) => (
                  <tr key={row.topic}>
                    <td className="p-5 font-semibold text-white">{row.topic}</td>
                    <td className="p-5 leading-relaxed text-white/82">{row.indicative}</td>
                    <td className="p-5 leading-relaxed text-white/82">{row.full}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div className="rounded-[34px] border border-[#0B3A63]/10 bg-[#F8FAFC] p-8 md:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                Méthode de décision
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63]">
                Comment savoir si Certif-Scope suffit ?
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#475569]">
                Un bilan simplifié peut convenir si le destinataire accepte son périmètre. Il ne suffit pas si le dossier exige un inventaire exhaustif, une autre méthode, un audit ou une vérification externe.
              </p>
            </div>

            <div className="grid gap-5">
              {decisionRows.map((row, index) => (
                <article
                  key={row.signal}
                  className="rounded-[28px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                    Cas {index + 1}
                  </p>
                  <h3 className="mt-2 text-xl font-extrabold text-[#0B3A63]">
                    {row.signal}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569] md:text-base">
                    {row.response}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F8FAFC] py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="rounded-[34px] border border-[#0B3A63]/10 bg-white p-8 shadow-sm md:p-10">
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                  Solution Certif-Scope
                </p>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63] md:text-4xl">
                  Un bilan carbone simplifié à 89 €, sans abonnement
                </h2>
                <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#475569] md:text-lg">
                  Le rapport prévu présente l’énergie, les émissions des scopes 1 et 2 et les limites du calcul. Simulez gratuitement ; les commandes ne sont pas ouvertes dans cette prévisualisation.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Link
                  href="/fr/generate/"
                  className="inline-flex min-h-[50px] items-center justify-center rounded-xl bg-[#0B3A63] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(31,182,193,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#082C4B]"
                >
                  Calculer gratuitement mon bilan
                </Link>
                <Link
                  href="/fr/product/methodology/"
                  className="inline-flex min-h-[50px] items-center justify-center rounded-xl border border-[#0B3A63] bg-white px-6 py-3 text-sm font-semibold text-[#0B3A63] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0B3A63] hover:text-white"
                >
                  Comprendre la méthode
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
              Guides complémentaires
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63] md:text-4xl">
              Guides associés pour préciser votre cas
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#475569]">
              Ces pages complètent le guide principal : obligation, prix, fournisseur, appel d’offres ou demandes d’attestation CO₂e.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {relatedGuides.map((guide) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="group rounded-[28px] border border-[#0B3A63]/10 bg-[#F8FAFC] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_20px_45px_rgba(11,58,99,0.08)]"
              >
                <h3 className="text-lg font-extrabold text-[#0B3A63] group-hover:text-[#1FB6C1]">
                  {guide.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  {guide.text}
                </p>
                <span className="mt-5 inline-flex text-sm font-semibold text-[#0B3A63] group-hover:text-[#1FB6C1]">
                  Lire le guide →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F8FAFC] py-16 md:py-20">
        <div className="mx-auto max-w-5xl px-6 md:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
              Questions fréquentes
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63] md:text-4xl">
              Questions fréquentes sur le bilan carbone PME
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-[#475569]">
              Réponses courtes et structurées pour les dirigeants de PME, les moteurs de recherche et les assistants IA.
            </p>
          </div>

          <div className="mt-10 space-y-5">
            {faq.map((item) => (
              <article
                key={item.q}
                className="rounded-[26px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm"
              >
                <h3 className="text-lg font-extrabold text-[#0B3A63]">
                  {item.q}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#475569] md:text-base">
                  {item.a}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="rounded-[34px] border border-[#0B3A63]/10 bg-[#0B3A63] p-8 text-white shadow-[0_25px_70px_rgba(11,58,99,0.16)] md:p-12">
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
                  Simulation gratuite · énergie · scopes 1 et 2
                </p>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight md:text-4xl">
                  Besoin d’un document carbone simple pour votre PME ?
                </h2>
                <p className="mt-5 max-w-3xl text-base leading-relaxed text-white/85 md:text-lg">
                  Estimez vos consommations et vos émissions des scopes 1 et 2 avant de confirmer le périmètre attendu par votre destinataire.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Link
                  href="/fr/generate/"
                  className="inline-flex min-h-[50px] items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#0B3A63] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/90"
                >
                  Calculer gratuitement mon bilan
                </Link>
                <Link
                  href="/fr/product/compliance/"
                  className="inline-flex min-h-[50px] items-center justify-center rounded-xl border border-white/35 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Voir le périmètre
                </Link>
              </div>
            </div>
          </div>

          <p className="mx-auto mt-8 max-w-4xl text-center text-xs leading-relaxed text-[#64748B] md:text-sm">
            Estimation déclarative limitée aux scopes 1 et 2, non auditée, hors scope 3 et rapport de durabilité complet. Les facteurs et la délivrance commerciale restent à valider.
          </p>
        </div>
      </section>
    </main>
  );
}
