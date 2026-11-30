"use client";

import { useState } from "react";

export default function PdfCheck({ expected, specimen = true }: { expected: string; specimen?: boolean }) {
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  async function check(file: File | undefined) {
    setResult("");
    if (!file) return;
    if (file.size > 20 * 1024 * 1024 || !file.name.toLowerCase().endsWith(".pdf")) {
      setResult("Sélectionnez un PDF de 20 Mo maximum.");
      return;
    }
    setBusy(true);
    try {
      const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
      const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
      setResult(hex === expected ? (specimen ? "Fichier identique au spécimen de référence. Ce spécimen reste non valable." : "Fichier identique au PDF enregistré. Consultez le statut du document ci-dessus.") : (specimen ? "Fichier différent du spécimen de référence." : "Fichier différent du PDF enregistré."));
    } catch {
      setResult("Le contrôle du fichier a échoué. Réessayez dans un navigateur compatible.");
    } finally { setBusy(false); }
  }
  return <div className="mt-5 space-y-3">
    <label htmlFor="report-pdf" className="block font-semibold text-[#0B3A63]">Contrôler le fichier PDF (facultatif)</label>
    <p className="text-sm text-slate-600">Le fichier est contrôlé sur votre appareil, sans être transmis à Certif-Scope.</p>
    <input id="report-pdf" type="file" accept=".pdf,application/pdf" disabled={busy} onChange={e => void check(e.target.files?.[0])} className="block w-full text-sm text-slate-700" />
    <p role="status" aria-live="polite" className="text-sm font-semibold text-[#0B3A63]">{busy ? "Contrôle en cours…" : result}</p>
  </div>;
}
