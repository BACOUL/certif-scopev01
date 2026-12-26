"use client";

import { useEffect, useState } from "react";

type Status =
  | "loading"
  | "attestation"
  | "pack"
  | "missing"
  | "credit"
  | "pending"
  | "failed"
  | "expired"
  | "error";

async function lookup(id: string, signal: AbortSignal): Promise<Status> {
  const response = await fetch(`/api/stripe/session-type?session_id=${encodeURIComponent(id)}`, {
    cache: "no-store",
    signal,
  });
  const data = await response.json();
  if (response.ok && data?.paid === true && (data.type === "pack" || data.type === "attestation"))
    return data.type;
  if (data?.error === "SESSION_NOT_FOUND" || data?.error === "INVALID_SESSION_ID") return "missing";
  if (
    data?.error === "PAYMENT_NOT_COMPLETED" &&
    (data.state === "pending" || data.state === "failed" || data.state === "expired")
  ) {
    return data.state;
  }
  return "error";
}

export function useCheckoutReturn(sessionId: string | null) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ id: string; attempt: number; status: Status } | null>(null);
  const credit = sessionId?.startsWith("key_");
  useEffect(() => {
    if (!sessionId || credit) return;
    const controller = new AbortController();
    function finish(status: Status) {
      if (!controller.signal.aborted) setResult({ id: sessionId, attempt, status });
    }
    const timeout = window.setTimeout(() => {
      finish("error");
      controller.abort();
    }, 15000);
    lookup(sessionId, controller.signal)
      .then(finish, () => finish("error"))
      .finally(() => window.clearTimeout(timeout));
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [sessionId, attempt, credit]);

  // Never reuse a previous order's success while a new lookup is pending.
  let type: Status = "loading";
  if (!sessionId) type = "missing";
  else if (credit) type = "credit";
  else if (result?.id === sessionId && result.attempt === attempt) type = result.status;
  return { type, retry: () => setAttempt((n) => n + 1) };
}

const copy = {
  fr: {
    loading: "Vérification en cours…",
    missing: "Session introuvable. Ouvrez le lien complet de votre commande ou contactez le support.",
    credit:
      "Utilisez le lien de téléchargement reçu lors de l’utilisation du crédit. Si le lien a expiré, contactez le support sans utiliser un autre crédit.",
    pending: "Le paiement est en attente de confirmation. Ne repassez pas commande.",
    failed: "La tentative de paiement a échoué. Vérifiez son statut avant tout nouvel achat.",
    expired: "Cette session a expiré. En cas de débit, contactez le support avant tout nouvel achat.",
    error:
      "Impossible de confirmer le paiement. Réessayez ou contactez le support sans repasser commande.",
    retry: "Vérifier à nouveau",
  },
  en: {
    loading: "Checking your order…",
    missing: "Session not found. Open your full order link or contact support.",
    credit:
      "Use the download link you received when redeeming your credit. If it has expired, contact support without using another credit.",
    pending: "Payment confirmation is pending. Do not place another order.",
    failed: "The payment attempt failed. Check its status before placing another order.",
    expired: "This session has expired. If you were charged, contact support before ordering again.",
    error: "Unable to confirm payment. Try again or contact support without placing another order.",
    retry: "Check again",
  },
  de: {
    loading: "Ihre Bestellung wird geprüft…",
    missing:
      "Sitzung nicht gefunden. Öffnen Sie den vollständigen Bestelllink oder kontaktieren Sie den Support.",
    credit:
      "Nutzen Sie den Downloadlink, den Sie beim Einlösen erhalten haben. Ist er abgelaufen, kontaktieren Sie den Support, ohne ein weiteres Guthaben einzulösen.",
    pending: "Die Zahlungsbestätigung steht noch aus. Bitte bestellen Sie nicht erneut.",
    failed:
      "Der Zahlungsversuch ist fehlgeschlagen. Prüfen Sie den Status vor einer weiteren Bestellung.",
    expired:
      "Diese Sitzung ist abgelaufen. Bei einer Abbuchung kontaktieren Sie bitte vor einer weiteren Bestellung den Support.",
    error:
      "Zahlung nicht bestätigt. Prüfen Sie den Status erneut oder kontaktieren Sie den Support, ohne erneut zu bestellen.",
    retry: "Erneut prüfen",
  },
};

export function ReturnNotice({
  type,
  retry,
  locale,
}: {
  type: Status;
  retry: () => void;
  locale: keyof typeof copy;
}) {
  if (type === "attestation" || type === "pack") return null;
  const c = copy[locale];
  return (
    <div className="mt-4 text-[#0B3A63]">
      <p role="status">{c[type]}</p>
      {(type === "pending" || type === "failed" || type === "error") && (
        <button
          type="button"
          className="mt-4 min-h-12 rounded-xl bg-[#0B3A63] px-6 py-3 font-semibold text-white"
          onClick={retry}
        >
          {c.retry}
        </button>
      )}
    </div>
  );
}
