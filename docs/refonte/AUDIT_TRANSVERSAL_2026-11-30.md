# Audit transversal — 30 novembre 2026

## Périmètre et preuves

Branche de revue isolée, production inchangée. Aucun paiement, aucune donnée client, aucun appel aux services externes pendant la recette HTTP. Le script `scripts/audit-review-site.mjs` inventorie les routes statiques, les sitemaps et les liens internes découverts. Les URL avec paramètres sont couvertes séparément par les tests de simulation et de vérification. Il ne valide pas les destinations externes, les parcours commerciaux non raccordés ni toute interaction JavaScript.

- Premier scan : [run 46397501007](https://github.com/BACOUL/certif-scopev01/actions/runs/46397501007), SHA 78a6a8e15cce6f9def1565e04038950f927a2b7e. 198 URL/ressources, 0 échec HTTP, 0 lien interne cassé, 3 ancres manquantes, 197 absences d'en-tête noindex, 0 défaut de langue HTML.
- Corrections : en-tête noindex explicite dans next.config, redirection des pages de connexion/inscription de démonstration vers la simulation, lien vers la page de comparaison des méthodes. Le verrou de revue reste impératif. Le retrait des protections de revue lors de la mise en production devra être testé séparément.
- Second scan : [run 46397785850](https://github.com/BACOUL/certif-scopev01/actions/runs/46397785850), SHA 57e0058fb80a5c62f831dc6cf168453968b2415b. 197 URL/ressources, 0 échec HTTP, 0 lien interne cassé, 0 ancre manquante, 0 défaut de langue, 20 routes protégées testées GET/POST, 0 échec du garde. 59 URL contenant des marqueurs de l'ancien produit (revue manuelle nécessaire, certaines sont des archives ou redirections légitimes), 165 occurrences de liens vers des routes protégées (à qualifier, pas 165 pages cassées), 25 occurrences de liens externes non testés. Pas de troncature.
- Le scan rend les anomalies HTTP, ancres, langue et protections bloquantes dans la CI à partir du commit 2d461d28eea6144d31db3acdc2664a677c884bae. Le rapport JSON reste disponible dans l'artefact de chaque exécution.

## Conditions d'ouverture commerciale (aucune dispense)

| Priorité | Contrôle bloquant | Preuve attendue |
|---|---|---|
| P0 | Méthode et facteurs | Sources, licence, unités, millésime et critères d'éligibilité approuvés ; recalcul serveur indépendant |
| P0 | Registre QR | Identifiant opaque, 6 champs convenus, empreinte du PDF final, statuts, stockage transactionnel, non-divulgation, non-indexation, rétention et suppression, contrôle d'accès administratif |
| P0 | PDF commercial | QR réel et scanner testé, PDF identique à celui enregistré et délivré, tests erreurs/rendu/limites ; aucune signature asymétrique exigée pour V2, anciennes signatures conservées |
| P0 | Paiement et crédits | Montants calculés serveur, paiements confirmés, événements répétés et concurrents, crédits non consommés deux fois, reprises ; préserver anciens droits |
| P0 | Délivrance | PDF et email, erreurs, remboursement, récupération, accès autorisé et réémission |
| P0 | Confidentialité et sécurité | Vérification privée des anciennes clés, séparation revue/production, traitement minimal, pas de secrets dans les logs, test restauration et audit dépendances |
| P0 | Conditions légales | CGV, RGPD, fiscalité, éditeur, prestataires, durées et responsabilités validées pour le parcours réel ; SIREN/raison sociale peuvent identifier une personne physique selon sa structure, revue nécessaire |
| P0 | Cohérence du site | Classer chaque marqueur historique et lien protégé, actualiser les pages et les 24 langues ou rendre indisponible toute offre non supportée ; préserver anciens QR et référencement ; valider SEO et liens externes |
| P0 | Recette de release | Tests navigateur mobile/desktop, accessibilité, formulaires, navigation, erreurs, paiement Stripe test isolé, PDF/email/QR de bout en bout, sauvegarde et retour arrière |

### Points techniques vérifiés dans le code

- Le nouveau moteur bloque encore volontairement l'émission : `eligibility.ts` (canPurchase:false), `server-calculation.ts` (ISSUANCE_DISABLED). Ne pas lever avant validation des facteurs, méthode et parcours.
- Les anciens endpoints checkout et redeem-key reçoivent le total du navigateur. Les anciens flux restent nécessaires aux droits historiques mais ce mécanisme ne doit pas servir au V2.
- Les consommations de crédits historiques sont faites par lecture puis écriture KV ; atomicité non démontrée. Le nouveau registre et le débit de crédit doivent garantir l'idempotence et la concurrence.
- Le webhook historique utilise un marqueur KV après traitement ; la reprise et la concurrence doivent être testées avant réutilisation pour V2.
- Les exemples QR V2 sont fictifs, le registre n'est pas raccordé. Le spécimen public demeure non valable.
- La politique légale française présente désormais séparément le parcours historique et le projet V2. Ce n'est pas une validation juridique.

**Règle de clôture :** aucune mise en production avant résolution des P0, preuve de recette sur le SHA exact, accord propriétaire et sauvegarde. Aucun statut « 100 % opérationnel » sur le seul résultat HTTP.


## Complément — langues, SEO et paiement V2

- Le moteur physique actuel est limité à la France métropolitaine. Pour éviter la vente d'un rapport calculé par l'ancienne méthode, les 23 autres langues présentent désormais une description localisée du nouveau produit, le prix cible, la limite géographique, le vrai spécimen français et l'accès explicite à la simulation française. Les vérifications historiques restent accessibles. Ce changement est un état transitoire de revue, pas une traduction intégrale du questionnaire ou une ouverture commerciale des autres pays. Ne pas publier ces pages transitoires comme pages commerciales finales.
- [Recette intermédiaire 46429861239](https://github.com/BACOUL/certif-scopev01/actions/runs/46429861239), SHA 60fc11471f6af71118bc0bd05219c181e6510a64 : 24 accueils et 23 chemins de présentation internationaux contrôlés, 197 URL et ressources, 196 pages HTML contrôlées pour métadonnées/SEO, 0 défaut détecté par les règles du scan SEO, 0 route en erreur, 0 lien interne cassé, 0 ancre manquante, 0 langue HTML incorrecte, 0 échec des protections ; 37 URL avec marqueurs historiques à examiner (au lieu de 59), 17 liens protégés (au lieu de 165), 25 occurrences de liens externes non testés. Les règles ne constituent pas une garantie d'indexation, de classement ou de qualité linguistique exhaustive.
- Les 17 liens protégés visibles recensés ont ensuite été corrigés dans les guides DE, les démonstrations FR/DE, l'assistance historique et les pages internationales partagées. L'assistance de revue ne présente plus le formulaire historique inerte. Le scan final doit confirmer l'absence de liens restants.
- Le module `src/lib/review-payment-v2.ts` fixe les montants 89/349/590/2450 EUR en centimes et vérifie une session payée en euros associée à une commande serveur, produit, environnement et identifiant correspondants. La recette `scripts/verify-v2-payment.cjs` utilise le SDK Stripe et des signatures fictives générées hors ligne. Elle ne crée aucune session, aucun paiement réel, aucun crédit ni PDF commercial. Une clé de livraison stable ne garantit pas à elle seule une transaction atomique.
- Le premier workflow incluant ce module a échoué au contrôle d'intégrité du spécimen, car le module indépendant du moteur était situé dans le répertoire carbon couvert par l'empreinte du renderer. Le fichier a été déplacé sans modifier la règle d'intégrité ni les actifs PDF. Nouvelle recette : [46430419983](https://github.com/BACOUL/certif-scopev01/actions/runs/46430419983), SHA b0acc01e5a542851dc560c42d16466a79cb1645d ; consulter le résultat avant déploiement.
- Bloquants inchangés : intégration transactionnelle du stockage et du registre QR, QR dans le PDF final, facteurs/méthode validés, parcours de commande Stripe en mode test isolé, email et reprise, migration et concurrence des crédits, textes juridiques définitifs, traduction complète des pages/formulaires/PDF avec périmètres géographiques supportés, revue manuelle SEO et des liens externes, recette navigateur mobile et desktop. Aucun changement de production.


## D03 — registre, intégrité PDF et lecture du QR (suite)

- Migration PostgreSQL de revue `db/review/v2-registry.sql` : environnement test uniquement, commande unitaire à 89 EUR, référence CS-TEST, verrou de ligne par commande, un seul PDF et une seule entrée de livraison, empreinte SHA-256 calculée sur les octets stockés, statuts et historique, lecture par identifiant opaque via fonction restreinte. Aucun accès public aux tables ou au PDF. Le choix du fournisseur, des rôles et de la rétention en production n'est pas arrêté. Le registre ne contient que des données fictives dans la CI ; il ne valide pas lui-même les signatures Stripe.
- Recette PostgreSQL avec deux connexions concurrentes, rejet des mauvais identifiants/montants/instantanés, refus de collision, retour du document original lors d'une reprise, restrictions du rôle de lecture et transitions de statut. Première recette échouée sur une erreur de syntaxe SQL introduite par le remplacement de la regex ; corrigée au SHA e48f1cefdb25b220b6f691ec3e14c3a923602957. [Recette corrigée](https://github.com/BACOUL/certif-scopev01/actions/runs/46432644645) à vérifier.
- [Recette navigateur 46432318820](https://github.com/BACOUL/certif-scopev01/actions/runs/46432318820) réussie aux largeurs 390 et 1280 px : PDF original, PDF modifié, fichier incorrect, trois statuts fictifs, référence inconnue, pas de requête de transfert ni erreur JS. Scan transversal : 197 URL, 196 pages SEO, 0 défaut détecté de lien, de langue HTML, de protection ou de métadonnée selon les règles actuelles, 0 lien vers API bloquée. Les 37 pages historiques et 25 occurrences de liens externes restent à examiner.
- `scripts/test-v2-qr-render.cjs` génère un PDF fictif de quatre pages à partir du gabarit V2, insère un QR vers une URL locale de revue, rasterise la première page et décode le QR par ZBar. Il ne modifie pas le spécimen public ni ne délivre un rapport. Recette ajoutée à la CI, résultat à vérifier.

**Restent bloquants :** raccordement effectif de la page QR au registre, génération commerciale sans signature asymétrique et avec QR réel (prototype Ed25519 de revue encore présent), facteurs approuvés, création de session Stripe en test, transaction complète commande/rapport/droits de packs, file d'envoi avec reprises et récupération du PDF autorisée, vérification juridique, traductions complètes et déploiement final. Aucun changement de production.


## D04 — raccordement du paiement existant (revue)

- Catalogue Stripe sandbox lu directement : les quatre prix actifs historiques d'un même produit sont bien 8900/34900/59000/245000 centimes EUR, paiement unique. Le produit porte encore l'intitulé « Certif-Scope – CO₂e Attestation » et une description spend-based. Ne pas modifier le produit historique avant validation de la bascule commerciale ; le futur libellé et la fiscalité doivent être confirmés. Aucun produit, prix, client ni paiement Stripe créé ou modifié.
- `src/lib/review-checkout-v2.ts` : création de session sandbox à partir d'une commande serveur persistée, prix et devise contrôlés, redirections limitées à la revue, clé d'idempotence Stripe, contrôle de l'événement confirmé et rapprochement commande/session. Adaptateurs SDK Stripe et PostgreSQL dans `src/lib/review-checkout-adapters.ts`.
- `db/review/v2-checkout.sql` : verrouillage transactionnel de la liaison de session et du passage à l'état payé. Tests de concurrence et d'idempotence prolongés jusqu'au PDF/outbox dans la migration existante. Les anciens endpoints restent inchangés.
- [Recette intermédiaire](https://github.com/BACOUL/certif-scopev01/actions/runs/46434967158) sur be738bc6f7fe80bf3a5353a25be5ebb73122347f : job PostgreSQL terminé avec succès ; dernière recette SDK/adaptateur à consulter sur le commit b301860134e7fa3f3932337360077df60b8ee212.
- Pas de session réelle même en sandbox dans cette recette : le serveur de test reste en lecture seule et aucune base PostgreSQL distante dédiée n'est encore disponible. Stockage durable de l'instantané complet, branchement HTTP test isolé, webhook réel, génération commerciale, envoi Resend et récupération autorisée restent à terminer. Le verrou de production demeure. Aucune hypothèse de validation fiscale, juridique ou des facteurs d'émissions.
