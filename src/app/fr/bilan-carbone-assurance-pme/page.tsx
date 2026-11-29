import type { Metadata } from "next";
import BusinessUseCasePage from "@/components/fr/BusinessUseCasePage";

const pageUrl =
  "https://www.certif-scope.com/fr/bilan-carbone-assurance-pme/";

export const metadata: Metadata = {
  title:
    "Bilan carbone assurance PME : répondre à une demande carbone ou ESG",
  description:
    "Répondre à une demande carbone ou ESG d’un assureur avec les indicateurs énergie et scopes 1 et 2 d’un bilan simplifié.",
  alternates: {
    canonical: pageUrl,
    languages: {
      fr: pageUrl,
    },
  },
  openGraph: {
    title:
      "Bilan carbone assurance PME : répondre à une demande carbone ou ESG",
    description:
      "Comprendre quand un bilan simplifié énergie et scopes 1 et 2 peut convenir à un assureur, sans garantie d’acceptation ou de baisse de prime.",
    url: pageUrl,
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

const concerns = [
  {
    title: "Questionnaire assurance",
    text: "Un assureur peut demander une information environnementale dans un questionnaire entreprise ou une revue de risque.",
  },
  {
    title: "Renouvellement de contrat",
    text: "Une information CO₂e peut être demandée lors d’un renouvellement, d’une mise à jour de dossier ou d’un échange courtier.",
  },
  {
    title: "Évaluation extra-financière",
    text: "Certaines plateformes de risque ou d’assurance collectent des éléments ESG pour mieux documenter les dossiers.",
  },
  {
    title: "Demande RSE d’un courtier ou assureur",
    text: "Confirmez si l’assureur accepte les indicateurs énergie et scopes 1 et 2 et le format du rapport.",
  },
];

const provides = [
  "PDF standardisé",
  "Énergie en MWh et émissions des scopes 1 et 2 en tCO₂e",
  "Périmètre, méthode et facteurs d’émission",
  "Limites visibles",
  "Date d’émission",
  "Référence documentaire ; vérification du nouveau rapport à finaliser",
  "Document facile à transmettre",
  "Tarif prévu : 89 €, sans abonnement ; simulation gratuite",
];

const notAdapted = [
  "L’assureur exige un audit carbone complet.",
  "Une ventilation Scope 1, 2 et 3 détaillée est demandée.",
  "Une méthode GHG Protocol complète est imposée.",
  "Une norme ISO ou une validation externe est obligatoire.",
  "Le dossier relève d’un reporting CSRD ou ESRS.",
  "Le contrat impose un formulaire ou une méthode assurantielle spécifique.",
];

const faq = [
  {
    q: "Un assureur peut-il demander une information carbone ?",
    a: "Oui. Un assureur, un courtier ou une plateforme de gestion des risques peut demander une information carbone ou ESG dans un dossier entreprise.",
  },
  {
    q: "Le document peut-il servir dans un questionnaire ESG ?",
    a: "Il peut convenir si le destinataire accepte les indicateurs énergie et scopes 1 et 2. Respectez toute exigence spécifique du questionnaire.",
  },
  {
    q: "Est-ce une preuve réglementaire ?",
    a: "Non. Le bilan simplifié est déclaratif et non audité, limité aux scopes 1 et 2. Scope 3, inventaire exhaustif et rapport de durabilité complet exclus.",
  },
  {
    q: "Que faire si l’assureur exige un audit ?",
    a: "Respectez toute méthode, norme, exigence de périmètre ou vérification externe imposée par l’assureur.",
  },
  {
    q: "Le PDF est-il vérifiable ?",
    a: "La vérification du nouveau rapport reste à finaliser. Elle portera sur l’intégrité documentaire, non sur la véracité des consommations déclarées ni sur l’acceptation assurantielle.",
  },
];

export default function BilanCarboneAssurancePMEPage() {
  return (
    <BusinessUseCasePage
      simplified
      pageUrl={pageUrl}
      breadcrumbName="Bilan carbone assurance PME"
      serviceName="Bilan carbone simplifié pour assurance PME"
      serviceDescription="Simulation gratuite des indicateurs énergie et émissions des scopes 1 et 2 pour les demandes documentaires des assureurs qui acceptent ce périmètre."
      eyebrow="Assurance · ESG · PME"
      h1="Bilan carbone assurance PME : répondre à une demande carbone ou ESG"
      intro="Une PME peut recevoir une demande d’information carbone ou environnementale d’un assureur, d’un courtier, d’une plateforme de risque ou d’un questionnaire ESG."
      context="Confirmez que l’assureur accepte le périmètre énergie et scopes 1 et 2. La simulation est gratuite ; le rapport prévu à 89 € reste soumis à validation. Aucune baisse de prime ni acceptation n’est garantie."
      concerns={concerns}
      provides={provides}
      notAdapted={notAdapted}
      formulation="Acceptez-vous un bilan simplifié présentant notre consommation énergétique et nos émissions des scopes 1 et 2, avec méthode et limites explicites, sans audit externe ?"
      faq={faq}
      relatedLinks={[
        {
          href: "/fr/why-companies-ask/exigences-co2-banques-assurances/",
          title: "Banques et assurances",
          text: "Comprendre les demandes carbone venues d’acteurs financiers.",
        },
        {
          href: "/fr/bilan-carbone-banque-pme/",
          title: "Dossier bancaire PME",
          text: "Voir quoi fournir quand une banque demande un élément carbone.",
        },
        {
          href: "/fr/verify/demo/",
          title: "Démo de vérification",
          text: "Découvrir la vérification des documents historiques ; celle du nouveau rapport reste à finaliser.",
        },
      ]}
    />
  );
}
