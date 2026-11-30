import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import OfferDetails from "@/components/fr/OfferDetails";
import BeforeBuyingFR from "@/components/fr/BeforeBuyingFR";

export const metadata: Metadata = {
  title: "Bilan carbone simplifié : rapport et périmètre | Certif-Scope",
  description:
    "Découvrez le rapport carbone simplifié : énergie et scopes 1 et 2, indicateurs B3. Simulation gratuite, modèle de rapport et limites.",
  alternates: {
    canonical: "https://www.certif-scope.com/fr/product/",
    languages: {
      fr: "https://www.certif-scope.com/fr/product/",
      en: "https://www.certif-scope.com/en/product/",
      de: "https://www.certif-scope.com/de/produkt/",
      "x-default": "https://www.certif-scope.com/fr/product/",
    },
  },
  openGraph: {
    title: "Bilan carbone simplifié : rapport et périmètre | Certif-Scope",
    description:
      "Rapport carbone simplifié : données énergétiques et émissions déclarées des scopes 1 et 2.",
    url: "https://www.certif-scope.com/fr/product/",
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};


export default function ProductPageFR() {
  return (
    <section id="product" className="mx-auto max-w-7xl px-6 py-8 md:px-8 md:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "Service", name: "Bilan carbone simplifié Certif-Scope"
      }) }} />
      <header className="max-w-3xl">
        <h1 className="text-3xl font-extrabold text-[#0B3A63] md:text-4xl">Votre rapport de bilan carbone simplifié</h1>
        <p className="mt-4 text-lg leading-relaxed text-[#475569]">Un rapport conçu autour des indicateurs B3 : consommation énergétique, émissions directes et émissions liées à l’énergie achetée. Simulation gratuite ; rapport payant en validation.</p>
      </header>
      
      <BeforeBuyingFR />
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-2">
        <div className="rounded-[26px] border border-[#0B3A63]/10 bg-[#F8FAFC] p-5">
          <h2 className="mb-4 text-xl font-bold text-[#0B3A63]">Spécimen du rapport PDF</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map(page => <a key={page} href="/fr/fiche-carbone-fournisseur/specimen/" target="_blank" rel="noopener noreferrer" className="block"><Image src={`/specimens/bilan-carbone-fr-page-${page}.png`} alt={`Page ${page} du spécimen PDF fictif`} width={1191} height={1684} unoptimized className="h-auto w-full rounded border border-[#0B3A63]/10 bg-white shadow-sm" /><span className="mt-2 block text-center text-sm text-[#475569]">Page {page} / 4</span></a>)}
          </div>
          <a href="/fr/fiche-carbone-fournisseur/specimen/" className="mt-4 inline-block font-semibold text-[#0B3A63] underline">Télécharger le spécimen PDF complet</a>
          <p className="mt-2 text-sm text-[#475569]">Données fictives, document non signé. Les images sont des rendus des mêmes pages que le PDF.</p>
        </div>
        <div className="rounded-[26px] border border-[#0B3A63]/10 bg-white p-6 md:p-8">
          <OfferDetails />
          <Link href="/fr/generate/" className="mt-6 inline-flex min-h-[52px] items-center justify-center rounded-xl bg-[#0B3A63] px-6 py-3 font-semibold text-white hover:bg-[#082C4B]">Calculer gratuitement mon bilan</Link>
        </div>
      </div>
      <section className="mt-10 max-w-4xl">
        <h2 className="text-2xl font-bold text-[#0B3A63]">Dans quel cas l’utiliser ?</h2>
        <p className="mt-4 leading-relaxed text-[#475569]">Pour partager des indicateurs énergie et émissions avec un client, un fournisseur ou un autre partenaire qui accepte ce périmètre. Faites confirmer le format demandé.</p>
      </section>
      <section className="mt-8 max-w-4xl rounded-[26px] border border-[#0B3A63]/10 bg-[#F8FAFC] p-6">
        <h2 className="text-2xl font-bold text-[#0B3A63]">Ce que l’estimation couvre</h2>
        <p className="mt-4 leading-relaxed text-[#475569]">Les quantités physiques déclarées sont converties en MWh et en tCO₂e selon les facteurs applicables. Les scopes 1 et 2 sont distingués ; les sources inconnues empêchent de présenter un total complet. Scope 3 exclu.</p>
        <p className="mt-4 leading-relaxed text-[#475569]">Le rapport décrit un exercice et un périmètre déclarés. La date d’émission ne modifie pas les données de l’exercice.</p>
        <Link href="/fr/product/methodology/" className="mt-4 inline-block font-semibold text-[#0B3A63] underline">Voir les facteurs et la méthode</Link>
      </section>
      <section className="mt-8 max-w-4xl">
        <h2 className="text-2xl font-bold text-[#0B3A63]">Lire et contrôler le document</h2>
        <p className="mt-4 leading-relaxed text-[#475569]">Le QR code du rapport ouvrira une page de vérification avec sa référence, son émetteur et son statut documentaire. Un contrôle facultatif du PDF permettra de vérifier que le fichier est identique à l’original, sans transmettre le fichier. Aucun audit des données déclarées. Le registre commercial reste à raccorder ; les anciens documents conservent leur parcours.</p>
        <div className="mt-4 flex flex-wrap gap-5"><Link href="/fr/verify/bilan/" className="font-semibold text-[#0B3A63] underline">Découvrir la vérification par QR code</Link><Link href="/fr/pricing/#packs" className="font-semibold text-[#0B3A63] underline">Voir les packs</Link><Link href="/fr/contact/" className="font-semibold text-[#0B3A63] underline">Poser une question</Link></div>
      </section>
    </section>
  );
}
