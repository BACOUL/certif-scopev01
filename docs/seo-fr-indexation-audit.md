# Audit indexation SEO France

## Reprise du 3 décembre 2026 : acquisition et conversion du nouveau bilan

Cette section actualise les constats historiques ci-dessous. Elle ne modifie ni le site ni son indexation.

- **Preuves.** Le public présente encore l’attestation estimée par les dépenses ([accueil FR](https://www.certif-scope.com/fr/), [tarifs](https://www.certif-scope.com/fr/pricing/)). L’[aperçu Vercel](https://vercel.com/jeason1/certif-scope-revue-2026/6a16kCG9UMEr5t33QnfazZQSN2kk), au SHA `8f7ceb09`, sert les pages commerciales avec le nouveau diagnostic et le prix cible ; commande fermée. Les 10 URL d’aperçu inspectées répondent en HTTP 200 et portent `X-Robots-Tag: noindex` ; c’est intentionnel. Le sitemap de la candidate contient 87 URL (35 FR, 13 EN, 39 DE), ce qui n’indique ni leur volume de recherche ni leur indexation. Les accueils annoncent 25 alternates, alors que le formulaire, le CSV et le PDF B3 ne sont actuellement qu’en français et limités à la France continentale. La page de prix et le spécimen existent ; ils ne sont pas à reconstruire.
- **Contrôle HTTP production.** Les 87 URL du sitemap public répondent 200 sans redirection ; chacune a son URL canonique propre, un seul H1, une méta-description, pas de titre dupliqué dans cet échantillon et aucun signal `noindex` détecté. Cela ne prouve pas l’indexation effective. La base technique est saine sur cet échantillon : protéger ces acquis et concentrer l’effort sur les requêtes et la conversion.
- **P0, lancement.** Ne pas promouvoir le build d’aperçu tel quel : le `noindex` global est posé dans `next.config.js` **et** `src/proxy.ts`. À la mise en production autorisée uniquement, vérifier que les pages publiques ciblées n’ont plus ce blocage et que les flux privés restent exclus ; conserver les URL FR utiles, canonicals et redirections permanentes quand nécessaires. Valider chaque URL du sitemap (200, canonical cohérente, indexable), retrait des pages non prêtes de la promotion commerciale, et alternates réciproques entre versions réellement équivalentes. Utiliser l’inspection d’URL Search Console avant/après, pas le nombre de résultats d’une recherche `site:`. Références Google : [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [versions localisées](https://developers.google.com/search/docs/specialty/international/localized-versions).
- **P0, confiance et achat.** Achever d’abord une commande de test à 89 € depuis le diagnostic, sans ressaisie, jusqu’au PDF et au QR. Afficher côte à côte sur l’accueil et au résultat : diagnostic et CSV gratuits, rapport personnalisé quatre pages avec méthode, sources, périmètre et QR à 89 €. Montrer une page agrandie du PDF fictif et un exemple de QR sans exposer de données. Le QR vérifie le document émis, pas les déclarations de l’entreprise. Ne pas promettre acceptation, certification, VSME complet, BEGES ou scope 3 ; expliciter les cas hors périmètre. Harmoniser libellés, prix affiché et conditions validées avant ouverture.
- **P1, SEO France.** Améliorer en premier les pages existantes [fournisseur](https://www.certif-scope.com/fr/bilan-carbone-fournisseur/), [appel d’offres](https://www.certif-scope.com/fr/bilan-carbone-appel-offres/) et [PME à qui l’on demande un bilan](https://www.certif-scope.com/fr/bilan-carbone-pme/). Une requête et un objectif par page : « que fournir à mon client », « le cahier des charges accepte-t-il le document », « calculer énergie et scopes 1–2 ». Ajouter exemple réaliste non nominatif, réponse claire en tête et lien direct vers le diagnostic. Regrouper les guides redondants seulement après examen des clics et des liens ; conserver l’historique de vérification. Pas de nouvelle série de pages pays ni de publicité payante avant un tunnel validé.
- **P1, mesurer avant d’étendre.** Suivre par page les impressions/clics Search Console et, sans données personnelles ni chiffres carbone dans les événements, les entrées dans le diagnostic, les résultats obtenus, spécimens téléchargés, commandes commencées, paiements et PDF livrés. Le layout possède Vercel Analytics hors aperçu, mais aucun de ces événements de tunnel n’a été trouvé dans le code examiné. Aucun accès aux métriques actuelles ni données de performance terrain dans cette passe : volumes, taux et Core Web Vitals à mesurer, pas à supposer.
- **Angle distinctif à valider.** [CarbonScope](https://4forests.fr/outils/carbonescope/) annonce déjà un diagnostic gratuit sans compte avec rapport : ne pas se distinguer uniquement par le calcul et le PDF. Priorité au document fournisseur lisible et vérifiable, destiné à une demande réelle d’un client, dans le périmètre accepté par son destinataire. Préparer un exemple pour comptables, consultants ou réseaux PME, sans démarchage ni dépense. Plus tard : terminer EN/DE en gardant la zone de calcul effective explicite ; ne pas assimiler langue et pays couverts.

### Première amélioration mise en œuvre sur la branche de revue

L’accueil français part d’une demande client et montre le véritable spécimen, un lien vers la vérification fictive et la différence entre le diagnostic/CSV gratuits et le rapport à 89 €. Le résultat du diagnostic présente les deux choix côte à côte sur ordinateur et successivement sur mobile, sans activer la commande. Le guide fournisseur donne un exemple explicitement fictif et mène directement au diagnostic. URLs, canonicals, historique clients, prix, intégrations, protections et règles d’indexation préservés. La recette D02 de la branche couvre smartphone et ordinateur, exemple PDF/QR, arrivées au questionnaire, résultats complets/partiels, téléchargement CSV, absence d’appel API et commande toujours fermée.

## Résumé de l’objectif

Cette passe nettoie l’indexation SEO pour une stratégie France uniquement. L’objectif est que Google identifie les pages françaises sous `/fr/` comme les pages importantes du site Certif-Scope, sans lancer l’international, sans créer de nouvelles pages SEO, et sans toucher au paiement, aux API, à Stripe, à la génération PDF ou à la logique produit.

## URLs FR conservées dans le sitemap

Le fichier `public/sitemap.xml` contient désormais uniquement les URLs françaises stratégiques suivantes, toutes vérifiées comme routes réelles sous `src/app/fr` :

- `https://www.certif-scope.com/fr/`
- `https://www.certif-scope.com/fr/bilan-carbone-pme/`
- `https://www.certif-scope.com/fr/bilan-carbone-appel-offres/`
- `https://www.certif-scope.com/fr/scope-1-2-3-explication/`
- `https://www.certif-scope.com/fr/product/`
- `https://www.certif-scope.com/fr/product/methodology/`
- `https://www.certif-scope.com/fr/product/compliance/`
- `https://www.certif-scope.com/fr/pricing/`
- `https://www.certif-scope.com/fr/generate/`
- `https://www.certif-scope.com/fr/verify/`
- `https://www.certif-scope.com/fr/why-companies-ask/`
- `https://www.certif-scope.com/fr/why-companies-ask/attestation-carbone-pme/`
- `https://www.certif-scope.com/fr/why-companies-ask/attestation-carbone-appel-offres/`
- `https://www.certif-scope.com/fr/why-companies-ask/exigences-co2-banques-assurances/`
- `https://www.certif-scope.com/fr/contact/`
- `https://www.certif-scope.com/fr/legal/`
- `https://www.certif-scope.com/fr/privacy/`
- `https://www.certif-scope.com/fr/terms/`
- `https://www.certif-scope.com/fr/cookies/`
- `https://www.certif-scope.com/fr/data-processing/`

## URLs retirées du sitemap

Les URLs suivantes étaient présentes ou représentées dans l’ancien sitemap et ont été retirées car non françaises, non prioritaires, incohérentes ou hors stratégie France :

- `https://www.certif-scope.com/`
- `https://www.certif-scope.com/pricing/`
- `https://www.certif-scope.com/product/`
- `https://www.certif-scope.com/product/methodology/`
- `https://www.certif-scope.com/product/methodology/compliance/`
- `https://www.certif-scope.com/why-companies-ask/`
- `https://www.certif-scope.com/partners/`
- `https://www.certif-scope.com/contact/`
- `https://www.certif-scope.com/faq/`
- `https://www.certif-scope.com/legal/`
- `https://www.certif-scope.com/privacy/`
- `https://www.certif-scope.com/terms/`
- `https://www.certif-scope.com/cookies/`
- `https://www.certif-scope.com/data-processing/`
- `https://www.certif-scope.com/fr/product/methodology/compliance/`
- `https://www.certif-scope.com/fr/partners/`
- `https://www.certif-scope.com/fr/about/`
- `https://www.certif-scope.com/fr/faq/`

## URLs non-FR exclues

Les routes root/EN restent physiquement présentes mais ne sont plus promues par le sitemap. Les routes DE restent également présentes mais exclues du sitemap dans cette passe. Les groupes exclus sont :

- root/EN : `/`, `/pricing/`, `/product/`, `/product/methodology/`, `/product/methodology/compliance/`, `/why-companies-ask/`, `/partners/`, `/contact/`, `/legal/`, `/privacy/`, `/terms/`, `/cookies/`, `/data-processing/`, etc.
- DE : `/de/`, `/de/pricing/`, `/de/why-companies-ask/`, et composants de navigation DE associés.
- technique/API : `/api/**`, `/success/`, `/cancel/`, `/error/`, `/test/`, routes Stripe et routes de vérification/génération root.

## URLs inexistantes ou incohérentes détectées

- Le sitemap pointait vers `/fr/product/methodology/compliance/`, mais la vraie route française est `/fr/product/compliance/`. Le sitemap a été corrigé.
- `/fr/product/methodology/compliance/` n’existe pas sous `src/app/fr`.
- `/fr/about/` et `/fr/faq/` étaient dans le sitemap mais ne font pas partie des routes françaises présentes dans l’arbre audité.
- Des pages FR existent mais restent volontairement exclues de cette passe car elles ne figurent pas dans la liste stratégique demandée : `/fr/bilan-carbone-entreprise/`, `/fr/bilan-carbone-fournisseur/`, `/fr/attestation-carbone/`, `/fr/partners/`, les sous-pages `/fr/bilan-carbone-pme/*`, `/fr/why-companies-ask/guide/`, `/fr/why-companies-ask/preuve-carbone-entreprise/`, `/fr/why-companies-ask/attestation-carbone-fournisseur/`, `/fr/verify/technical/`.

## Corrections faites dans `robots.txt`

- Ajout d’une autorisation explicite pour `/fr/`.
- Ajout d’autorisations explicites pour `/fr/generate/` et `/fr/verify/`, car ces pages sont conservées dans le sitemap FR.
- Conservation du blocage des routes techniques/sensibles : `/api/`, `/generate/`, `/verify/`, `/success/`, `/cancel/`, `/error/`, `/test/`.
- Conservation du blocage des URLs paramétrées avec `Disallow: /*?*` pour limiter les duplications.
- Conservation de la déclaration du sitemap : `https://www.certif-scope.com/sitemap.xml`.

## Corrections canonical / noindex

- `/fr/product/` : canonical normalisée avec slash final, Open Graph URL alignée, robots `index, follow` explicite.
- `/fr/product/methodology/` : ajout d’un layout metadata dédié avec canonical FR, Open Graph URL FR et robots `index, follow`.
- `/fr/product/compliance/` : ajout d’un layout metadata dédié avec canonical FR, Open Graph URL FR et robots `index, follow`.
- `/fr/generate/` : ajout d’une canonical FR, Open Graph URL FR et robots `index, follow`.
- `/fr/contact/` : ajout d’une canonical FR, Open Graph URL FR et robots `index, follow`.
- `/fr/cookies/` : ajout d’une canonical FR, Open Graph URL FR et robots `index, follow`.
- `/fr/data-processing/` : ajout d’une canonical FR, Open Graph URL FR et robots `index, follow`.
- `/fr/why-companies-ask/exigences-co2-banques-assurances/` : suppression du `noindex`, passage en `index, follow`, canonical propre vers sa propre URL FR, Open Graph URL alignée.

## Corrections header / footer

- Header FR : les routes principales pointent désormais vers les URLs finales françaises avec slash final, en cohérence avec `trailingSlash: true` dans `next.config.js`.
- Header FR : la détection d’état actif normalise les chemins avec ou sans slash pour éviter une régression visuelle.
- Footer FR : audit rapide effectué ; les liens principaux pointaient déjà vers des URLs `/fr/.../` avec slash final. Aucune modification nécessaire.

## Pages FR stratégiques manquantes à créer plus tard

Aucune page manquante dans la liste stratégique demandée. Toutes les URLs conservées dans le sitemap correspondent à une route réelle sous `src/app/fr`.

Pages existantes à réévaluer plus tard avant ajout éventuel au sitemap :

- `/fr/bilan-carbone-entreprise/`
- `/fr/bilan-carbone-fournisseur/`
- `/fr/attestation-carbone/`
- `/fr/bilan-carbone-pme/obligation/`
- `/fr/bilan-carbone-pme/cout/`
- `/fr/bilan-carbone-pme/exemple/`
- `/fr/bilan-carbone-pme/modele-pdf/`
- `/fr/why-companies-ask/guide/`
- `/fr/why-companies-ask/preuve-carbone-entreprise/`
- `/fr/why-companies-ask/attestation-carbone-fournisseur/`

## Prochaines recommandations SEO

- Normaliser dans une passe dédiée les anciennes canonicals FR sans slash final restantes sur certains gros fichiers déjà existants, notamment `/fr/scope-1-2-3-explication/`, `/fr/verify/`, `/fr/why-companies-ask/`, `/fr/legal/`, `/fr/privacy/`, `/fr/terms/` et certaines sous-pages éditoriales.
- Ajouter une stratégie claire `noindex` pour les pages root/EN et DE si l’international doit rester gelé durablement, sans les bloquer dans `robots.txt`.
- Décider si les pages FR existantes mais exclues doivent devenir un vrai cluster SEO France plus tard ; ne pas les ajouter au sitemap avant validation du contenu, des canonicals et du maillage interne.
- Garder le sitemap court et stratégique tant que le marché cible est uniquement la France.
- Relancer le build après correction du blocker TypeScript existant sur `src/app/success/page.ts`, qui est hors périmètre de cette passe.

## Vérification effectuée

- Audit local de l’arbre `src/app` sur la branche `i18n-fr-en`.
- Vérification que les 20 URLs du sitemap sont toutes sous `/fr/`.
- Vérification que les 20 URLs du sitemap correspondent toutes à une vraie route `src/app/fr/**/page.tsx`.
- Tentative de build avec Next.js 16 en mode webpack. La compilation passe, puis TypeScript échoue sur `src/app/success/page.ts`, une route success explicitement hors périmètre de cette passe.
