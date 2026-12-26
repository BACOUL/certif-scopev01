"use client";
import { useState } from "react";
import { ReturnNotice, useCheckoutReturn } from "@/components/CheckoutReturn";
import Link from "next/link";
import { internationalCopy } from "@/lib/international-copy";
import { paths } from "@/lib/site-locales";
export default function Success({
  locale,
  sessionId,
}: {
  locale: "en" | "de";
  sessionId: string | null;
}) {
  const c = internationalCopy[locale].success;
  const { type, retry } = useCheckoutReturn(sessionId);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  async function download() {
    if (type !== "attestation" || !sessionId || downloading) return;
    setDownloading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/attestation/issue?session_id=${encodeURIComponent(sessionId)}`,
      );
      if (
        !res.ok ||
        !res.headers.get("content-type")?.includes("application/pdf")
      )
        throw new Error();
      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "certif-scope-attestation.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      setError(c.downloadError);
    } finally {
      setDownloading(false);
    }
  }
  return (
    <section className="mx-auto max-w-3xl px-6 py-12">
      <div className="rounded-2xl border p-6 text-center shadow-sm md:p-10">
        <h1 aria-live="polite" className="text-3xl font-extrabold text-[#0B3A63]">
          {type === "attestation" || type === "pack" ? c.found : internationalCopy[locale].nav.success}
        </h1>
        <ReturnNotice locale={locale} type={type} retry={retry} />
        {type === "pack" && (
          <p className="mt-4 leading-relaxed text-[#475569]">{c.pack}</p>
        )}
        {type === "attestation" && (
          <>
            <p className="mt-4 text-lg font-semibold text-[#0B3A63]">
              {c.ready}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#475569]">
              {c.archive}
            </p>
            <button
              type="button"
              disabled={downloading}
              aria-busy={downloading}
              onClick={download}
              className="mt-6 rounded-xl bg-[#0B3A63] px-6 py-3 font-semibold text-white disabled:opacity-60"
            >
              {downloading ? c.preparing : c.download}
            </button>
            <p className="mt-4 text-sm leading-relaxed text-[#475569]">
              {c.email}
            </p>
          </>
        )}
        {error && (
          <p role="alert" className="mt-4 text-red-700">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-5">
          {(type === "attestation" || type === "pack") && (
            <Link
              className="font-semibold text-[#0B3A63] underline"
              href={paths[locale].generate}
            >
              {c.another}
            </Link>
          )}
          <Link
            className="font-semibold text-[#0B3A63] underline"
            href={paths[locale].contact}
          >
            {internationalCopy[locale].nav.contact}
          </Link>
        </div>
      </div>
    </section>
  );
}
