import type { Metadata } from "next";
import AssessmentForm from "../../generate/AssessmentForm";
export const metadata:Metadata={title:"Documents existants — assistance Certif-Scope",robots:{index:false,follow:false}};
export default function ExistingDocumentSupport(){
 return <section className="mx-auto max-w-5xl px-6 py-12"><h1 className="text-3xl font-bold text-[#0B3A63]">Assistance pour les documents existants</h1><p className="mt-4 text-[#475569]">Parcours conservé pour les commandes et clés historiques. Aucun paiement ni utilisation de crédit dans cette prévisualisation. Contactez le support avant toute opération.</p><div className="mt-5 flex flex-wrap gap-5 text-[#0B3A63] font-semibold underline"><a href="/fr/support/document-existant/methode/">Méthode applicable aux documents existants</a><a href="/fr/verify/">Vérifier un document</a><a href="/fr/contact/">Contacter le support</a></div><div className="mt-8"><AssessmentForm /></div></section>;
}