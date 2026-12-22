import type { Metadata } from "next";

import ScrollUp from "@/components/Common/ScrollUp";

import Link from "next/link";

/* ======================================================
   SEO / IA — META DE (HOME)
====================================================== */
export const metadata: Metadata = {
  title: "CO₂e-Nachweis für KMU | Certif-Scope",
  description:
    "Erstellen Sie einen indikativen, ausgabenbasierten CO₂e-Nachweis für Ausschreibungen, Banken und ESG-Screening. Standardisiertes Format, unabhängig überprüfbar. Kein CSRD-/ESRS-Bericht und kein CO₂-Audit.",
  alternates: {
    canonical: "https://certif-scope.com/de/",
    languages: {
      en: "https://certif-scope.com/",
      fr: "https://certif-scope.com/fr/",
      de: "https://certif-scope.com/de/",
    },
  },
  openGraph: {
    type: "website",
    title: "CO₂e-Nachweis für KMU | Certif-Scope",
    description:
      "Indikativer, ausgabenbasierter CO₂e-Nachweis für Ausschreibungen, Banken und ESG-Analysen. Standardisiert und unabhängig überprüfbar. Nicht regulatorisch.",
    url: "https://certif-scope.com/de/",
    siteName: "Certif-Scope",
    locale: "de_DE",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomeDE() {
  return (
    <>
      <ScrollUp />

      <main id="main-content" className="bg-white px-6 pb-24 pt-36 text-[#0B3A63]">
        <div className="mx-auto max-w-3xl space-y-12">
          <section className="space-y-5">
            <h1 className="text-4xl font-extrabold sm:text-5xl">
              Indikativer CO₂e-Nachweis für KMU
            </h1>
            <p className="text-lg text-slate-700">
              Schätzen Sie die Emissionen aus eingekauften Waren und
              Dienstleistungen anhand Ihrer jährlichen Ausgaben.
            </p>
            <Link
              href="/generate"
              className="inline-block rounded-xl bg-[#0B3A63] px-6 py-3 font-semibold text-white"
            >
              Zum Formular (Englisch)
            </Link>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-bold">So funktioniert der Nachweis</h2>
            <ol className="list-decimal space-y-2 pl-5 text-slate-700">
              <li>Wählen Sie das Berichtsjahr und geben Sie Ihre Ausgaben je Kategorie ein.</li>
              <li>Das Formular berechnet eine ausgabenbasierte CO₂e-Schätzung.</li>
              <li>Wählen Sie Deutsch als Sprache für Ihre PDF-Bescheinigung.</li>
            </ol>
            <p className="text-slate-700">
              Die Schätzung bezieht sich auf Scope 3, Kategorie 1. Sie eignet
              sich zur ersten Einordnung und ersetzt weder eine vollständige
              Treibhausgasbilanz noch einen CSRD-/ESRS-Bericht.
            </p>
            <Link
              href="/de/warum-unternehmen-co2-angaben-anfordern/co2-bescheinigung-lieferanten"
              className="font-semibold underline"
            >
              Mehr zur CO₂-Bescheinigung für Lieferanten
            </Link>
          </section>
        </div>
      </main>
    </>
  );
}
