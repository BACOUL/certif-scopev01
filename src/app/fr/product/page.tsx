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
        "@context": "https://schema.org", "@type": "Service", name: "Attestation CO₂e indicative Certif-Scope",
        offers: { "@type": "Offer", priceCurrency: "EUR", price: "89", url: "https://www.certif-scope.com/fr/pricing/" }
      }) }} />
      <header className="max-w-3xl">
        <h1 className="text-3xl font-extrabold text-[#0B3A63] md:text-4xl">Votre rapport de bilan carbone simplifié</h1>
        <p className="mt-4 text-lg leading-relaxed text-[#475569]">Un rapport conçu autour des indicateurs B3 : consommation énergétique, émissions directes et émissions liées à l’énergie achetée. Simulation gratuite ; rapport payant en validation.</p>
      </header>
      
      <BeforeBuyingFR />
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-2">
        <div className="rounded-[26px] border border-[#0B3A63]/10 bg-[#F8FAFC] p-5">
          <Image src="/bilan-carbone-preview-fr.svg" alt="Illustration du rapport, données fictives" width={778} height={1100} sizes="(max-width: 1024px) 100vw, 50vw" className="h-auto w-full" />
          <a href="/fr/fiche-carbone-fournisseur/specimen/" className="mt-4 inline-block font-semibold text-[#0B3A63] underline">Ouvrir l’exemple PDF complet</a>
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
        <p className="mt-4 leading-relaxed text-[#475569]">La vérification du nouveau rapport reste à finaliser. Elle portera sur l’intégrité des données documentaires, sans audit des consommations ou émissions réelles. Les documents déjà délivrés conservent leur parcours de vérification.</p>
        <div className="mt-4 flex flex-wrap gap-5"><Link href="/fr/verify/" className="font-semibold text-[#0B3A63] underline">Comprendre la vérification</Link><Link href="/fr/pricing/#packs" className="font-semibold text-[#0B3A63] underline">Voir les packs</Link><Link href="/fr/contact/" className="font-semibold text-[#0B3A63] underline">Poser une question</Link></div>
      </section>
    </section>
  );
}
