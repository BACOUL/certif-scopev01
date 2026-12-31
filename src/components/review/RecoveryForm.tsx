"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { reviewInvoiceTarget } from "@/lib/review-return";
import type { RecoveryCopy } from "./recovery-copy";

type Action = "document" | "facture" | "relance" | "etat";
const states = ["missing", "waiting", "confirmed", "preparing", "ready", "unavailable"] as const;
const button = "min-h-12 rounded-xl border border-[#0B3A63] px-4 py-2 font-semibold text-[#0B3A63] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2";
const root = "/fr/commande-test/";

function failure(response: Response, action: Action): keyof RecoveryCopy {
  if (response.status === 403 || response.status === 404) return "invalid";
  if (response.status === 409) {
    if (action === "facture") return "invoicePending";
    if (action === "relance") return "mailPending";
    if (action === "document") return response.headers.get("retry-after") === "90" ? "preparing" : "unverified";
  }
  if (action === "document" && response.status === 503 && response.headers.get("retry-after") === "90") return "failed";
  return "error";
}

// Only the original form field holds the code. A navigation or edit invalidates
// the response, even if an earlier request finishes after the next one.
export default function RecoveryForm({ copy, mail }: { copy: RecoveryCopy; mail: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [message, show] = useState<keyof RecoveryCopy | null>(null);
  const busy = message === "checking" || message === "retrieving";

  const reset = useCallback(() => {
    pending.current?.abort();
    pending.current = null;
    show(null);
  }, []);
  const clear = useCallback(() => {
    reset();
    if (input.current) input.current.value = "";
  }, [reset]);

  useEffect(() => {
    setHydrated(true);
    window.addEventListener("pagehide", clear);
    return () => {
      window.removeEventListener("pagehide", clear);
      pending.current?.abort();
    };
  }, [clear]);

  async function run(action: Action) {
    const field = input.current;
    if (pending.current || !field?.reportValidity()) return;
    const controller = new AbortController();
    const { signal } = controller;
    pending.current = controller;
    show(action === "document" ? "retrieving" : "checking");
    const timeout = window.setTimeout(() => {
      if (pending.current !== controller) return;
      reset();
      show("error");
    }, 65000);
    try {
      const response = await fetch(root + action + "/", {
        method: "POST", mode: "same-origin", cache: "no-store", redirect: "error", referrerPolicy: "origin",
        headers: { Accept: "application/json" }, body: new URLSearchParams({ code: field.value }), signal,
      });
      if (signal.aborted) return;
      if (response.status !== 200) {
        const problem = failure(response, action);
        if (problem === "invalid") field.value = "";
        show(problem);
        return;
      }
      const media = response.headers.get("content-type")?.split(";")[0];
      if (action === "document") {
        const match = /^attachment; filename="(CS-TEST-[A-F0-9]{24}\.pdf)"$/.exec(response.headers.get("content-disposition") ?? "");
        if (media !== "application/pdf" || !match) return show("error");
        const pdf = await response.blob();
        const signature = await pdf.slice(0, 5).text();
        if (signal.aborted) return;
        if (signature !== "%PDF-") return show("error");
        const link = document.createElement("a");
        const url = URL.createObjectURL(pdf);
        link.href = url;
        link.download = match[1];
        window.setTimeout(() => URL.revokeObjectURL(url), 60000);
        link.click();
        show("downloaded");
        return;
      }
      if (action === "relance") return show(media === "text/plain" ? "mailAccepted" : "error");
      if (media !== "application/json") return show("error");
      const data = await response.json();
      if (signal.aborted) return;
      if (action === "etat") return show(states.find(state => state === data?.state) ?? "error");
      const href = reviewInvoiceTarget(data?.href);
      if (!href) return show("error");
      const link = document.createElement("a");
      link.href = href;
      link.rel = "noreferrer noopener";
      link.referrerPolicy = "no-referrer";
      show("invoiceReady");
      link.click();
    } catch {
      if (!signal.aborted) show("error");
    } finally {
      window.clearTimeout(timeout);
      if (pending.current === controller) pending.current = null;
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const action = (event.nativeEvent as SubmitEvent).submitter?.dataset.action;
    void run(action === "facture" || action === "relance" ? action : "document");
  }

  return (
    <form method="post" action={root + "document/"} onSubmit={submit} data-hydrated={hydrated}
      className="mt-6 grid max-w-md grid-cols-1 gap-3">
      <label htmlFor="cs-download-code" className="font-semibold">{copy.label}</label>
      <p className="text-sm text-slate-700" id="code-help">{copy.help}</p>
      <input type="password" id="cs-download-code" name="code" minLength={64} maxLength={64}
        pattern="[a-f0-9]{64}" required autoComplete="off" spellCheck={false} autoCapitalize="none"
        ref={input} onChange={reset} aria-describedby="code-help" className="min-w-0 rounded-xl border p-3" />
      <p role="status" aria-live="polite" aria-atomic="true" data-state={message || "idle"}
        className={message ? "rounded-xl bg-slate-50 p-3 font-semibold text-slate-800" : "sr-only"}>{message && copy[message]}</p>
      <button type="submit" data-action="document" disabled={busy}
        className="min-h-12 rounded-xl bg-[#0B3A63] px-4 py-2 font-semibold text-white disabled:opacity-60">{copy.document}</button>
      <button type="submit" formAction={root + "facture/"} data-action="facture" disabled={busy}
        aria-describedby="bill-help" className={button}>{copy.facture}</button>
      <p id="bill-help" className="text-sm text-slate-700">{copy.invoiceHelp}</p>
      {hydrated && <button type="button" className={button} data-action="etat" disabled={busy}
        onClick={() => void run("etat")}>{copy.etat}</button>}
      {mail && <>
        <button type="submit" className={button} formAction={root + "relance/"} data-action="relance"
          disabled={busy} aria-describedby="retry-help">{copy.relance}</button>
        <p id="retry-help" className="text-sm text-slate-700">{copy.mailHelp}</p>
      </>}
      {hydrated && <button type="button" className="min-h-11 font-semibold text-slate-700 underline"
        data-action="clear" onClick={() => { clear(); input.current?.focus(); }}>{copy.clear}</button>}
    </form>
  );
}
