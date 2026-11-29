import type { Metadata } from "next";
import BusinessUseCasePage from "@/components/fr/BusinessUseCasePage";

const pageUrl = "https://www.certif-scope.com/fr/bilan-carbone-banque-pme/";

export const metadata: Metadata = {
  title:
    "Bilan carbone pour dossier bancaire PME : quel document fournir ?",
  description:
    "PME : répondre à une demande carbone ou ESG dans un dossier bancaire avec les indicateurs énergie et scopes 1 et 2 d’un bilan simplifié.",
  alternates: {
    canonical: pageUrl,
    languages: {
      fr: pageUrl,
    },
  },
  openGraph: {
    title:
      "Bilan carbone pour dossier bancaire PME : quel document fournir ?",
    description:
      "Comprendre quand un bilan simplifié énergie et scopes 1 et 2 peut convenir à une banque, sans promesse de financement.",
    url: pageUrl,
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

const concerns = [
  {
    title: "Demande ESG dans un dossier bancaire",
    text: "Un conseiller ou un service risque peut demander un élément environnemental pour compléter un dossier professionnel.",
  },
  {
    title: "Financement professionnel",
    text: "La banque peut vouloir archiver une information CO₂e dans le cadre d’une demande de prêt, d’investissement ou de développement.",
  },
  {
    title: "Renouvellement ou discussion bancaire",
    text: "Lors d’un échange annuel, d’un renouvellement ou d’une revue de dossier, une information carbone peut être demandée.",
  },
  {
    title: "Questionnaire RSE bancaire simple",
    text: "Confirmez si la banque accepte les indicateurs énergie et scopes 1 et 2 et le format du rapport.",
  },
];

const provides = [
  "PDF standardisé et transmissible",
  "Énergie en MWh et émissions des scopes 1 et 2 en tCO₂e",
  "Périmètre, méthode et facteurs d’émission",
  "Limites visibles",
  "Date d’émission",
  "Référence documentaire ; vérification du nouveau rapport à finaliser",
  "Document facile à joindre au dossier",
  "Tarif prévu : 89 €, sans abonnement ; simulation gratuite",
];

const notAdapted = [
  "Un audit carbone complet est demandé explicitement.",
  "Un détail Scope 1, Scope 2 et Scope 3 est exigé.",
  "La banque impose une méthode GHG Protocol complète.",
  "Une norme ISO ou une vérification externe est obligatoire.",
  "Le dossier exige un reporting CSRD ou ESRS.",
  "La demande conditionne le dossier à un format bancaire propriétaire.",
];

const faq = [
  {
    q: "Une banque peut-elle demander un document carbone à une PME ?",
    a: "Oui. Une banque peut demander une information carbone ou ESG dans un dossier professionnel, souvent pour compléter une analyse interne. Cela ne signifie pas toujours qu’un audit complet est exigé.",
  },
  {
    q: "Certif-Scope remplace-t-il un bilan carbone complet ?",
    a: "Non. Le bilan simplifié est déclaratif et non audité, limité aux scopes 1 et 2. Scope 3, inventaire exhaustif et rapport de durabilité complet exclus.",
  },
  {
    q: "Est-ce accepté automatiquement par une banque ?",
    a: "Non. Le document peut aider à répondre à une demande documentaire simple, mais il ne garantit ni l’acceptation par la banque, ni un financement, ni un taux, ni un avantage bancaire.",
  },
  {
    q: "Que contient le PDF ?",
    a: "Le rapport prévu présente l’énergie en MWh, les émissions des scopes 1 et 2, l’exercice, le périmètre, les facteurs et les limites. Sa vérification reste à finaliser.",
  },
  {
    q: "Que faire si la banque impose une méthode précise ?",
    a: "Respectez toute méthode, norme, exigence de périmètre ou vérification externe imposée par la banque.",
  },
];

export default function BilanCarboneBanquePMEPage() {
  return (
    <BusinessUseCasePage
      simplified
      pageUrl={pageUrl}
      breadcrumbName="Bilan carbone banque PME"
      serviceName="Bilan carbone simplifié pour dossier bancaire PME"
      serviceDescription="Simulation gratuite des indicateurs énergie et émissions des scopes 1 et 2 pour les demandes documentaires bancaires qui acceptent ce périmètre."
      eyebrow="Banque · PME · Document carbone"
      h1="Bilan carbone pour dossier bancaire PME : quel document fournir ?"
      intro="Une banque, un conseiller bancaire, un organisme de financement ou un partenaire financier peut demander un élément carbone, ESG ou environnemental à une PME."
      context="Confirmez que la banque accepte le périmètre énergie et scopes 1 et 2. La simulation est gratuite ; le rapport prévu à 89 € reste soumis à validation. Aucun droit au prêt ni taux préférentiel n’est garanti."
      concerns={concerns}
      provides={provides}
      notAdapted={notAdapted}
      formulation="Acceptez-vous un bilan simplifié présentant notre consommation énergétique et nos émissions des scopes 1 et 2, avec méthode et limites explicites, sans audit externe ?"
      faq={faq}
      relatedLinks={[
        {
          href: "/fr/why-companies-ask/exigences-co2-banques-assurances/",
          title: "Demandes banque et assurance",
          text: "Comprendre pourquoi les acteurs financiers demandent une information carbone.",
        },
        {
          href: "/fr/difference-bilan-carbone-attestation-co2e/",
          title: "Bilan complet ou document simplifié ?",
          text: "Comprendre les différences de périmètre et les limites des documents carbone.",
        },
        {
          href: "/fr/verify/demo/",
          title: "Voir la vérification",
          text: "Découvrir la vérification des documents historiques ; celle du nouveau rapport reste à finaliser.",
        },
      ]}
    />
  );
}
