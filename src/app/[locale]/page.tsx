import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { V2_INTL_REVIEW } from "@/lib/v2-international-review";
import EuropeanLanding from "@/components/international/EuropeanLanding";
import {
  EU_HOME_LOCALES,
  EU_OG_LOCALES,
  HOME_LANGUAGE_ALTERNATES,
  isEuHomeLocale,
  type EuHomeLocale,
} from "@/lib/eu-home-locales";

const FULL_PRODUCT_LOCALES = new Set<EuHomeLocale>(["fr", "en", "de"]);

type Params = Promise<{ locale: string }>;

export function generateStaticParams() {
  return EU_HOME_LOCALES.filter((locale) => !FULL_PRODUCT_LOCALES.has(locale)).map(
    (locale) => ({ locale }),
  );
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!isEuHomeLocale(locale) || FULL_PRODUCT_LOCALES.has(locale)) return {};

  const [title, description, availability] = V2_INTL_REVIEW[locale as keyof typeof V2_INTL_REVIEW];
  const copy = { title, description: description + " " + availability };
  const canonical = `https://www.certif-scope.com/${locale}/`;

  return {
    title: `${copy.title} | Certif-Scope`,
    description: copy.description,
    alternates: {
      canonical,
      languages: HOME_LANGUAGE_ALTERNATES,
    },
    openGraph: {
      type: "website",
      title: `${copy.title} | Certif-Scope`,
      description: copy.description,
      url: canonical,
      siteName: "Certif-Scope",
      locale: EU_OG_LOCALES[locale],
      images: [
        {
          url: "https://www.certif-scope.com/specimens/bilan-carbone-fr-page-1.png",
          width: 1191,
          height: 1684,
          alt: copy.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${copy.title} | Certif-Scope`,
      description: copy.description,
      images: ["https://www.certif-scope.com/specimens/bilan-carbone-fr-page-1.png"],
    },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleHome({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isEuHomeLocale(locale) || FULL_PRODUCT_LOCALES.has(locale)) notFound();

  return (
    <EuropeanLanding
      locale={locale as Exclude<EuHomeLocale, "fr" | "en" | "de">}
    />
  );
}
