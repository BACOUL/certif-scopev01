"use client";

import { useEffect, useState } from "react";
import type { Calculation } from "@/lib/carbon/calculate";
import { simulationCsv } from "@/lib/b3-preview-reporting";
import { trialPayload, trialSample } from "@/lib/review-trial-payload";

async function sha256(value: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

type Match = { result: Calculation; dossier: string; csv: string; company: string };

export default function ReviewTrialForm({ result }: { result: Calculation }) {
  const [match, setMatch] = useState<Match | null>(null);
  useEffect(() => {
    let current = true;
    const dossier = trialPayload(result.assessment);
    if (!dossier) return;
    // No HTTP request, client storage or draft identifiers involved.
    Promise.all([sha256(dossier), sha256(simulationCsv(result))]).then(([input, csv]) => {
      const sample = trialSample(input, csv);
      if (current && sample) setMatch({ result, dossier, csv, company: sample.company });
    }).catch(() => { if (current) setMatch(null); });
    return () => { current = false; };
  }, [result]);

  if (match?.result !== result) return (
    <p data-trial-unavailable className="mt-4 text-sm text-[#475569]">
      Essai privé réservé aux deux dossiers fictifs de contrôle. Le CSV gratuit reste disponible.
    </p>
  );
  return (
    <form method="post" action="/fr/commande-test/questionnaire/" data-hosted-trial
      className="mt-4 grid min-w-0 gap-3 border-t border-[#0B3A63]/15 pt-3">
      <input type="hidden" name="dossier" value={match.dossier} />
      <input type="hidden" name="csv" value={match.csv} />
      <p className="text-sm text-[#475569]" id="trial-summary">
        Essai privé sous le nom fictif « {match.company} ». Seuls les relevés anonymisés,
        leurs paramètres et l’empreinte du CSV servent à la commande de test.
        L’identité saisie et les textes libres restent dans votre navigateur.
      </p>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" required name="synthetic" value="yes" />
        Je confirme que toutes ces valeurs sont fictives et j’autorise leur enregistrement pour cet essai.
      </label>
      <label htmlFor="trial-operator" className="text-sm font-semibold">Code privé d’essai</label>
      <input id="trial-operator" type="password" autoComplete="off" name="code" required
        pattern="[a-f0-9]{64}" minLength={64} maxLength={64} aria-describedby="trial-summary"
        className="min-h-11 w-full min-w-0 rounded-xl border border-[#475569] p-3" />
      <button type="submit" className="min-h-12 rounded-xl bg-[#0B3A63] p-3 font-semibold text-white">
        Tester la commande à 89 € sans débit réel
      </button>
    </form>
  );
}
