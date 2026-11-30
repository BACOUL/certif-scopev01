import type { Metadata } from "next";
import Link from "next/link";
import { readFileSync } from "node:fs";
import path from "node:path";
import PdfCheck from "./PdfCheck";

export const metadata: Metadata = {
  title: "Vérifier un bilan carbone | Certif-Scope",
  description: "Vérification documentaire par QR code et contrôle facultatif du fichier PDF.",
  robots: { index: false, follow: false },
};
export const runtime = "nodejs";

// Review-only: the specimen is fictional, and there is no commercial registry.
// Unknown IDs must never be treated as valid or populated from the URL.
export default async function VerifyReportPage({ searchParams }: { searchParams: Promise<{id?: string | string[]}> }) {
  const { id } = await searchParams;
  const demo = id === "CS-SPECIMEN-2023-0001";
  let expected: string | null = null;
  if (demo) {
    try {
      const manifest = JSON.parse(readFileSync(path.join(process.cwd(), "public", "specimens", "manifest.json"), "utf8"));
      const value = manifest.files["bilan-carbone-fr.pdf"];
      if (typeof value === "string" && /^[a-f0-9]{64}$/.test(value)) expected = value;
    } catch { /* fail closed */ }
  }
  return <section className="mx-auto max-w-3xl px-6 py-10 md:py-14">
    <header className="mb-8"><p className="text-sm font-semibold text-[#64748B]">Certif-Scope · Vérification documentaire</p>
    <h1 className="mt-3 text-3xl font-extrabold text-[#0B3A63]">Vérifier un bilan carbone</h1>
    <p className="mt-4 text-slate-700">Scannez le QR code du rapport pour retrouver sa référence et son statut dans le registre Certif-Scope. Le contrôle facultatif du PDF compare le fichier au document délivré.</p></header>
    <div className="rounded-2xl border border-[#0B3A63]/15 bg-[#F8FAFC] p-6 space-y-4">
      {demo ? <>
        <h2 className="text-xl font-bold text-[#0B3A63]">Spécimen — non valable</h2>
        <dl className="grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
          <div><dt className="font-semibold">Entreprise</dt><dd>Entreprise fictive</dd></div>
          <div><dt className="font-semibold">Référence</dt><dd>CS-SPECIMEN-2023-0001</dd></div>
          <div><dt className="font-semibold">Période</dt><dd>01/01/2023 – 31/12/2023</dd></div>
          <div><dt className="font-semibold">Date du spécimen</dt><dd>29/11/2026</dd></div>
        </dl>
        <a className="font-semibold underline text-[#0B3A63]" href="/fr/fiche-carbone-fournisseur/specimen/">Télécharger le spécimen PDF</a>
        {expected ? <PdfCheck expected={expected}/> : <p role="status">Contrôle du fichier indisponible.</p>}
      </> : <>
        <h2 className="text-xl font-bold text-[#0B3A63]">{id ? "Référence non vérifiable" : "Vérification par QR code"}</h2>
        <p className="text-slate-700">Le registre des nouveaux rapports n’est pas encore ouvert dans cette prévisualisation. Aucun bilan commercial ne peut être déclaré valide ici.</p>
        <Link href="/fr/verify/bilan/?id=CS-SPECIMEN-2023-0001" className="inline-block font-semibold underline text-[#0B3A63]">Essayer avec un spécimen fictif</Link>
      </>}
    </div>
    <p className="mt-6 text-sm text-slate-600">La vérification porte sur l’enregistrement du document et, si demandé, l’identité du fichier. Elle ne confirme ni l’exactitude des données déclarées ni une conformité réglementaire. Les valeurs carbone ne sont pas publiées sur cette page.</p>
    <Link href="/fr/verify/" className="mt-6 inline-block font-semibold underline text-[#0B3A63]">Vérifier une ancienne attestation CO₂e</Link>
  </section>;
}
