import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EuFlowShell from "@/components/international/EuFlowShell";
import V2InternationalReview from "@/components/international/V2InternationalReview";
import { V2_INTL_REVIEW } from "@/lib/v2-international-review";
import { isEuNonCoreLocale } from "@/lib/eu-flow";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!isEuNonCoreLocale(locale)) return {};
  const [title, description, availability] = V2_INTL_REVIEW[locale];
  return {
    title: `${title} | Certif-Scope`,
    description: description + " " + availability,
    alternates: { canonical: `https://www.certif-scope.com/${locale}/generate/` },
    robots: { index: false, follow: true },
  };
}

export default async function GeneratePage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isEuNonCoreLocale(locale)) notFound();
  return (
    <EuFlowShell locale={locale}>
      <V2InternationalReview locale={locale} />
    </EuFlowShell>
  );
}
