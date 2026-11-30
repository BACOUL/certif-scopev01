// PATH: src/app/fr/terms/page.tsx

import type { Metadata } from "next";

/* ======================================================
   SEO METADATA — CONDITIONS GÉNÉRALES D’UTILISATION
====================================================== */

export const metadata: Metadata = {
  title: "Conditions d’utilisation — Certif-Scope",
  description:
    "Conditions d’utilisation encadrant l’usage de Certif-Scope : périmètre du service, prix, responsabilités, principes privacy-by-design et droit applicable.",
  alternates: {
    canonical: "https://www.certif-scope.com/fr/terms/",
    languages: {
      en: "https://www.certif-scope.com/terms",
      fr: "https://www.certif-scope.com/fr/terms/",
    },
  },
  openGraph: {
    title: "Conditions d’utilisation — Certif-Scope",
    description:
      "Conditions d’utilisation du site Certif-Scope et informations sur le futur bilan carbone simplifié.",
    url: "https://www.certif-scope.com/fr/terms/",
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

/* ======================================================
   PAGE
====================================================== */

export default function TermsPageFR() {
  return (
    <section
      id="terms"
      data-section="terms"
      className="max-w-7xl mx-auto px-6 pt-8 pb-16 md:pt-12 md:pb-24"
    >
      {/* JSON-LD — WebPage (LEGAL / TERMS) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Conditions d’utilisation",
            url: "https://www.certif-scope.com/fr/terms/",
            description:
              "Conditions d’utilisation du site, projet de vente du bilan carbone et droits des anciens clients.",
            isPartOf: {
              "@type": "WebSite",
              name: "Certif-Scope",
              url: "https://www.certif-scope.com",
            },
          }),
        }}
      />

      {/* JSON-LD — BreadcrumbList */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Accueil",
                item: "https://www.certif-scope.com/fr/",
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Conditions d’utilisation",
                item: "https://www.certif-scope.com/fr/terms/",
              },
            ],
          }),
        }}
      />

      {/* TOP ANCHOR */}
      <div id="top" />

      {/* EN-TÊTE CANONIQUE */}
      <header className="mb-8 md:mb-14">
        <p className="uppercase text-xs tracking-wider text-[#64748B] mb-3">
          Certif-Scope — Cadre légal
        </p>

        <h1 className="text-3xl md:text-4xl font-extrabold text-[#0B3A63] mb-6">
          Conditions d’utilisation
        </h1>

        <p className="text-lg text-gray-700 leading-relaxed max-w-3xl">
          Cette page distingue le nouveau bilan carbone simplifié en cours de préparation des documents historiques déjà délivrés. Aucun achat du nouveau bilan n’est possible dans cet aperçu.
        </p>

        <div className="w-20 h-[2px] bg-gray-300 mt-10" />
      </header>

      <section className="mb-12 rounded-2xl border border-slate-200 bg-slate-50 p-6 max-w-4xl" aria-label="Projet de conditions du bilan carbone">
        <h2 className="text-xl font-bold text-[#0B3A63]">Nouveau bilan carbone simplifié — projet de conditions</h2>
        <p className="mt-3">Le service envisagé comporte une simulation gratuite et un rapport PDF personnalisé à 89 €, sans abonnement. Le périmètre couvre les consommations d’énergie et les émissions des scopes 1 et 2, selon la méthode et les facteurs documentés. Les résultats déclaratifs ne constituent ni un audit, ni une certification, ni un BEGES réglementaire, ni un rapport VSME complet.</p>
        <p className="mt-3">Le QR code permettra de consulter le statut documentaire et les informations d’identification du bilan ; le contrôle facultatif du fichier PDF vérifiera son intégrité, pas les données déclarées.</p>
        <div className="mt-4 space-y-3">
          <h3 className="font-bold">Conditions de vente proposées — clients professionnels</h3>
          <p>La simulation est gratuite et ne vaut pas commande. Le bilan unitaire est proposé à 89 €, les packs de 5, 10 et 50 bilans à 349 €, 590 € et 2 450 €. Le prix total, les taxes applicables, le délai de délivrance et les conditions du pack seront communiqués avant validation de la commande. Aucun abonnement ni renouvellement automatique.</p>
          <p>Le paiement est exigible à la commande par Stripe. Une confirmation de paiement et une facture seront mises à disposition. En cas d'incident, le support vérifiera la commande avant tout nouvel achat. Pour les sommes professionnelles exigibles restées impayées, le projet prévoit des pénalités au taux de refinancement de la BCE majoré de dix points, exigibles sans rappel dès le lendemain de l'échéance, et l'indemnité forfaitaire légale de 40 € pour frais de recouvrement. Cette clause reste soumise à validation avant ouverture.</p>
          <p>Chaque crédit donne droit à un document dans le périmètre et selon les conditions acceptées lors de l'achat. Les anciens crédits conservent leurs droits acquis, leur solde et leur échéance. Aucun nouveau paiement ne sera demandé pour résoudre un simple problème technique de clé. Le passage au nouveau format ne sera pas imposé aux anciens clients. Une ancienne clé ne doit pas être échangée ou désactivée sans rapprochement de son solde et de son échéance ; le support traitera les cas particuliers sans nouvelle facturation du droit déjà acquis.</p>
          <p>En cas de non-délivrance imputable au service, le support proposera une correction, une nouvelle délivrance ou, si nécessaire, le remboursement de la prestation non exécutée. Une correction des données déclarées n'est pas assimilée à une panne du service. Les droits impératifs de l'acheteur restent applicables.</p>
          <p>Le service est destiné aux professionnels agissant pour leur activité. Les règles impératives de protection des consommateurs et les exceptions légales applicables à certains professionnels ne sont pas écartées. Aucun renoncement automatique à un droit de rétractation n'est présumé.</p>
          <p>Le rapport peut être communiqué aux destinataires professionnels choisis par le client. Il ne garantit pas son acceptation par un tiers. La vérification du document ne certifie pas les données déclarées. Contact : <a className="underline" href="mailto:contact@certif-scope.com">contact@certif-scope.com</a>.</p>
          <p className="font-semibold">Projet non contractuel : achat fermé. Fiscalité, durée et conditions des nouveaux packs, délai de délivrance et clauses définitives à valider avant activation.</p>
        </div>
        <a href="/fr/product/methodology/" className="mt-3 inline-block underline text-[#0B3A63]">Méthode et périmètre</a>
      </section>
      <h2 className="mb-6 text-xl font-bold text-[#0B3A63]">Conditions historiques — ancienne attestation CO₂e</h2>
      <p className="mb-6 text-sm text-gray-700">Le texte ci-dessous décrit l’ancien service. Il ne constitue pas les conditions contractuelles du nouveau bilan et n’altère pas les droits acquis des anciens clients.</p>
      {/* CONTENU */}
      <div className="max-w-4xl mx-auto space-y-14">
        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">1. Objet</h2>
          <p className="text-gray-700 leading-relaxed">
            Les présentes Conditions définissent le cadre contractuel applicable
            à l’utilisation du service Certif-Scope, qui fournit des Attestations
            CO₂e indicatives, calculées selon une méthode spend-based à partir des
            dépenses annuelles (€) déclarées par l’utilisateur.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            2. Description du service
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Certif-Scope convertit des dépenses annuelles (€) en une valeur CO₂e
            indicative au moyen d’un modèle de calcul déterministe. Le service
            délivre une Attestation PDF téléchargeable incluant notamment :
          </p>
          <ul className="list-disc ml-6 text-gray-700 space-y-2">
            <li>un résultat CO₂e agrégé (indicatif)</li>
            <li>un format PDF standardisé, adapté aux usages institutionnels</li>
            <li>un identifiant unique d’Attestation</li>
            <li>un lien de vérification et un QR code</li>
            <li>des éléments d’intégrité et d’authenticité intégrés</li>
            <li>le nom et la version du jeu de facteurs utilisés</li>
            <li>une durée de validité annoncée d’un (1) an</li>
          </ul>
          <p className="text-gray-700 leading-relaxed mt-4">
            L’Attestation n’est pas une certification, n’est pas un rapport CSRD/ESRS,
            n’est pas un audit GES et n’est pas un inventaire d’émissions réglementaire.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            3. Prix et paiement
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Le prix est fixe par Attestation. Aucun abonnement ne s’applique.
            Le prix applicable est celui affiché sur la page Tarification au moment
            de l’achat.
          </p>
          <p className="text-gray-700 leading-relaxed mt-3">
            Les paiements sont traités via Stripe. La TVA n’est pas applicable
            conformément au régime de franchise en base (article 293 B du CGI).
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            4. Livraison du service
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Après confirmation du paiement, l’Attestation est générée immédiatement
            et mise à disposition sous forme de PDF téléchargeable.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            5. Réémission et Attestations perdues
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Certif-Scope ne conserve pas les Attestations émises ni les données
            financières sous-jacentes après émission. L’utilisateur est responsable
            de l’archivage de son PDF.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            Pour une erreur de saisie, un incident de téléchargement ou un document perdu, contactez le support avec la référence de commande avant tout nouvel achat. Une réémission peut être accordée après examen et produira un nouvel identifiant. Elle n’est pas automatiquement incluse dans le prix initial ; les conditions et tout paiement éventuel sont précisés avant une nouvelle commande.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            6. Droit de rétractation et droits impératifs
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Les dispositions impératives applicables au contrat prévalent. Lorsqu’un droit de rétractation existe, la fourniture immédiate d’un service ou d’un contenu numérique ne suffit pas à le supprimer : les conditions légales, notamment les accords exprès et confirmations requis, doivent être respectées.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            7. Responsabilités de l’utilisateur
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            L’utilisateur est seul responsable de l’exactitude des données fournies
            et du contexte d’utilisation de l’Attestation.
          </p>
          <p className="text-gray-700 leading-relaxed">
            L’utilisateur s’engage à ne pas utiliser l’Attestation pour des usages
            interdits ou susceptibles d’induire en erreur (ex. claims marketing,
            reporting réglementaire, certification, audit).
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            8. Limitation de responsabilité
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Certif-Scope ne saurait être tenu responsable des usages, interprétations,
            communications ou décisions prises par des tiers sur la base de l’Attestation,
            ni des conséquences d’une utilisation en dehors du périmètre déclaré.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            9. Propriété intellectuelle
          </h2>
          <p className="text-gray-700 leading-relaxed">
            L’ensemble des contenus, structures documentaires et éléments de design
            sont protégés par le droit de la propriété intellectuelle. Toute reproduction,
            modification ou redistribution sans autorisation préalable est interdite.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            10. Données personnelles et ePrivacy
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Certif-Scope applique des principes stricts de privacy-by-design.
            Les détails sont fournis dans la Politique de confidentialité.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            11. Modification des Conditions
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Ces Conditions peuvent être mises à jour à tout moment. La version la
            plus récente publiée sur le site prévaut.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            12. Droit applicable et juridiction
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Les présentes Conditions sont régies par le droit français. Les tribunaux
            français sont exclusivement compétents.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            13. Contact
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Pour toute question contractuelle, contacter :
            <br />
            <strong>contact@certif-scope.com</strong>
          </p>
        </section>
      </div>
    </section>
  );
}
