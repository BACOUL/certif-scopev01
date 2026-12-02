import type { Metadata } from "next";
import Link from "next/link";
import { METHOD } from "@/lib/carbon/factors";
export const metadata: Metadata = {
  title: "Méthodologie du bilan carbone simplifié | Certif-Scope",
  description:
    "Méthode physique : énergie, émissions des scopes 1 et 2, facteurs, périmètre et limites.",
  alternates: {
    canonical: "https://www.certif-scope.com/fr/product/methodology/",
    languages: {
      fr: "https://www.certif-scope.com/fr/product/methodology/",
      en: "https://www.certif-scope.com/en/product/methodology/",
      de: "https://www.certif-scope.com/de/methodik/",
      "x-default": "https://www.certif-scope.com/fr/product/methodology/",
    },
  },
  openGraph: {
    title: "Méthodologie du bilan carbone simplifié | Certif-Scope",
    description:
      "Calcul des consommations et des émissions des scopes 1 et 2 selon les indicateurs B3.",
    url: "https://www.certif-scope.com/fr/product/methodology/",
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

const sections=[
["1. Définir l’exercice et le périmètre","Identifiez les sites, activités, véhicules et sources d’émission pertinents. La simulation couvre actuellement la France métropolitaine continentale. Les données inconnues ne valent pas zéro."],
["2. Consommations d’énergie","Saisissez vos quantités physiques documentées. Le total est exprimé en MWh ; la ventilation renouvelable et non renouvelable est publiée lorsqu’elle est disponible."],
["3. Émissions des scopes 1 et 2","Le scope 1 couvre les émissions directes. Le scope 2 couvre les émissions liées à l’énergie achetée, calculées selon la localisation. Les émissions brutes sont exprimées en tCO₂e, sans déduction de compensation."],
["4. Facteurs et traçabilité","Les facteurs dépendent de la source, de l’unité, de l’exercice et de la zone. Les références historiques utilisées en démonstration restent à valider. Un facteur d’un autre exercice n’est pas présenté comme actualisé."],
["5. Limites et comparatifs","Les sources non couvertes sont signalées ; aucun sous-total partiel n’est présenté comme un bilan complet. Le scope 3 exhaustif, l’audit et la certification ne sont pas inclus. Le paragraphe 14 du règlement prévoit des comparatifs à partir de la deuxième année de publication, sauf indicateur publié pour la première fois. Un historique absent n'est ni un zéro ni une première publication présumée. Le client conserve ses anciens rapports ; aucune récupération automatique de ses données antérieures."]
];
export default function MethodologyPage(){
return <section className="mx-auto max-w-7xl px-6 py-8 md:py-12"><header className="mb-8 max-w-3xl"><p className="text-sm text-[#64748B]">Méthode et périmètre</p><h1 className="mt-3 text-3xl font-bold text-[#0B3A63]">Comment votre bilan carbone est calculé</h1><p className="mt-4 text-gray-700">Les consommations physiques et émissions déclarées sont converties en indicateurs énergie et gaz à effet de serre. La méthode de revue vise les indicateurs B3 (§ 32 et 33), facultatifs pour les entreprises de dix salariés ou moins dans la norme volontaire. Elle ne constitue pas un rapport de durabilité complet.</p></header><div className="max-w-4xl space-y-8">{sections.map(([title,body])=><section key={title}><h2 className="text-xl font-bold text-[#0B3A63]">{title}</h2><p className="mt-3 text-gray-700">{body}</p></section>)}<section className="rounded-xl border bg-[#F8FAFC] p-5"><h2 className="text-xl font-bold text-[#0B3A63]">Exemple chiffré et version</h2><p className="mt-3">Exemple fictif 2023 : 12 000 kWh d’électricité × 0,0394 kgCO₂e/kWh ÷ 1 000 = 0,4728 tCO₂e. Facteur historique candidat, non approuvé pour délivrance commerciale.</p><p className="mt-3 text-sm">Version de revue : {METHOD}. Le jeu ADEME ouvert utilisé pour les références historiques est la Base Carbone v23.6 (Licence Ouverte). La Base Empreinte annonce une version v23.11 plus récente ; les données et conditions de réutilisation de cette version restent à vérifier. Les facteurs commerciaux ne sont pas encore validés. Pour 2025, RTE publie 20,0 gCO₂e/kWh pour la consommation française tenant compte des échanges, distincts des 19,6 gCO₂e/kWh de production. Cette référence est un candidat méthodologique, pas un facteur commercial adopté.</p></section><section><h2 className="text-xl font-bold text-[#0B3A63]">Références</h2><div className="mt-4 flex flex-wrap gap-5 font-semibold underline text-[#0B3A63]"><a href="https://eur-lex.europa.eu/eli/reg_del/2026/1560/oj">Règlement (UE) 2026/1560 — B3</a><a href="https://data.ademe.fr/datasets/base-carboner">ADEME Base Carbone v23.6 (données ouvertes)</a><a href="https://base-empreinte.ademe.fr/">ADEME Base Empreinte (versions récentes)</a><a href="https://ghgprotocol.org/corporate-standard">GHG Protocol Corporate Standard</a><a href="https://ghgprotocol.org/scope-2-guidance">Scope 2 Guidance</a><a href="https://analysesetdonnees.rte-france.com/bilan-electrique-2025/emissions">RTE — émissions électriques 2025</a></div></section><section className="rounded-xl border bg-[#F8FAFC] p-5"><h2 className="text-xl font-bold text-[#0B3A63]">Simulation gratuite</h2><p className="mt-3">Aucune commande ouverte dans cet aperçu. Les documents déjà délivrés gardent leur méthode et leurs droits propres.</p><Link className="mt-4 inline-block font-semibold underline text-[#0B3A63]" href="/fr/generate/">Calculer mon bilan carbone</Link></section></div></section>;
}
