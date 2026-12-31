import Image from "next/image";
import Link from "next/link";
import { RecoveryLink } from "@/components/review/RecoveryPage";
import SupplierPreviewForm from "@/components/fr/SupplierPreviewForm";
import { V2_METHOD_COPY } from "@/lib/v2-international-method";
import { V2_INTL_REVIEW, V2_LEGACY_CREDIT_NOTICE, V2_SPECIMEN_PATH, historicalVerifyPath, type InternationalReviewLocale } from "@/lib/v2-international-review";

const DIAGNOSTIC_HANDOFF = {
  en: "No account or payment. Have your annual energy figures ready. The form and results are in English; the CSV retains French column names for compatibility.",
  de: "Kein Konto und keine Zahlung. Halten Sie Ihre jährlichen Verbrauchsdaten bereit. Formular und Ergebnisse sind auf Deutsch; die CSV behält französische Spaltennamen bei.",
} as const;

export default function V2InternationalReview({ locale, diagnostic=false }: { locale: InternationalReviewLocale; diagnostic?:boolean }) {
  const [title,description,availability,simulation,specimen,verify,price] = V2_INTL_REVIEW[locale];
  const [scopeTitle,scope,legalTitle,legal] = V2_METHOD_COPY[locale];
  const local = locale === "en" || locale === "de";
  const handoff = local ? DIAGNOSTIC_HANDOFF[locale] : null;
  const simulationHref = locale === "en" ? "/en/generate/#simulation-fournisseur" : locale === "de" ? "/de/erstellen/#simulation-fournisseur" : "/fr/generate/";
  return <section data-v2-international-review={locale} className="bg-white">
    <div id="hero" className="bg-[#F8FAFC]">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 py-10 lg:grid-cols-2 lg:px-8 lg:py-16">
        <div>
          <p className="text-sm font-bold tracking-wider text-[#0B3A63]">CERTIF-SCOPE · B3</p>
          <h1 className="mt-4 text-3xl font-extrabold text-[#0B3A63] md:text-5xl">{title}</h1>
          <p id="features" className="mt-5 scroll-mt-24 text-lg leading-relaxed text-slate-700">{description}</p>
          <p id="cas-adaptes" role="status" className="mt-6 scroll-mt-24 rounded-xl border border-slate-200 bg-white p-4 text-slate-700">{availability}</p>
          {handoff && <p id="diagnostic-handoff" className="mt-4 text-sm leading-relaxed text-slate-700">{handoff}</p>}
          {diagnostic && local && <RecoveryLink locale={locale} />}
          <div className="mt-6 flex flex-wrap gap-3">
            {diagnostic && local ? <a href={simulationHref} hrefLang={locale} aria-describedby="diagnostic-handoff" className="rounded-xl bg-[#0B3A63] px-5 py-3 font-semibold text-white">{simulation}</a> : <Link href={simulationHref} hrefLang={local ? locale : "fr"} aria-describedby={handoff ? "diagnostic-handoff" : undefined} className="rounded-xl bg-[#0B3A63] px-5 py-3 font-semibold text-white">{simulation}</Link>}
            <a href={V2_SPECIMEN_PATH} hrefLang="fr" className="rounded-xl border border-[#0B3A63]/20 bg-white px-5 py-3 font-semibold text-[#0B3A63]">{specimen}</a>
          </div>
          <p id="pricing" className="mt-6 scroll-mt-24 font-semibold text-[#0B3A63]">{price}</p>
          <Link className="mt-5 inline-block font-semibold text-[#0B3A63] underline" href={historicalVerifyPath(locale)}>{verify}</Link>
        </div>
        <a href={V2_SPECIMEN_PATH} hrefLang="fr" className="mx-auto block max-w-[330px] lg:max-w-[440px]">
          <Image src="/specimens/bilan-carbone-fr-page-1.png" width={1191} height={1684} alt={specimen} unoptimized priority className="h-auto w-full rounded-md border shadow-md" />
          <span className="mt-3 block text-center text-sm text-slate-600">{specimen}</span>
        </a>
      </div>
    </div>
    {diagnostic && (locale === "en" || locale === "de") && <div className="mx-auto max-w-5xl px-6 py-10 md:px-8"><SupplierPreviewForm locale={locale}/></div>}
    <div data-v2-method-copy={locale} className="mx-auto grid max-w-7xl gap-6 px-6 py-8 md:grid-cols-2"><section><h2 className="text-xl font-bold text-[#0B3A63]">{scopeTitle}</h2><p className="mt-3 text-slate-700">{scope}</p></section><section><h2 className="text-xl font-bold text-[#0B3A63]">{legalTitle}</h2><p className="mt-3 text-slate-700">{legal}</p><a className="mt-3 inline-block font-semibold underline text-[#0B3A63]" href="https://eur-lex.europa.eu/eli/reg_del/2026/1560/oj">EUR-Lex · 2026/1560</a></section></div>
    <div id="packs" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-8">
      <p className="text-sm text-slate-700">{availability}</p>
      <p data-legacy-credit-notice={locale} className="mt-3 text-sm text-slate-700">{V2_LEGACY_CREDIT_NOTICE[locale]}</p>
      <a href="mailto:support@certif-scope.com" className="mt-3 inline-block font-semibold text-[#0B3A63] underline">support@certif-scope.com</a>
    </div>
  </section>;
}
