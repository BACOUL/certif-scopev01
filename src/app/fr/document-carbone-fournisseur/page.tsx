import type { Metadata } from "next";
import BusinessUseCasePage from "@/components/fr/BusinessUseCasePage";

const pageUrl =
  "https://www.certif-scope.com/fr/document-carbone-fournisseur/";

export const metadata: Metadata = {
  title:
    "Document carbone fournisseur : bilan simplifié et indicateurs énergie et émissions",
  description:
    "Répondre à une demande carbone fournisseur avec les indicateurs énergie et scopes 1 et 2 d’un bilan simplifié, sous réserve d’acceptation du destinataire.",
  alternates: {
    canonical: pageUrl,
    languages: {
      fr: pageUrl,
    },
  },
  openGraph: {
    title:
      "Document carbone fournisseur : bilan simplifié et indicateurs énergie et émissions",
    description:
      "Comprendre le périmètre du bilan carbone simplifié pour un dossier fournisseur. Simulation gratuite.",
    url: pageUrl,
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

const concerns = [
  {
    title: "Référencement fournisseur",
    text: "Un client peut demander un document carbone avant de valider un compte fournisseur ou une relation commerciale.",
  },
  {
    title: "Dossier client",
    text: "Une PME fournisseur peut devoir joindre une pièce CO₂e dans un dossier ou une réponse commerciale.",
  },
  {
    title: "Plateforme achat",
    text: "Une plateforme fournisseur peut contenir un champ carbone, RSE ou ESG à compléter avec un PDF.",
  },
  {
    title: "Demande CO₂e simple",
    text: "Confirmez si le client accepte les indicateurs énergie et scopes 1 et 2 et le format du rapport.",
  },
];

const provides = [
  "PDF standardisé",
  "Énergie en MWh et émissions des scopes 1 et 2 en tCO₂e",
  "Périmètre, méthode et facteurs d’émission",
  "Limites visibles",
  "Date d’émission",
  "Référence documentaire ; vérification du nouveau rapport à finaliser",
  "Document facile à transmettre à un client",
  "Tarif prévu : 89 €, sans abonnement ; simulation gratuite",
];

const notAdapted = [
  "Le client demande un audit complet.",
  "Une ventilation Scope 1, 2 et 3 détaillée est exigée.",
  "La méthode GHG Protocol complète est imposée.",
  "Une norme ISO ou une vérification externe est obligatoire.",
  "Le dossier exige une conformité CSRD ou ESRS.",
  "La plateforme impose son propre calcul ou un format non compatible.",
];

const faq = [
  {
    q: "Que fournir quand un client demande un document carbone ?",
    a: "Vérifiez si le client accepte les indicateurs énergie et scopes 1 et 2. Précisez l’exercice, le périmètre, la méthode, les facteurs et les limites.",
  },
  {
    q: "Certif-Scope convient-il à une plateforme fournisseur ?",
    a: "Uniquement si la plateforme accepte le périmètre et le format. Aucune acceptation automatique n’est garantie.",
  },
  {
    q: "Quelle différence avec un bilan carbone complet ?",
    a: "Le bilan simplifié est déclaratif et non audité, limité aux scopes 1 et 2. Scope 3, inventaire exhaustif et rapport de durabilité complet exclus.",
  },
  {
    q: "Le document est-il vérifiable ?",
    a: "La vérification du nouveau rapport reste à finaliser. Elle concernera l’intégrité documentaire, non la véracité des consommations déclarées.",
  },
  {
    q: "Que faire si le client impose sa propre méthode ?",
    a: "Respectez toute méthode, norme, exigence de périmètre ou vérification externe imposée par le client.",
  },
];

export default function DocumentCarboneFournisseurPage() {
  return (
    <BusinessUseCasePage
      simplified
      pageUrl={pageUrl}
      breadcrumbName="Document carbone fournisseur"
      serviceName="Bilan carbone simplifié fournisseur"
      serviceDescription="Simulation gratuite des indicateurs énergie et émissions des scopes 1 et 2 pour les demandes fournisseurs qui acceptent ce périmètre."
      eyebrow="Fournisseur · Achats · Document CO₂e"
      h1="Document carbone fournisseur : bilan simplifié et indicateurs énergie et émissions"
      intro="Lorsqu’un client, un donneur d’ordre ou une plateforme achat demande un document carbone, la PME fournisseur a souvent besoin d’une réponse rapide, claire et transmissible."
      context="Confirmez le périmètre accepté par le destinataire. La simulation est gratuite ; le rapport prévu à 89 € reste soumis à validation avant ouverture des commandes."
      concerns={concerns}
      provides={provides}
      notAdapted={notAdapted}
      formulation="Acceptez-vous un bilan simplifié présentant notre consommation énergétique et nos émissions des scopes 1 et 2, avec méthode et limites explicites, sans audit externe ?"
      faq={faq}
      relatedLinks={[
        {
          href: "/fr/bilan-carbone-fournisseur/",
          title: "Bilan carbone fournisseur",
          text: "Lire le guide plus large sur les demandes fournisseurs.",
        },
        {
          href: "/fr/why-companies-ask/attestation-carbone-fournisseur/",
          title: "Pourquoi les clients le demandent",
          text: "Comprendre l’origine des demandes carbone côté achats.",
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
