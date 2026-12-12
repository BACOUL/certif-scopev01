import { V2_INTL_REVIEW, V2_SPECIMEN_PATH } from "@/lib/v2-international-review";
import Header from "@/components/fr/Header";
import Footer from "@/components/fr/Footer";
import { getHomeContent, getHomeNavigation } from "@/lib/home-content";
import type { EuHomeLocale } from "@/lib/eu-home-locales";

export default function Shell({
  locale,
  children,
}: {
  locale: EuHomeLocale;
  children: React.ReactNode;
}) {
  const base = getHomeContent(locale);
  const copy = locale === "fr" ? base : { ...base, faqLimits: V2_INTL_REVIEW[locale][1]+" "+V2_INTL_REVIEW[locale][2], sample: V2_INTL_REVIEW[locale][4], links: {...base.links, sample: V2_SPECIMEN_PATH} };
  const navigation = getHomeNavigation(locale, copy);
  return (
    <div lang={locale} className="bg-white text-gray-800">
      <Header locale={locale} navigation={navigation} />
      <main id="main-content" className="pt-[88px] lg:pt-[110px]">
        {locale !== "fr" && <div role="status" className="mx-auto max-w-7xl px-6 py-3 text-sm text-slate-700" data-international-availability={locale}>{V2_INTL_REVIEW[locale][2]}</div>}
        {children}
      </main>
      <Footer copy={copy} navigation={navigation} />
    </div>
  );
}
