import type { Metadata } from "next";
import BusinessUseCasePage from "@/components/fr/BusinessUseCasePage";

const pageUrl =
  "https://www.certif-scope.com/fr/difference-bilan-carbone-attestation-co2e/";

export const metadata: Metadata = {
  title:
    "Différence entre bilan carbone complet, bilan simplifié et attestation CO₂e",
  description:
    "Comparer un inventaire GES complet, le bilan carbone simplifié énergie et scopes 1 et 2 et les attestations historiques Certif-Scope.",
  alternates: {
    canonical: pageUrl,
    languages: {
      fr: pageUrl,
    },
  },
  openGraph: {
    title:
      "Différence entre bilan carbone complet, bilan simplifié et attestation CO₂e",
    description:
      "Comparer les périmètres et les méthodes avant de choisir un document carbone.",
    url: pageUrl,
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

const concerns = [
  {
    title: "Avant achat",
    text: "Vous devez vérifier si les indicateurs énergie et scopes 1 et 2 suffisent ou si un inventaire complet est nécessaire.",
  },
  {
    title: "Demande client simple",
    text: "Un client, une banque, un assureur ou un acheteur demande une information CO₂e sans imposer de norme précise.",
  },
  {
    title: "Méthode imposée",
    text: "Le dossier mentionne une norme, un audit, une vérification externe ou une méthode GHG Protocol complète.",
  },
  {
    title: "Réduction de la confusion",
    text: "Vous voulez éviter de confondre un bilan simplifié ou une ancienne attestation CO₂e avec un inventaire exhaustif.",
  },
];

const provides = [
  "PDF standardisé",
  "Énergie en MWh et émissions des scopes 1 et 2 en tCO₂e",
  "Consommations physiques et facteurs d’émission applicables",
  "Limites visibles",
  "Date d’émission",
  "Référence documentaire ; vérification du nouveau rapport à finaliser",
  "Document facile à transmettre",
  "Tarif prévu : 89 €, sans abonnement ; simulation gratuite",
];

const notAdapted = [
  "L’entreprise doit produire un inventaire GES détaillé.",
  "Les Scopes 1, 2 et 3 doivent être calculés séparément.",
  "Une méthode GHG Protocol complète est imposée.",
  "Une norme ISO ou une vérification externe est obligatoire.",
  "Un reporting CSRD ou ESRS est exigé.",
  "L’entreprise veut structurer une stratégie climat complète.",
];

const comparisonRows = [
  {
    criterion: "Objectif",
    full: "Mesurer finement les émissions et structurer une démarche climat.",
    certifScope:
      "Estimer les indicateurs énergie et scopes 1 et 2, dans un périmètre explicite.",
  },
  {
    criterion: "Niveau de détail",
    full: "Analyse détaillée par sources, postes, périmètres et hypothèses.",
    certifScope:
      "Énergie en MWh, émissions séparées des scopes 1 et 2, méthode et limites.",
  },
  {
    criterion: "Méthode",
    full: "Méthode complète selon le cadre demandé, souvent GHG Protocol ou norme dédiée.",
    certifScope:
      "Calcul physique à partir des consommations et facteurs d’émission applicables, conçu autour des indicateurs B3.",
  },
  {
    criterion: "Données nécessaires",
    full: "Données d’activité détaillées, factures, énergie, achats, déplacements et périmètres.",
    certifScope:
      "Exercice, périmètre, relevés d’énergie, combustibles et autres sources directes pertinentes.",
  },
  {
    criterion: "Temps de production",
    full: "Souvent plusieurs jours ou semaines selon la collecte.",
    certifScope: "Simulation en quelques étapes ; délivrance du rapport à valider.",
  },
  {
    criterion: "Coût",
    full: "Variable selon cabinet, périmètre, accompagnement et vérification.",
    certifScope: "Simulation gratuite ; rapport prévu à 89 €, sans abonnement.",
  },
  {
    criterion: "Audit / accompagnement",
    full: "Peut inclure conseil, analyse, plan d’action et vérification.",
    certifScope: "Pas d’audit, pas d’accompagnement, pas de vérification externe.",
  },
  {
    criterion: "Usage recommandé",
    full: "Inventaire GES, stratégie climat, méthode imposée, reporting ou audit.",
    certifScope:
      "Demande documentaire dont le destinataire accepte les indicateurs énergie et scopes 1 et 2.",
  },
  {
    criterion: "Limites",
    full: "Plus lourd, plus long et plus coûteux, mais plus robuste pour les exigences formelles.",
    certifScope:
      "Déclaratif, non audité, scope 3 exclu ; ni BEGES réglementaire ni rapport VSME complet.",
  },
  {
    criterion: "Cas où choisir cette option",
    full: "Si l’entreprise doit faire un inventaire GES détaillé, structurer une stratégie climat ou suivre une méthode imposée.",
    certifScope:
      "Si le destinataire accepte le périmètre énergie et scopes 1 et 2, la méthode et le format.",
  },
];

const faq = [
  {
    q: "Une attestation CO₂e est-elle un bilan carbone ?",
    a: "Une attestation CO₂e ne désigne pas nécessairement un inventaire complet. Les anciens documents Certif-Scope reposaient sur les dépenses ; le bilan simplifié actualisé repose sur les données physiques et vise les scopes 1 et 2. Les documents déjà délivrés restent vérifiables.",
  },
  {
    q: "Quand choisir Certif-Scope ?",
    a: "Lorsque le destinataire accepte le périmètre énergie et scopes 1 et 2. Commencez par la simulation gratuite ; la délivrance commerciale reste à valider.",
  },
  {
    q: "Quand faut-il faire un vrai bilan carbone ?",
    a: "Il faut choisir un bilan complet lorsqu’un inventaire GES détaillé, une stratégie climat, une norme, une vérification externe ou un reporting formel est demandé.",
  },
  {
    q: "Est-ce compatible avec une demande client simple ?",
    a: "Le bilan simplifié peut convenir si le client accepte les indicateurs énergie et scopes 1 et 2. Il faut respecter toute exigence particulière.",
  },
  {
    q: "Est-ce un document CSRD ou ESRS ?",
    a: "Non. Le bilan simplifié n’est ni un rapport CSRD/ESRS, ni un BEGES réglementaire, ni un rapport VSME complet.",
  },
];

export default function DifferenceBilanCarboneAttestationCO2ePage() {
  return (
    <BusinessUseCasePage
      simplified
      pageUrl={pageUrl}
      breadcrumbName="Différence bilan carbone et attestation CO₂e"
      serviceName="Bilan carbone simplifié Certif-Scope"
      serviceDescription="Simulation gratuite des indicateurs énergie et émissions des scopes 1 et 2."
      eyebrow="Comparatif · Avant achat · CO₂e"
      h1="Différence entre bilan carbone complet, bilan simplifié et attestation CO₂e"
      intro="Comparez le périmètre du bilan simplifié et celui d’un inventaire complet. Les attestations historiques Certif-Scope conservent leur méthode et leur parcours de vérification."
      context="Le bilan simplifié vise les indicateurs énergie et scopes 1 et 2 de B3, sans couvrir le scope 3. La simulation est gratuite ; le rapport prévu à 89 € reste soumis à validation."
      concerns={concerns}
      provides={provides}
      notAdapted={notAdapted}
      formulation="Acceptez-vous un bilan simplifié présentant notre consommation énergétique et nos émissions des scopes 1 et 2, avec méthode et limites explicites, sans audit externe ?"
      faq={faq}
      comparisonRows={comparisonRows}
      relatedLinks={[
        {
          href: "/fr/bilan-carbone-pme/",
          title: "Bilan carbone PME",
          text: "Comprendre les demandes carbone les plus fréquentes côté PME.",
        },
        {
          href: "/fr/attestation-co2-pme/",
          title: "Attestation CO₂e PME",
          text: "Comprendre les demandes d’attestation CO₂e et le périmètre du rapport actualisé.",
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
