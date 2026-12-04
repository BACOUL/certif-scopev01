import type { Metadata } from "next";

/* ======================================================
   SEO METADATA — POLITIQUE DE CONFIDENTIALITÉ
====================================================== */

export const metadata: Metadata = {
  title: "Politique de confidentialité — Certif-Scope",
  description:
    "Informations relatives aux données traitées par Certif-Scope, à la simulation du bilan carbone et à la vérification documentaire.",
  alternates: {
    canonical: "https://www.certif-scope.com/fr/privacy/",
  },
  openGraph: {
    title: "Politique de confidentialité — Certif-Scope",
    description:
      "Politique GDPR et ePrivacy décrivant le traitement des données par Certif-Scope, incluant le calcul CO₂e et les principes privacy-by-design.",
    url: "https://www.certif-scope.com/fr/privacy/",
    siteName: "Certif-Scope",
    type: "website",
    locale: "fr_FR",
  },
  robots: { index: true, follow: true },
};

/* ======================================================
   PAGE
====================================================== */

export default function PrivacyPageFR() {
  return (
    <section
      id="privacy"
      data-section="privacy"
      className="max-w-7xl mx-auto px-6 pt-8 pb-16 md:pt-12 md:pb-24"
    >
      {/* JSON-LD — WebPage (LEGAL / PRIVACY) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Politique de confidentialité",
            url: "https://www.certif-scope.com/fr/privacy/",
            description:
              "Politique de confidentialité et ePrivacy décrivant comment Certif-Scope traite les données personnelles conformément au RGPD et aux principes privacy-by-design.",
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
                name: "Politique de confidentialité",
                item: "https://www.certif-scope.com/fr/privacy/",
              },
            ],
          }),
        }}
      />

      {/* EN-TÊTE PAGE */}
      <header className="mb-8 md:mb-14">
        <p className="uppercase text-xs tracking-wider text-[#64748B] mb-3">
          Protection des données & ePrivacy
        </p>

        <h1 className="text-3xl md:text-4xl font-extrabold text-[#0B3A63] mb-6">
          Politique de confidentialité
        </h1>

        <p className="text-lg text-gray-700 leading-relaxed max-w-3xl">
          Cette politique de confidentialité explique comment Certif-Scope traite
          des données personnelles et non personnelles conformément au RGPD et à
          la directive ePrivacy, selon une approche stricte de privacy-by-design
          et de minimisation des données.
        </p>

        <div className="w-20 h-[2px] bg-gray-300 mt-10" />
      </header>

      <section className="mb-12 rounded-2xl border border-slate-200 bg-slate-50 p-6 max-w-4xl" aria-label="Données du nouveau bilan">
        <h2 className="text-xl font-bold text-[#0B3A63]">Nouveau bilan carbone — traitement prévu</h2>
        <p className="mt-3">La simulation de revue calcule les résultats dans le navigateur, sans paiement ni création de compte. Ne renseignez pas de données clients réelles dans cette version de test.</p>
        <p className="mt-3">Le registre documentaire prévu conservera les informations minimales nécessaires à la vérification : statut, raison sociale, SIREN, référence, période, date et empreinte du PDF. Les résultats carbone, consommations et justificatifs ne seront pas affichés publiquement. Le contrôle facultatif d’un fichier PDF s’effectue localement, sans transfert du fichier.</p>
        <div className="mt-4 space-y-3">
          <h3 className="font-bold">Projet d'information RGPD — avant ouverture commerciale</h3>
          <p>Le responsable du traitement est l'exploitant identifié dans les <a className="underline" href="/fr/legal/">mentions légales</a>. Le traitement nécessaire à la commande et à la délivrance sera fondé sur l'exécution du contrat ou les mesures précontractuelles sollicitées. La facturation et l'archivage comptable répondent aux obligations légales. La prévention de la fraude et la vérification documentaire nécessitent une analyse d'intérêt légitime, de proportionnalité et des droits d'opposition.</p>
          <p>Les données nécessaires au rapport (identification, période, consommations et déclarations), le résultat calculé, l'adresse de livraison et les références de commande sont destinés à la prestation. Aucune réutilisation automatique du bilan de l'année précédente. Le PDF final et un instantané de calcul devront être conservés temporairement dans un espace privé pour permettre la délivrance et la reprise en cas d'incident.</p>
          <p>Le registre est accessible uniquement par référence opaque du QR. Une personne disposant du lien pourra consulter les champs documentaires indiqués ci-dessus ; cela inclut potentiellement des données personnelles pour une entreprise individuelle. Aucun annuaire ni indexation de ces références n'est prévu. Cette exposition doit être signalée avant commande.</p>
          <p>Prestataires envisagés : hébergement Vercel, paiement Stripe, messagerie Resend, génération PDF et stockage dédié. Leurs rôles, lieux de traitement, clauses de sous-traitance et garanties de transfert hors EEE doivent être confirmés. Les coordonnées bancaires ne doivent pas transiter par le formulaire Certif-Scope.</p>
          <p>Durées proposées à confirmer : commandes abandonnées 30 jours ; instantanés et PDF privés 90 jours après délivrance (hors incident ou obligation de conservation) ; données comptables 10 ans selon les obligations applicables ; registre documentaire pendant la durée de vérification annoncée au client, à fixer avant commande. Ces durées sont des objectifs de conception, pas une politique déjà appliquée. Les données comptables sont archivées séparément des données du calcul ; la conservation de dix ans ne s'étend pas automatiquement aux consommations, justificatifs et rapports. Les sauvegardes et journaux doivent suivre une politique de purge documentée.</p>
          <p>Pour exercer les droits d'accès, rectification, effacement, limitation, portabilité ou opposition dans les conditions prévues par le RGPD, écrire à <a className="underline" href="mailto:contact@certif-scope.com">contact@certif-scope.com</a>. Réclamation possible auprès de la <a className="underline" href="https://www.cnil.fr/">CNIL</a>. Les données obligatoires et les conséquences de leur absence seront précisées avant collecte.</p>
          <p className="font-semibold">Le registre commercial et la politique de conservation ne sont pas encore activés. La mesure d'audience est désactivée sur cette revue. Ne pas transmettre de données réelles dans cette version.</p>
        </div>
        <a className="mt-3 inline-block underline text-[#0B3A63]" href="/fr/verify/bilan/">Découvrir la vérification</a>
      </section>
      <h2 className="mb-6 text-xl font-bold text-[#0B3A63]">Informations historiques — ancienne attestation CO₂e</h2>
      <p className="mb-6 text-sm text-gray-700">Les dispositions suivantes décrivent le parcours historique. Elles ne décrivent pas le futur registre documentaire et feront l’objet d’une vérification juridique et technique avant publication.</p>
      {/* CONTENU */}
      <div className="max-w-4xl space-y-14">
        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            1. Principes de privacy-by-design
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Certif-Scope est conçu pour fonctionner sans comptes utilisateurs,
            sans tracking comportemental et sans collecte inutile. Les principes
            de protection des données dès la conception et par défaut sont
            appliqués à toutes les étapes.
          </p>
          <ul className="list-disc ml-6 text-gray-700 space-y-2">
            <li>pas de comptes utilisateurs ni de profils persistants</li>
            <li>pas de publicité, de profilage ni de tracking comportemental</li>
            <li>mesure d’audience : configuration à vérifier pour la version commerciale</li>
            <li>pas de cookies nécessitant le consentement</li>
            <li>pas de stockage des données financières détaillées saisies</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            2. Données que vous fournissez volontairement
          </h2>
          <p className="text-gray-700 leading-relaxed mb-3">
            Selon votre interaction avec Certif-Scope, vous pouvez fournir
            volontairement les informations suivantes :
          </p>
          <ul className="list-disc ml-6 text-gray-700 space-y-2">
            <li>adresse email lors d’une demande de support ou d’information</li>
            <li>informations d’identification d’organisation (facultatives)</li>
            <li>dépenses annuelles (€) saisies pour le calcul CO₂e</li>
            <li>contenu des messages envoyés via les formulaires</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            3. Traitement du calcul CO₂e
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Les calculs CO₂e sont effectués localement dans le navigateur de
            l’utilisateur. Les données financières détaillées sont traitées sur
            l’appareil de l’utilisateur et ne sont pas stockées sur les serveurs
            de Certif-Scope.
          </p>
          <p className="text-gray-700 leading-relaxed">
            Les données financières détaillées ne sont pas stockées par
            Certif-Scope. Seules les informations strictement nécessaires à la
            génération de l’attestation PDF, telles que le résultat CO₂e agrégé,
            les métadonnées du document et les informations d’identification
            affichées dans l’attestation, peuvent être traitées pour produire le
            PDF. Aucun détail de répartition des dépenses n’est conservé ni
            journalisé par Certif-Scope.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            4. Cookies, traceurs et ePrivacy
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Certif-Scope n’utilise ni cookies publicitaires, ni cookies de
            tracking publicitaire. La configuration des outils de mesure d’audience doit être vérifiée. Aucun suivi marketing, aucune
            analyse comportementale et aucun cookie publicitaire ne sont utilisés.
            Le site ne repose pas sur des cookies nécessitant un consentement au
            titre de la directive ePrivacy.
          </p>
          <ul className="list-disc ml-6 text-gray-700 space-y-2">
            <li>pas de cookies marketing prévus ; configuration analytics à vérifier</li>
            <li>pas de tracking inter-sites ou comportemental</li>
            <li>exigences de consentement à vérifier avant publication</li>
          </ul>
          <p className="text-gray-700 leading-relaxed mt-4">
            D’éventuels cookies strictement nécessaires, s’ils existent, sont
            limités au fonctionnement technique essentiel du site et ne stockent
            pas de données personnelles.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            5. Stockage et durées de conservation
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Certif-Scope ne stocke pas de manière permanente les données d’entrée
            utilisées pour le calcul CO₂e. Les valeurs financières sont traitées
            transitoirement en mémoire et supprimées immédiatement après la
            génération de l’attestation.
          </p>
          <p className="text-gray-700 leading-relaxed">
            Les emails et échanges de support peuvent être conservés jusqu’à
            douze (12) mois à des fins opérationnelles et de support et peuvent
            être supprimés sur demande.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            6. Partage des données et sous-traitants
          </h2>
          <p className="text-gray-700 leading-relaxed mb-3">
            Certif-Scope ne vend pas, ne loue pas et ne monétise pas de données
            personnelles. Certains traitements limités peuvent impliquer des
            sous-traitants techniques strictement nécessaires au fonctionnement
            du service :
          </p>
          <ul className="list-disc ml-6 text-gray-700 space-y-2">
            <li>un prestataire d’hébergement et de déploiement</li>
            <li>Stripe pour le traitement des paiements</li>
            <li>Resend pour la délivrance d’emails transactionnels ou de support</li>
            <li>
              Cloudflare KV pour l’état technique des clés d’accès et crédits de
              packs
            </li>
            <li>PDFShift pour la conversion technique nécessaire à la génération PDF</li>
          </ul>
          <p className="text-gray-700 leading-relaxed mt-4">
            Les données de paiement sont traitées par Stripe et ne sont pas
            stockées par Certif-Scope. Lorsque PDFShift est utilisé, seules les
            données nécessaires à la production technique de l’attestation PDF
            sont transmises ; les dépenses financières détaillées ne sont pas
            stockées par Certif-Scope. Les sous-traitants opèrent sous des
            garanties contractuelles alignées avec les exigences du RGPD.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            7. Vos droits RGPD
          </h2>
          <ul className="list-disc ml-6 text-gray-700 space-y-2">
            <li>droit d’accès</li>
            <li>droit de rectification</li>
            <li>droit à l’effacement</li>
            <li>droit à la limitation du traitement</li>
            <li>droit à la portabilité</li>
            <li>droit d’opposition</li>
          </ul>
          <p className="text-gray-700 leading-relaxed mt-4">
            Pour exercer vos droits, contactez :
            <br />
            <strong>contact@certif-scope.com</strong>
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            8. Mesures de sécurité
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Certif-Scope applique le chiffrement HTTPS et des mesures techniques
            et organisationnelles standard pour protéger les données contre tout
            accès non autorisé, altération ou divulgation.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#0B3A63] mb-4">
            9. Mises à jour de la politique
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Cette politique peut être mise à jour afin de refléter des évolutions
            juridiques, techniques ou opérationnelles. La version la plus récente
            est toujours disponible sur cette page.
          </p>
        </section>
      </div>
    </section>
  );
}
