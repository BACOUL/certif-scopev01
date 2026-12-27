"use client";

import { useEffect, useRef, useState } from "react";
import {
  REQUEST_LIMIT, reviewAnswers, reviewRequest, topicIds, topics,
  type Answers, type Review,
} from "@/lib/request-analysis/review-fr";

const field = "w-full rounded-xl border border-[#64748B] bg-white p-3 text-base font-normal text-[#1E293B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3A63]";
const titles = {
  outside: "Point hors périmètre à vérifier",
  clarify: "Périmètre à préciser avec votre client",
  "manual-check": "Vérifiez les détails avant de simuler",
};

function Orientation({ review }: { review: Review }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, [review]);

  return (
    <section aria-labelledby="buyer-result" className="mt-5 border-t border-[#0B3A63]/20 pt-5 text-[#1E293B]">
      <h3 ref={heading} id="buyer-result" tabIndex={-1}
        className="scroll-mt-28 text-lg font-bold text-[#0B3A63]">
        {titles[review.status]}
      </h3>
      {review.findings.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {review.findings.map(({ topic, quote }) => (
            <li key={topic} className="border-l-4 border-[#1FB6C1] pl-3">
              <strong>{topics[topic].label}</strong>
              {quote && <span className="break-words"> · « {quote} »</span>}
              <p>{topics[topic].reason}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2">Confirmez l’exercice et le lieu des consommations. La simulation française porte sur les scopes 1 et 2 en France continentale.</p>
      )}
      {review.hints.length > 0 && (
        <details className="mt-4">
          <summary className="cursor-pointer font-semibold text-[#0B3A63]">Voir les mentions à confirmer</summary>
          <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
            {review.hints.map(({ label, quotes }, i) => (
              <div key={i}>
                <dt className="font-semibold">{label}</dt>
                <dd className="break-words">{quotes.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      <div className="mt-4 rounded-xl bg-white p-4">
        <p className="text-sm font-bold text-[#0B3A63]">Question à transmettre à votre client</p>
        <p className="mt-1 select-all">{review.question}</p>
      </div>
      <p className="mt-3 text-sm">Cette lecture peut manquer une exigence. Elle ne garantit pas l’acceptation du rapport. La simulation gratuite reste accessible ci-dessous.</p>
    </section>
  );
}

function CheckInputs() {
  const input = useRef<HTMLTextAreaElement>(null);
  const [manual, setManual] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});
  const [review, setReview] = useState<Review | null>(null);
  const [error, setError] = useState("");

  function clear() {
    if (input.current) input.current.value = "";
    setAnswers({});
    setReview(null);
    setError("");
  }

  function check() {
    if (manual) {
      setReview(reviewAnswers(answers));
      return;
    }
    const raw = input.current?.value ?? "";
    if (raw.length > REQUEST_LIMIT || !raw.trim()) {
      setReview(null);
      setError(raw.length > REQUEST_LIMIT
        ? "La demande dépasse 12 000 caractères. Aucune partie n’a été analysée. Utilisez les questions sans coller le texte."
        : "Collez une demande anonymisée ou utilisez les questions sans texte.");
      input.current?.focus();
      return;
    }
    setReview(reviewRequest(raw));
  }

  return (
    <div className="mt-3">
      <p id="buyer-limits" className="text-sm text-[#475569]">
        Repérez les exigences que le rapport ne couvre pas. Aucun achat ni envoi au client.
      </p>
      <button type="button" onClick={() => { clear(); setManual(!manual); }}
        className="my-1 min-h-11 text-left text-sm font-semibold text-[#0B3A63] underline underline-offset-4">
        {manual ? "Coller plutôt une demande anonymisée" : "Répondre à quatre questions sans coller de texte"}
      </button>
      {manual ? (
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="sr-only">Exigences du client</legend>
          {topicIds.map(topic => (
            <label key={topic} className="flex flex-col justify-between gap-2 font-semibold">
              {topics[topic].prompt}
              <select className={field} value={answers[topic] ?? "unknown"} autoComplete="off"
                onChange={event => {
                  setReview(null);
                  setAnswers({ ...answers, [topic]: event.target.value });
                }}>
                <option value="unknown">À confirmer</option>
                <option value="yes">Oui</option>
                <option value="no">Non</option>
              </select>
            </label>
          ))}
        </fieldset>
      ) : (
        <>
          <label htmlFor="buyer-request" className="block font-semibold">Demande anonymisée en français</label>
          <p id="buyer-privacy" className="mb-2 mt-1 text-sm text-[#475569]">
            Retirez les noms, coordonnées et références confidentielles. Le texte reste dans cet onglet et s’efface à la fermeture du panneau.
          </p>
          <textarea id="buyer-request" ref={input} rows={4} autoComplete="off" autoCorrect="off"
            spellCheck={false} aria-invalid={Boolean(error)} aria-describedby={error ? "buyer-privacy buyer-error" : "buyer-privacy"}
            className={field} placeholder="Ex. Fournissez vos émissions des scopes 1, 2 et 3 pour 2025."
            onChange={() => { setReview(null); setError(""); }} />
          {error && <p id="buyer-error" role="alert" className="text-sm font-semibold text-red-800">{error}</p>}
        </>
      )}
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={check} className="min-h-12 rounded-xl bg-[#0B3A63] px-5 py-3 font-semibold text-white">
          Vérifier le périmètre
        </button>
        <button type="button" onClick={clear} className="min-h-12 px-2 font-semibold text-[#0B3A63] underline">
          Tout effacer
        </button>
      </div>
      {review && <Orientation review={review} />}
    </div>
  );
}

export default function BuyerRequestCheck() {
  const [open, setOpen] = useState(false);
  return (
    <details id="buyer-check" onToggle={event => setOpen(event.currentTarget.open)}
      className="mb-5 rounded-2xl border border-[#0B3A63]/20 bg-[#F8FAFC] px-5 text-[#1E293B]">
      <summary className="cursor-pointer py-4 font-bold text-[#0B3A63]">
        Vérifier la demande de mon client <span className="text-sm font-normal">· Facultatif</span>
      </summary>
      {open && <div className="pb-5"><CheckInputs /></div>}
    </details>
  );
}
