import Image from "next/image";
import Link from "next/link";
import { V2_INTL_REVIEW, V2_LEGACY_CREDIT_NOTICE, V2_SPECIMEN_PATH, historicalVerifyPath, type InternationalReviewLocale } from "@/lib/v2-international-review";

export default function V2InternationalReview({ locale }: { locale: InternationalReviewLocale }) {
  const [title,description,availability,simulation,specimen,verify,price] = V2_INTL_REVIEW[locale];
  return <section data-v2-international-review={locale} className="bg-white">
    <div id="hero" className="bg-[#F8FAFC]">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 py-10 lg:grid-cols-2 lg:px-8 lg:py-16">
        <div>
          <p className="text-sm font-bold tracking-wider text-[#0B3A63]">CERTIF-SCOPE · B3</p>
          <h1 className="mt-4 text-3xl font-extrabold text-[#0B3A63] md:text-5xl">{title}</h1>
          <p id="features" className="mt-5 scroll-mt-24 text-lg leading-relaxed text-slate-700">{description}</p>
          <p id="cas-adaptes" role="status" className="mt-6 scroll-mt-24 rounded-xl border border-slate-200 bg-white p-4 text-slate-700">{availability}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/fr/generate/" hrefLang="fr" className="rounded-xl bg-[#0B3A63] px-5 py-3 font-semibold text-white">{simulation}</Link>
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
    <div id="packs" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-8">
      <p className="text-sm text-slate-700">{availability}</p>
      <p data-legacy-credit-notice={locale} className="mt-3 text-sm text-slate-700">{V2_LEGACY_CREDIT_NOTICE[locale]}</p>
      <a href="mailto:support@certif-scope.com" className="mt-3 inline-block font-semibold text-[#0B3A63] underline">support@certif-scope.com</a>
    </div>
  </section>;
}
