import {notFound} from "next/navigation";
import {reviewOrderTrialOrigin} from "@/lib/review-order-trial-state";

export const dynamic="force-dynamic";
export const metadata={title:"Commande de test · Certif-Scope",robots:{index:false,follow:false}};

export default function TestOrder(){
  if(!reviewOrderTrialOrigin())notFound();
  return <section className="mx-auto max-w-xl px-6 py-12">
    <h1 className="text-3xl font-bold text-[#0B3A63]">Essayer une commande de test</h1>
    <p className="mt-4 text-[#475569]">L’essai utilise une entreprise fictive. Les données de votre diagnostic ne sont ni transférées ni enregistrées. Aucun débit réel.</p>
    <form method="post" action="/fr/commande-test/demarrer/" className="mt-6 grid gap-3">
      <label htmlFor="cs-test-code" className="font-semibold">Code privé d’essai</label>
      <input type="password" id="cs-test-code" name="code" minLength={64} maxLength={64} autoComplete="off" required className="rounded-xl border p-3" />
      <button type="submit" className="min-h-12 rounded-xl bg-[#0B3A63] px-4 font-semibold text-white">Continuer vers Stripe en mode test</button>
    </form>
  </section>;
}
