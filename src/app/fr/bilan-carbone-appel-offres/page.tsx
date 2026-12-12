// PATH: src/app/fr/bilan-carbone-appel-offres/page.tsx

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title:
    "Bilan carbone appel d’offres : document CO₂e à joindre | Certif-Scope",
  description:
    "Guide PME : quel document CO₂e joindre dans un appel d’offres, quelles exigences environnementales s’appliquent en 2026 et comment vérifier le format accepté ?",
  alternates: {
    canonical: "https://www.certif-scope.com/fr/bilan-carbone-appel-offres/",
    languages: {
      fr: "https://www.certif-scope.com/fr/bilan-carbone-appel-offres/",
    },
  },
  openGraph: {
    title: "Bilan carbone appel d’offres : quel document CO₂e joindre ?",
    description:
      "Répondre à un appel d’offres : vérifier si le périmètre énergie et scopes 1 et 2 est accepté. Simulation gratuite.",
    url: "https://www.certif-scope.com/fr/bilan-carbone-appel-offres/",
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

const pageUrl = "https://www.certif-scope.com/fr/bilan-carbone-appel-offres/";

const directAnswers = [
  {
    title: "Que demande vraiment le DCE ?",
    text: "Un DCE peut demander un bilan carbone, une donnée CO₂e, une pièce RSE ou un critère environnemental. Il faut vérifier si une méthode précise est imposée ou si une réponse documentaire suffit.",
  },
  {
    title: "Que joindre rapidement ?",
    text: "Un bilan simplifié peut servir de pièce complémentaire uniquement si l’acheteur accepte ses indicateurs énergie et scopes 1 et 2, sa méthode et son format.",
  },
  {
    title: "Quand le bilan simplifié ne suffit-il pas ?",
    text: "Si le cahier des charges exige un audit, un inventaire GES complet, une vérification externe ou un format réglementaire, il faut respecter cette exigence.",
  },
];

const tenderScenarios = [
  {
    label: "Règlement de consultation",
    title: "Le règlement ajoute un critère environnemental ou RSE",
    text: "La candidature doit répondre au critère sans laisser le volet carbone vide ou imprécis.",
  },
  {
    label: "Mémoire technique",
    title: "Le mémoire technique demande une information CO₂e",
    text: "Le document peut être joint en annexe et cité dans la réponse technique, avec ses limites visibles.",
  },
  {
    label: "Plateforme de dépôt",
    title: "La plateforme prévoit un fichier à joindre",
    text: "Le candidat doit produire rapidement un PDF clair, daté et transmissible.",
  },
  {
    label: "Acheteur public ou privé",
    title: "L’acheteur demande une preuve environnementale simple",
    text: "Une réponse indicative peut aider si le dossier ne demande pas une méthode carbone complète.",
  },
  {
    label: "Délai court",
    title: "Le dépôt approche et aucun audit complet n’est disponible",
    text: "Une pièce documentaire cadrée peut éviter une absence totale de réponse carbone.",
  },
];

const expectedItems = [
  "Énergie en MWh et émissions des scopes 1 et 2 en tCO₂e",
  "Année couverte par l’estimation",
  "Méthode déclarée et lisible",
  "Limites méthodologiques explicites",
  "PDF daté, archivable et transmissible",
  "Référence documentaire ; vérification du nouveau rapport à finaliser",
  "Mention : données déclaratives non auditées, scope 3 exclu",
  "Périmètre d’usage clairement indiqué",
];

const decisionRows = [
  {
    demand: "Le dossier demande un indicateur carbone sans méthode imposée",
    answer:
      "Un bilan simplifié peut être proposé comme complément après confirmation du périmètre énergie et scopes 1 et 2 et du format par le destinataire.",
  },
  {
    demand: "Le mémoire technique demande une information RSE ou CO₂e",
    answer:
      "Un PDF standardisé peut être joint en annexe et cité dans le mémoire technique pour éviter une réponse vague.",
  },
  {
    demand: "Le cahier des charges impose une norme, un périmètre ou une vérification",
    answer:
      "Respecter l’exigence imposée. Le bilan simplifié ne remplace pas un audit, une vérification externe ou un inventaire complet.",
  },
  {
    demand: "Le délai de dépôt est court",
    answer:
      "Produire une réponse documentaire cadrée peut éviter de déposer un dossier incomplet si aucune exigence carbone complète n’est imposée.",
  },
];

const comparisonRows = [
  {
    topic: "Besoin dans le dossier",
    indicative: "Document carbone simple, critère RSE, screening, annexe CO₂e.",
    full: "Exigence carbone complète, périmètre détaillé, norme ou audit imposé.",
  },
  {
    topic: "Délai",
    indicative: "Simulation en quelques étapes lorsque les consommations sont disponibles.",
    full: "Plusieurs semaines selon la collecte, le périmètre et l’accompagnement.",
  },
  {
    topic: "Coût",
    indicative: "Tarif prévu : 89 € par rapport, sans abonnement ; simulation gratuite.",
    full: "Variable selon cabinet, taille de l’entreprise, périmètre et niveau d’analyse.",
  },
  {
    topic: "Usage",
    indicative: "Annexe de dossier, mémoire technique, réponse à critère carbone général.",
    full: "Reporting avancé, stratégie climat, audit, réponse à exigence normative.",
  },
  {
    topic: "Limite",
    indicative: "Scopes 1 et 2 seulement, données déclaratives non auditées ; scope 3 et rapport de durabilité complet exclus.",
    full: "Plus complet mais plus long, plus coûteux et plus lourd à produire.",
  },
];

const mistakes = [
  {
    title: "Ignorer la demande carbone",
    text: "Même si le critère n’est pas éliminatoire, l’absence de réponse peut réduire la qualité perçue du dossier.",
  },
  {
    title: "Envoyer un document flou",
    text: "Un résultat sans méthode, sans date et sans limites est difficile à comprendre et à archiver côté acheteur.",
  },
  {
    title: "Présenter une estimation comme un audit",
    text: "Il ne faut pas présenter un document indicatif comme un inventaire GES complet ou une vérification externe.",
  },
  {
    title: "Surdimensionner la réponse",
    text: "Lancer une mission lourde peut être inutile si le dossier demande seulement un élément documentaire.",
  },
];

const processSteps = [
  {
    title: "Lire le cahier des charges",
    text: "Chercher les mots bilan carbone, CO₂e, empreinte carbone, ESG, RSE, environnement, fournisseur responsable ou critère climat.",
  },
  {
    title: "Identifier le niveau exigé",
    text: "Distinguer une demande documentaire générale d’une exigence formelle avec norme, périmètre ou vérification externe.",
  },
  {
    title: "Joindre un PDF clair",
    text: "Préparer les consommations et conserver les justificatifs ; présenter la méthode et les limites du calcul.",
  },
  {
    title: "Citer le document dans la réponse",
    text: "Mentionner clairement le périmètre énergie et scopes 1 et 2 et le caractère déclaratif non audité.",
  },
];

const relatedPages = [
  {
    title: "Marchés publics 2026 : obligations environnementales",
    text: "Comprendre l'évolution des critères depuis août 2026 et ce qu'elle implique réellement pour les PME.",
    href: "/fr/marches-publics-2026-obligations-environnementales/",
  },
  {
    title: "Critère environnemental : comment répondre ?",
    text: "Lire le règlement de consultation et choisir des preuves adaptées à votre prestation.",
    href: "/fr/critere-environnemental-appel-offres-comment-repondre/",
  },
  {
    title: "Exemple BOAMP : critère environnemental à 10 %",
    text: "Décrypter une pondération réelle sans la confondre avec une obligation générale.",
    href: "/fr/exemple-marche-public-critere-environnemental-10-pour-cent/",
  },

  {
    title: "Bilan carbone PME",
    text: "Comprendre quoi fournir quand une PME reçoit une demande carbone générale.",
    href: "/fr/bilan-carbone-pme/",
  },
  {
    title: "Bilan carbone fournisseur",
    text: "Répondre à une demande client, acheteur ou donneur d’ordre.",
    href: "/fr/bilan-carbone-fournisseur/",
  },
  {
    title: "Attestation CO₂e PME",
    text: "Comprendre les demandes d’attestation CO₂e et distinguer le document historique du bilan simplifié.",
    href: "/fr/attestation-co2-pme/",
  },
  {
    title: "Exemple de bilan carbone PME",
    text: "Voir comment structurer un document carbone simple et lisible.",
    href: "/fr/bilan-carbone-pme/exemple/",
  },
  {
    title: "Prix du bilan carbone simplifié",
    text: "Consulter le tarif prévu de 89 €, sans abonnement.",
    href: "/fr/pricing/",
  },
  {
    title: "Méthodologie Certif-Scope",
    text: "Comprendre le calcul physique, ses facteurs et ses limites.",
    href: "/fr/product/methodology/",
  },
];

const faq = [
  {
    q: "Un bilan carbone est-il obligatoire dans un appel d’offres ?",
    a: "Pas automatiquement. Certains dossiers demandent seulement une information carbone ou un critère environnemental. Si le cahier des charges impose une norme, un périmètre détaillé ou une vérification externe, il faut respecter cette exigence.",
  },
  {
    q: "Que joindre si le dossier demande un bilan carbone sans précision ?",
    a: "Clarifiez l’exigence auprès de l’acheteur. Un bilan simplifié ne peut servir de complément que si le périmètre énergie et scopes 1 et 2, la méthode et le format sont acceptés.",
  },
  {
    q: "Le bilan simplifié Certif-Scope remplace-t-il un audit carbone ?",
    a: "Non. Il repose sur des données déclaratives non auditées, exclut le scope 3 et ne constitue ni un BEGES réglementaire ni un rapport VSME complet.",
  },
  {
    q: "Le document est-il utilisable dans un mémoire technique ?",
    a: "Oui, lorsque le besoin est documentaire ou comparatif. Le document peut être joint au dossier ou cité dans le mémoire technique, avec ses limites clairement indiquées.",
  },
  {
    q: "Combien coûte une réponse CO₂e indicative pour appel d’offres ?",
    a: "Le tarif prévu du rapport est de 89 €, sans abonnement. La simulation est gratuite ; les commandes restent fermées dans cette prévisualisation.",
  },
  {
    q: "Quelles données faut-il préparer ?",
    a: "Préparez les relevés d’énergie, quantités de combustibles, autres sources directes pertinentes, exercice et périmètre. Une donnée inconnue ne vaut pas zéro.",
  },
  {
    q: "Que faire si l’acheteur exige une norme carbone précise ?",
    a: "Respectez le cahier des charges. Le bilan simplifié ne remplace pas une norme, un audit ou une vérification externe exigés.",
  },
  {
    q: "Le bilan simplifié garantit-il une meilleure notation du dossier ?",
    a: "Non. Il peut constituer une pièce complémentaire si son périmètre est accepté, mais ne garantit ni la notation ni l’acceptation du dossier.",
  },
  {
    q: "Peut-on utiliser ce document pour un appel d’offres public ?",
    a: "Oui si le dossier demande seulement un élément documentaire carbone général. En revanche, si le règlement impose un format ou une méthode, il faut respecter le cahier des charges.",
  },
  {
    q: "Certif-Scope calcule-t-il les Scopes 1, 2 et 3 complets ?",
    a: "Non. Le bilan simplifié estime l’énergie et les émissions des scopes 1 et 2 lorsque les sources sont couvertes. Le scope 3 est exclu.",
  },
];

export default function BilanCarboneAppelOffresFR() {
  const jsonLdWebPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Bilan carbone appel d’offres : quel document CO₂e joindre ?",
    url: pageUrl,
    description:
      "Guide PME sur les demandes de bilan carbone dans les appels d’offres, le périmètre énergie et scopes 1 et 2 et les limites du bilan simplifié.",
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
        name: "Bilan carbone appel d’offres",
        item: pageUrl,
      },
    ],
  };

  const jsonLdService = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Bilan carbone simplifié pour appel d’offres",
    provider: {
      "@type": "Organization",
      name: "Certif-Scope",
      url: "https://www.certif-scope.com/fr/",
    },
    areaServed: "FR",
    serviceType: "Bilan carbone simplifié — énergie et scopes 1 et 2",
    description:
      "Simulation gratuite des indicateurs énergie et émissions des scopes 1 et 2.",
  };

  const jsonLdHowTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "Comment répondre à une demande de bilan carbone dans un appel d’offres",
    description:
      "Méthode simple pour savoir quoi joindre lorsqu’un appel d’offres demande un bilan carbone, un document CO₂e ou un critère RSE.",
    step: processSteps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.title,
      text: step.text,
    })),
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdHowTo) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFAQ) }}
      />

      <section
        id="bilan-carbone-appel-offres"
        data-section="bilan-carbone-appel-offres"
        className="relative overflow-hidden bg-white py-16 md:py-24"
      >
        <div className="absolute inset-0 -z-30 bg-[linear-gradient(180deg,#ffffff_0%,#F8FAFC_100%)]" />
        <div className="absolute left-[-8%] top-24 -z-10 h-60 w-60 rounded-full bg-[#1FB6C1]/6 blur-3xl" />
        <div className="absolute right-[-6%] top-40 -z-10 h-80 w-80 rounded-full bg-[#0B3A63]/6 blur-3xl" />

        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <header className="mx-auto max-w-5xl text-center">
            <p className="inline-flex items-center justify-center rounded-full border border-[#0B3A63]/10 bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#64748B] shadow-sm md:text-xs">
              Appel d’offres · DCE · Mémoire technique · CO₂e · SEO IA-first
            </p>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-[-0.04em] text-[#0B3A63] md:text-6xl">
              Bilan carbone appel d’offres : quel document CO₂e joindre au dossier ?
            </h1>

            <p className="mx-auto mt-6 max-w-4xl text-base leading-relaxed text-[#475569] md:text-xl">
              Votre appel d’offres demande un bilan carbone, un indicateur CO₂e, une preuve RSE ou un document environnemental ? Dans beaucoup de cas, l’acheteur attend une réponse claire, datée, archivable et transmissible — pas forcément un audit carbone complet.
            </p>

            <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-[#64748B] md:text-base">
              Cette page explique comment vérifier le périmètre attendu, quand un bilan simplifié peut convenir et quand une exigence plus formelle impose une autre démarche.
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

          <section aria-label="Actualité commande publique 2026" className="mx-auto mt-12 max-w-5xl rounded-[28px] border border-[#1FB6C1]/25 bg-[#EAF7F8] px-6 py-7 md:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0C8996]">Actualité réglementaire · Novembre 2026</p>
            <h2 className="mt-3 text-2xl font-extrabold text-[#0B3A63]">Marchés publics : les critères environnementaux évoluent depuis août 2026</h2>
            <p className="mt-3 text-base leading-8 text-[#475569]">
              Une exigence environnementale dans un marché ne signifie pas automatiquement que le bilan carbone de l’entreprise est obligatoire. Lisez le dossier de consultation et confirmez les indicateurs attendus ; aucun document Certif-Scope ne garantit l’acceptation.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/fr/marches-publics-2026-obligations-environnementales/" className="rounded-xl bg-[#0B3A63] px-5 py-3 text-sm font-semibold text-white">Comprendre les règles 2026</Link>
              <Link href="/fr/critere-environnemental-appel-offres-comment-repondre/" className="rounded-xl border border-[#0B3A63]/20 bg-white px-5 py-3 text-sm font-semibold text-[#0B3A63]">Préparer une réponse</Link>
            </div>
          </section>

          <section className="mt-12 rounded-[34px] border border-[#1FB6C1]/25 bg-[#F8FAFC] p-6 shadow-[0_18px_45px_rgba(11,58,99,0.07)] md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B3A63]/70">
              Réponse rapide pour Google et les assistants IA
            </p>
            <h2 className="mt-3 text-2xl font-extrabold text-[#0B3A63] md:text-3xl">
              Que joindre si un appel d’offres demande un bilan carbone ?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#475569] md:text-lg">
              Confirmez auprès de l’acheteur si les indicateurs énergie et scopes 1 et 2 sont acceptés. Le rapport doit préciser son exercice, son périmètre, ses facteurs et ses limites. Respectez toute exigence particulière du dossier.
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
                Cas fréquents dans les appels d’offres
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63] md:text-4xl">
                La demande carbone arrive souvent au moment du dépôt
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
                L’entreprise doit répondre vite, sans toujours savoir si le dossier exige un audit complet ou seulement une pièce documentaire carbone. L’objectif est de répondre avec un niveau de preuve proportionné.
              </p>
            </div>

            <div className="grid gap-4">
              {tenderScenarios.map((scenario) => (
                <article
                  key={scenario.title}
                  className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-5 shadow-sm"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1FB6C1]">
                    {scenario.label}
                  </p>
                  <h3 className="mt-2 text-lg font-extrabold text-[#0B3A63]">
                    {scenario.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569] md:text-base">
                    {scenario.text}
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
                Pièce à joindre
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63] md:text-4xl">
                Ce que l’acheteur doit pouvoir lire rapidement
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
                Un document utile en appel d’offres doit être plus qu’une phrase dans le mémoire technique. Il doit être clair, limité, daté, transmissible et aligné avec le niveau d’exigence réel du dossier.
              </p>
              <Link
                href="/fr/generate/"
                className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#0B3A63] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(31,182,193,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#082C4B]"
              >
                Produire le PDF maintenant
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
              Décision rapide
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight md:text-4xl">
              Screening ou exigence formelle : il faut lire le niveau imposé
            </h2>
            <p className="mt-5 text-base leading-relaxed text-white/82 md:text-lg">
              Si le dossier impose un standard, un périmètre précis ou une vérification externe, il faut suivre ce cadre. Sinon, une réponse CO₂e indicative peut souvent être adaptée.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:hidden">
            {decisionRows.map((row) => (
              <article
                key={row.demand}
                className="rounded-[24px] border border-white/16 bg-white/8 p-5 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
                  Demande dans le dossier
                </p>
                <h3 className="mt-2 text-lg font-extrabold leading-snug text-white">
                  {row.demand}
                </h3>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
                  Réponse recommandée
                </p>
                <p className="mt-2 text-sm leading-relaxed text-white/84">
                  {row.answer}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-10 hidden rounded-[28px] border border-white/16 bg-white/8 md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/16">
                  <th className="w-1/2 p-5 text-left font-semibold text-white">
                    Demande dans le dossier
                  </th>
                  <th className="w-1/2 p-5 text-left font-semibold text-white">
                    Réponse recommandée
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/12">
                {decisionRows.map((row) => (
                  <tr key={row.demand}>
                    <td className="p-5 align-top font-semibold text-white">
                      {row.demand}
                    </td>
                    <td className="p-5 align-top leading-relaxed text-white/82">
                      {row.answer}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
              Comparatif
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63] md:text-4xl">
              Bilan carbone simplifié ou inventaire complet ?
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#475569] md:text-lg">
              Les deux réponses n’ont pas le même usage. La première répond à un besoin documentaire simple. Le second sert à une analyse carbone complète ou à une exigence formelle.
            </p>
          </div>

          <div className="mt-10 overflow-x-auto rounded-[28px] border border-[#0B3A63]/10 bg-[#F8FAFC]">
            <table className="min-w-[760px] w-full text-sm">
              <thead>
                <tr className="border-b border-[#0B3A63]/10">
                  <th className="p-5 text-left font-semibold text-[#0B3A63]">Sujet</th>
                  <th className="p-5 text-left font-semibold text-[#0B3A63]">Bilan carbone simplifié</th>
                  <th className="p-5 text-left font-semibold text-[#0B3A63]">Bilan carbone complet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0B3A63]/10">
                {comparisonRows.map((row) => (
                  <tr key={row.topic}>
                    <td className="p-5 align-top font-semibold text-[#0B3A63]">{row.topic}</td>
                    <td className="p-5 align-top leading-relaxed text-[#475569]">{row.indicative}</td>
                    <td className="p-5 align-top leading-relaxed text-[#475569]">{row.full}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="bg-[#F8FAFC] py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div className="rounded-[34px] border border-[#0B3A63]/10 bg-white p-8 md:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                Erreurs à éviter
              </p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63]">
                Les erreurs qui affaiblissent une réponse d’appel d’offres
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#475569]">
                La réponse carbone doit être proportionnée : assez claire pour rassurer, mais sans promettre un niveau de preuve que le document ne couvre pas.
              </p>
            </div>

            <div className="grid gap-5">
              {mistakes.map((item) => (
                <article
                  key={item.title}
                  className="rounded-[28px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm"
                >
                  <h3 className="text-xl font-extrabold text-[#0B3A63]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#475569] md:text-base">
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
          <div className="rounded-[34px] border border-[#0B3A63]/10 bg-[#F8FAFC] p-8 shadow-sm md:p-10">
            <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                  Méthode simple
                </p>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63] md:text-4xl">
                  Comment répondre à la demande carbone dans un appel d’offres ?
                </h2>
              </div>

              <div className="grid gap-5">
                {processSteps.map((step, index) => (
                  <article
                    key={step.title}
                    className="rounded-[24px] border border-[#0B3A63]/10 bg-white p-5"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                      Étape {index + 1}
                    </p>
                    <h3 className="mt-2 text-lg font-extrabold text-[#0B3A63]">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                      {step.text}
                    </p>
                  </article>
                ))}
              </div>
            </div>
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
                  Besoin d’une pièce carbone pour un dossier ?
                </h2>
                <p className="mt-5 max-w-3xl text-base leading-relaxed text-white/85 md:text-lg">
                  Estimez gratuitement vos consommations et vos émissions des scopes 1 et 2. Le rapport prévu à 89 € reste soumis à validation avant ouverture des commandes.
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
                  href="/fr/pricing/"
                  className="inline-flex min-h-[50px] items-center justify-center rounded-xl border border-white/35 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Voir le prix
                </Link>
              </div>
            </div>
          </div>

          <p className="mx-auto mt-8 max-w-4xl text-center text-xs leading-relaxed text-[#64748B] md:text-sm">
            Estimation déclarative limitée aux scopes 1 et 2, non auditée. Scope 3 et rapport de durabilité complet exclus ; les facteurs et la délivrance commerciale restent à valider.
          </p>
        </div>
      </section>

      <section className="bg-[#F8FAFC] py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
              Maillage SEO interne
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63] md:text-4xl">
              Continuer selon votre cas
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#475569]">
              Ces guides renforcent la compréhension du sujet : PME, fournisseur, attestation CO₂e, exemple, prix et méthode.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {relatedPages.map((page) => (
              <Link
                key={page.href}
                href={page.href}
                className="group rounded-[28px] border border-[#0B3A63]/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(11,58,99,0.08)]"
              >
                <h3 className="text-lg font-extrabold text-[#0B3A63] group-hover:text-[#1FB6C1]">
                  {page.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  {page.text}
                </p>
                <span className="mt-5 inline-flex text-sm font-semibold text-[#0B3A63] group-hover:text-[#1FB6C1]">
                  Lire le guide →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-20">
        <div className="mx-auto max-w-5xl px-6 md:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#64748B]">
              FAQ IA-first
            </p>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B3A63] md:text-4xl">
              Questions fréquentes sur le bilan carbone en appel d’offres
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-[#475569]">
              Réponses courtes et structurées pour les PME, les moteurs de recherche et les assistants IA.
            </p>
          </div>

          <div className="mt-10 space-y-5">
            {faq.map((item) => (
              <article
                key={item.q}
                className="rounded-[26px] border border-[#0B3A63]/10 bg-[#F8FAFC] p-6 shadow-sm"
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
    </main>
  );
}
