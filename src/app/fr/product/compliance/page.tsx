import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Cadre européen et limites du bilan carbone | Certif-Scope",
  description:
    "Norme volontaire européenne B3, périmètre du bilan carbone simplifié et limites.",
  alternates: {
    canonical: "https://www.certif-scope.com/fr/product/compliance/",
    languages: {
      fr: "https://www.certif-scope.com/fr/product/compliance/",
      en: "https://www.certif-scope.com/en/product/compliance/",
      de: "https://www.certif-scope.com/de/grenzen-und-compliance/",
      "x-default": "https://www.certif-scope.com/fr/product/compliance/",
    },
  },
  openGraph: {
    title: "Cadre européen et limites du bilan carbone | Certif-Scope",
    description:
      "Cadre volontaire B3 et limites du bilan carbone simplifié.",
    url: "https://www.certif-scope.com/fr/product/compliance/",
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

export default function CompliancePage() {
  return <section className="mx-auto max-w-7xl px-6 py-8 md:py-12"><div className="max-w-4xl space-y-8">
    <header><p className="text-sm text-[#64748B]">Périmètre du service</p><h1 className="mt-3 text-3xl font-bold text-[#0B3A63]">Les usages et les limites du document</h1><p className="mt-4 text-gray-700">Certif-Scope propose une simulation de l’énergie et des émissions des scopes 1 et 2. Le rapport cible les indicateurs B3 du règlement délégué (UE) 2026/1560, sans constituer un audit ni un rapport VSME complet. La délivrance commerciale reste fermée dans cet aperçu.</p><p className="mt-4"><a className="font-semibold underline text-[#0B3A63]" href="https://eur-lex.europa.eu/eli/reg_del/2026/1560/oj">Consulter le règlement européen et la rubrique B3</a></p></header>
    <section><h2 className="text-xl font-bold text-[#0B3A63]">Une information préliminaire, sous réserve d’acceptation</h2><p className="mt-3 text-gray-700">Les paragraphes 32 et 33 de B3 sont volontaires pour les entreprises de dix salariés ou moins. Aucun achat Certif-Scope n’est obligatoire. Le destinataire doit accepter le périmètre proposé. Il ne remplace pas le document ou la méthode exigés par un cahier des charges. L’absence de norme mentionnée ne constitue pas une garantie d’acceptation.</p></section>
    <section><h2 className="text-xl font-bold text-[#0B3A63]">Quand choisir une démarche plus complète</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-gray-700"><li>Un bilan complet ou une ventilation détaillée des Scopes 1, 2 et 3 est exigé.</li><li>Une norme, une certification, une vérification externe ou une méthode précise est imposée.</li><li>Le dossier exige un reporting réglementaire ou une démonstration de performance environnementale.</li></ul></section>
    <section><h2 className="text-xl font-bold text-[#0B3A63]">Ce que la vérification documentaire signifie</h2><p className="mt-3 text-gray-700">Le nouveau bilan prévoit une vérification par QR code auprès du registre Certif-Scope et un contrôle facultatif du fichier PDF sur l’appareil du destinataire. Le registre commercial reste à raccorder. Aucun résultat carbone n’est affiché sur la page publique. Ces contrôles ne valident ni les factures ni les consommations et ne constituent pas un audit indépendant des émissions.</p></section>
    <section><h2 className="text-xl font-bold text-[#0B3A63]">Présentation et transmission</h2><p className="mt-3 text-gray-700">Transmettez le document avec ses limites visibles. Ne le présentez pas comme une certification, un bilan exhaustif, une preuve de conformité ou une allégation de performance environnementale. Vous restez responsable de l’exactitude de vos déclarations.</p></section>
    <section><h2 className="text-xl font-bold text-[#0B3A63]">Année de référence et durée documentaire</h2><p className="mt-3 text-gray-700">L’exercice désigne la période des données déclarées. Une date d’émission n’établit pas une validité réglementaire. Le terme bilan carbone simplifié ne revendique ni la méthode Bilan Carbone® ni un BEGES réglementaire.</p></section>
    <div className="flex flex-wrap gap-5"><a href="/fr/fiche-carbone-fournisseur/specimen/" className="font-semibold underline text-[#0B3A63]">Voir l’exemple</a><Link href="/fr/product/methodology/" className="font-semibold underline text-[#0B3A63]">Comprendre le calcul</Link><Link href="/fr/contact/" className="font-semibold underline text-[#0B3A63]">Demander une précision</Link><Link href="/fr/terms/" className="font-semibold underline text-[#0B3A63]">Conditions du service</Link></div>
  </div></section>;
}
