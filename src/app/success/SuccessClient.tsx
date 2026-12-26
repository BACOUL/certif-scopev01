"use client";

import Link from "next/link";
import { useState } from "react";
import { ReturnNotice, useCheckoutReturn } from "@/components/CheckoutReturn";

const nextSteps = [
  "Téléchargez votre PDF.",
  "Sauvegardez-le dans vos documents.",
  "Transmettez-le uniquement si la demande correspond à une attestation CO₂e indicative.",
  "Conservez l’identifiant de vérification présent dans le document.",
];

export default function SuccessClient({
  sessionId,
}: {
  sessionId: string | null;
}) {
  const { type, retry } = useCheckoutReturn(sessionId);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const handleDownload = async () => {
    if (type !== "attestation" || !sessionId || downloading) return;
    setDownloading(true);
    setDownloadError("");
    try {
      const response = await fetch(`/api/attestation/issue?session_id=${encodeURIComponent(sessionId)}`);
      if (!response.ok || !response.headers.get("content-type")?.includes("application/pdf")) throw new Error("PDF unavailable");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "attestation-certif-scope.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      setDownloadError("Le téléchargement a échoué. Vous pouvez réessayer depuis cette page, ou contacter le support. Ne repassez pas commande pour résoudre cet incident.");
    } finally { setDownloading(false); }
  };

  // ======================================================
  // RENDER
  // ======================================================
  return (
    <section className="mx-auto w-full max-w-3xl space-y-6">
      <div className="rounded-2xl border border-[#0B3A63]/10 bg-white p-6 text-center shadow-sm md:p-10">
        <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-[#1FB6C1]" />

        <h1 aria-live="polite" className="text-3xl font-extrabold text-[#0B3A63] md:text-4xl">
          {type === "attestation" || type === "pack" ? "Commande retrouvée" : "Suivi de votre commande"}
        </h1>

        <ReturnNotice locale="fr" type={type} retry={retry} />

        {type === "attestation" && (
          <>
            <p className="mt-4 text-lg font-semibold text-[#0B3A63]">
              Votre paiement est confirmé. Vous pouvez demander le téléchargement du PDF.
            </p>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#0B3A63]/75">
              Conservez ce fichier immédiatement. Certif-Scope ne garde pas de
              copie récupérable du PDF.
            </p>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#0B3A63]/70">
              Pour un paiement unitaire, vérifiez aussi l’email de livraison prévu par le service, ainsi que les courriers indésirables. En cas d’incident, contactez le support avec votre référence de commande avant tout nouvel achat.
            </p>

            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              aria-busy={downloading}
              className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-[#0B3A63] px-8 py-3 font-semibold text-white transition hover:opacity-90 sm:w-auto"
            >
              {downloading ? "Préparation du téléchargement…" : "Télécharger mon attestation PDF"}
            </button>
            {downloadError && <p role="alert" className="mt-4 text-sm text-red-700">{downloadError}</p>}
            <p className="mt-4 text-sm"><a href="mailto:support@certif-scope.com" className="font-semibold underline text-[#0B3A63]">Contacter le support</a></p>
          </>
        )}

        {type === "pack" && (
          <>
            <p className="mt-4 text-lg font-semibold text-[#0B3A63]">
              Votre achat est confirmé.
            </p>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#0B3A63]/75">
              Les clés d’accès sont envoyées par email après confirmation du paiement. Chaque clé permet de générer un document et doit être utilisée dans les 365 jours suivant sa création. Vérifiez les courriers indésirables puis contactez le support si l’email n’arrive pas, sans racheter le pack.
            </p>

            <Link
              href="/fr/generate/"
              className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-[#0B3A63] px-8 py-3 font-semibold text-white transition hover:opacity-90 sm:w-auto"
            >
              Générer une autre attestation
            </Link>
          </>
        )}
      </div>

      {type === "attestation" && (
        <>
          <div className="rounded-2xl border border-[#0B3A63]/10 bg-white p-6 shadow-sm md:p-7">
            <h2 className="text-xl font-bold text-[#0B3A63]">
              À faire maintenant
            </h2>

            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#0B3A63]/75">
              {nextSteps.map((step) => (
                <li key={step} className="flex gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#1FB6C1]" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#0B3A63]/10 bg-white p-6 shadow-sm md:p-7">
            <h2 className="text-xl font-bold text-[#0B3A63]">
              Rappel de périmètre
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-[#0B3A63]/75">
              Cette attestation est indicative, non auditée, non réglementaire,
              non CSRD/ESRS et ne remplace pas un bilan carbone complet. Elle
              sert à répondre à une demande documentaire simple lorsqu’aucune
              méthode obligatoire n’est imposée.
            </p>
          </div>
        </>
      )}

      <div className="rounded-2xl border border-[#0B3A63]/10 bg-white p-6 text-center shadow-sm">
        <p className="text-sm leading-relaxed text-[#0B3A63]/70">
          Les données détaillées ne sont pas utilisées à des fins de tracking
          marketing. Certif-Scope ne garde pas de copie récupérable des PDF.
        </p>

        <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/fr/"
            className="inline-flex w-full items-center justify-center rounded-xl border border-[#0B3A63]/20 px-6 py-3 text-sm font-semibold text-[#0B3A63] transition hover:bg-[#F8FAFC] sm:w-auto"
          >
            Retour à l’accueil
          </Link>

          {type === "attestation" && (
            <Link
              href="/fr/generate/"
              className="inline-flex w-full items-center justify-center rounded-xl border border-[#0B3A63]/20 px-6 py-3 text-sm font-semibold text-[#0B3A63] transition hover:bg-[#F8FAFC] sm:w-auto"
            >
              Générer une autre attestation
            </Link>
          )}
        </div>
      </div>

      {(type !== "loading" && type !== "attestation") && (
        <p className="text-center text-sm text-[#0B3A63]"><a href="mailto:support@certif-scope.com" className="font-semibold underline">Contacter le support avec la référence de commande</a> · Ne repassez pas commande pour résoudre un incident.</p>
      )}
    </section>
  );
}
