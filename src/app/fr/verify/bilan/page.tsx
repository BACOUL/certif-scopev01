import type { Metadata } from "next";
import Link from "next/link";
import { readFileSync } from "node:fs";
import path from "node:path";
import PdfCheck from "./PdfCheck";
import { isReportToken, lookupReport, type ReportStatus } from "@/lib/report-verification-v2";
import { createHostedReviewOrderQuery } from "@/lib/review-hosted-orders";
import { hostedReviewWebhookOrigin } from "@/lib/review-order-trial-state";
import { configuredV2Registry, createPostgresReportRegistry } from "@/lib/report-registry-postgres";

const statusLabels: Record<ReportStatus, string> = {valid: "Document valide", replaced: "Document remplacé", revoked: "Document révoqué"};
const statusColors: Record<ReportStatus, string> = {valid: "text-green-800 bg-green-50", replaced: "text-amber-900 bg-amber-50", revoked: "text-red-800 bg-red-50"};

export const metadata: Metadata = {
  title: "Vérifier un bilan carbone | Certif-Scope",
  description: "Vérification documentaire par QR code et contrôle facultatif du fichier PDF.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const displayDate=(s:string)=>s.split("-").reverse().join("/");

// Review-only: the specimen is fictional, and there is no commercial registry.
// Unknown IDs must never be treated as valid or populated from the URL.
export default async function VerifyReportPage({ searchParams }: { searchParams: Promise<{id?: string | string[]}> }) {
  const { id } = await searchParams;
  const demo = id === "CS-SPECIMEN-2023-0001";
  // Explicitly fictional status examples; never inferred from commercial IDs.
  const exampleStatus = id === "DEMO-VALID" ? "valid" : id === "DEMO-REPLACED" ? "replaced" : id === "DEMO-REVOKED" ? "revoked" : null;
  let lookup: Awaited<ReturnType<typeof lookupReport>> | null = null;
  if (typeof id === "string" && isReportToken(id)) {
    try {
      const registry = hostedReviewWebhookOrigin()
        ? createPostgresReportRegistry(createHostedReviewOrderQuery())
        : configuredV2Registry();
      lookup = registry ? await lookupReport(registry,id) : {state:"unavailable"};
    } catch { lookup = {state:"unavailable"}; }
  }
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
      {id === "REVIEW-LOCAL" ? <>
        <h2 className="text-xl font-bold text-[#0B3A63]" data-local-preview-status>Aperçu non émis — non valable</h2>
        <p>Ce QR de démonstration ne correspond à aucun document enregistré. Il ne contient ni données de l’entreprise ni référence d’un rapport délivré. Aucun paiement ni vérification commerciale.</p>
      </> : exampleStatus ? <>
        <p className="font-semibold text-sm text-slate-700">DÉMONSTRATION FICTIVE — NON VALABLE</p>
        <h2 className={"rounded-lg p-3 text-xl font-bold " + statusColors[exampleStatus]}>{statusLabels[exampleStatus]}</h2>
        <dl data-verification-record className="grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
          <div><dt className="font-semibold">Raison sociale</dt><dd>ATELIER HORIZON — Société fictive</dd></div>
          <div><dt className="font-semibold">SIREN</dt><dd>000 000 000 (fictif)</dd></div>
          <div><dt className="font-semibold">Numéro du bilan</dt><dd>CS-DEMO-0001</dd></div>
          <div><dt className="font-semibold">Période de référence</dt><dd>01/01/2023 – 31/12/2023</dd></div>
          <div><dt className="font-semibold">Date de délivrance</dt><dd>29/11/2026</dd></div>
        </dl>
        <p className="text-sm text-slate-600">Exemple d’affichage uniquement. Aucun document commercial n’est validé.</p>
      </> : demo ? <>
        <h2 className="text-xl font-bold text-[#0B3A63]">Spécimen — non valable</h2>
        <dl data-verification-record className="grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
          <div><dt className="font-semibold">Raison sociale</dt><dd>ATELIER HORIZON — Société fictive</dd></div>
          <div><dt className="font-semibold">SIREN</dt><dd>000 000 000 (fictif)</dd></div>
          <div><dt className="font-semibold">Numéro du bilan</dt><dd>CS-SPECIMEN-2023-0001</dd></div>
          <div><dt className="font-semibold">Période de référence</dt><dd>01/01/2023 – 31/12/2023</dd></div>
          <div><dt className="font-semibold">Date du spécimen</dt><dd>29/11/2026</dd></div>
        </dl>
        <a className="font-semibold underline text-[#0B3A63]" href="/fr/fiche-carbone-fournisseur/specimen/">Télécharger le spécimen PDF</a>
        {expected ? <PdfCheck expected={expected}/> : <p role="status">Contrôle du fichier indisponible.</p>}
      </> : lookup?.state === "found" ? <>
        {lookup.record.reference.startsWith("CS-TEST-")&&<p className="font-semibold text-sm text-slate-700">DOCUMENT DE TEST FICTIF — NON VALABLE POUR UN USAGE COMMERCIAL</p>}
        <h2 className={"rounded-lg p-3 text-xl font-bold "+statusColors[lookup.record.status]}>{statusLabels[lookup.record.status]}</h2>
        <dl data-verification-record className="grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
          <div><dt className="font-semibold">Raison sociale</dt><dd>{lookup.record.company}</dd></div>
          <div><dt className="font-semibold">SIREN</dt><dd>{lookup.record.siren.replace(/(\d{3})(?=\d)/g,"$1 ")}</dd></div>
          <div><dt className="font-semibold">Numéro du bilan</dt><dd>{lookup.record.reference}</dd></div>
          <div><dt className="font-semibold">Période de référence</dt><dd>{displayDate(lookup.record.periodStart)} – {displayDate(lookup.record.periodEnd)}</dd></div>
          <div><dt className="font-semibold">Date de délivrance</dt><dd>{displayDate(lookup.record.issuedDate)}</dd></div>
        </dl>
        <PdfCheck expected={lookup.record.pdfSha256} specimen={false}/>
      </> : lookup?.state === "unavailable" ? <>
        <h2 className="text-xl font-bold text-[#0B3A63]">Vérification temporairement indisponible</h2>
        <p>Le statut du document ne peut pas être confirmé. Réessayez ultérieurement ou contactez le support.</p>
      </> : lookup?.state === "unknown" ? <>
        <h2 className="text-xl font-bold text-[#0B3A63]">Document introuvable</h2>
        <p>Aucun document enregistré ne correspond à cette référence.</p>
      </> : <>
        <h2 className="text-xl font-bold text-[#0B3A63]">{id ? "Référence non vérifiable" : "Vérification par QR code"}</h2>
        <p className="text-slate-700">Le registre des nouveaux rapports n’est pas encore ouvert dans cette prévisualisation. Aucun bilan commercial ne peut être déclaré valide ici.</p>
        <Link href="/fr/verify/bilan/?id=CS-SPECIMEN-2023-0001" className="inline-block font-semibold underline text-[#0B3A63]">Essayer avec un spécimen fictif</Link>
      </>}
    </div>
    <nav aria-label="Exemples fictifs de statuts" className="mt-6 flex flex-wrap gap-4 text-sm">
      <Link href="/fr/verify/bilan/?id=DEMO-VALID" className="underline text-[#0B3A63]">Exemple valide</Link>
      <Link href="/fr/verify/bilan/?id=DEMO-REPLACED" className="underline text-[#0B3A63]">Exemple remplacé</Link>
      <Link href="/fr/verify/bilan/?id=DEMO-REVOKED" className="underline text-[#0B3A63]">Exemple révoqué</Link>
    </nav>
    <p className="mt-6 text-sm text-slate-600">La vérification porte sur l’enregistrement du document et, si demandé, l’identité du fichier. Elle ne confirme ni l’exactitude des données déclarées ni une conformité réglementaire. Les valeurs carbone ne sont pas publiées sur cette page.</p>
    <Link href="/fr/verify/" className="mt-6 inline-block font-semibold underline text-[#0B3A63]">Vérifier une ancienne attestation CO₂e</Link>
  </section>;
}
