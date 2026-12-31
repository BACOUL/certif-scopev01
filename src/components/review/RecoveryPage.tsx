import Link from "next/link";
import { connection } from "next/server";
import { paths, type SiteLocale } from "@/lib/site-locales";
import { canReviewOrder } from "@/lib/review-order-trial-state";
import { reviewReturnPaths } from "@/lib/review-return";
import { recoveryCopy } from "./recovery-copy";
import RecoveryForm from "./RecoveryForm";

export async function RecoveryLink({ locale }: { locale: SiteLocale }) {
  if (process.env.CS_REVIEW_ORDER_TRIAL !== "1") return null;
  await connection();
  if (!canReviewOrder()) return null;
  return <Link href={reviewReturnPaths[locale]} prefetch={false} data-resume-trial={locale}
    className="mt-4 inline-block py-2 font-semibold text-[#0B3A63] underline">{recoveryCopy[locale].resume}</Link>;
}

export default async function RecoveryPage({ locale }: { locale: SiteLocale }) {
  if (process.env.CS_REVIEW_ORDER_TRIAL === "1") await connection();
  const copy = recoveryCopy[locale];
  return (
    <section className="mx-auto max-w-3xl px-6 pb-20 pt-10 md:px-8" data-private-return={locale}>
      <p className="text-sm font-bold text-[#0B3A63]">{copy.badge}</p>
      <h1 className="mt-3 text-3xl font-extrabold text-[#0B3A63]">{copy.title}</h1>
      <p className="mt-4 leading-relaxed text-[#475569]">{copy.intro}</p>
      <p className="mt-4 text-sm font-semibold text-[#475569]">{copy.warning}</p>
      {canReviewOrder() ? (
        <RecoveryForm key={locale} copy={copy} mail={process.env.CS_REVIEW_DELIVERY_MODE === "resend"} />
      ) : <p className="mt-6 rounded-xl bg-slate-50 p-4 text-slate-800">{copy.closed}</p>}
      <Link href={paths[locale].generate + "#simulation-fournisseur"} prefetch={false}
        className="mt-6 inline-block font-semibold text-[#0B3A63] underline">{copy.back}</Link>
    </section>
  );
}
