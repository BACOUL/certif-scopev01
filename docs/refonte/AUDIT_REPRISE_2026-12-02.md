# Certif-Scope : audit avant mise en vente (2 décembre 2026)

Périmètre : brouillon GitHub #108, aperçu isolé, sans appel commercial. Le build et les contrôles ne constituent pas une validation juridique.

| Sujet | Vérifié | À terminer |
| --- | --- | --- |
| Diagnostic gratuit | Parcours anonyme en trois étapes sur 390 et 1280 px. Un calcul partiel laisse les totaux inconnus vides, sans leur attribuer un zéro. | Garder le diagnostic sans compte et le CSV gratuitement ; réserver au paiement le PDF et son QR. Tester avec des utilisateurs sur leurs propres factures. |
| CSV | Cas 2025, 12 000 kWh, sources restantes inconnues : 12 MWh et 0,24 tCO₂e indiqués comme sous-totaux connus. Les totaux B3 restent indisponibles. Absence d’une source confirmée et donnée inconnue ne sont pas assimilées. Export UTF-8, 25 colonnes conservées ; les nouvelles lignes « sous_total » sont séparées et sans identité. Téléchargement vérifié dans Chromium mobile et ordinateur. | Confirmer l’ouverture directe dans Excel FR et LibreOffice ainsi que la compatibilité des imports existants avec le nouveau type de ligne. |
| PDF et QR | Spécimen et empreinte inchangés. PDF de quatre pages, QR lu et vérifié dans le registre, livraison unique et packs vérifiés hors ligne avec un paiement simulé. | Relier la commande à Stripe sandbox sur un environnement isolé puis tester notification de paiement, PDF reçu, QR public et utilisation d’un ancien crédit sans toucher à la production. |
| Réglementation | Règlement délégué (UE) 2026/1560, annexe I, §§ 14 et 32–33 : énergie en MWh, scopes 1 et 2 séparés, scope 2 fondé sur la localisation, ventilation si les informations sont disponibles et comparatifs si applicables. | Documenter et valider les facteurs par exercice et zone, le périmètre et les limites. Ne pas annoncer une conformité VSME intégrale ni une certification. |
| Pages du site | 197 pages ou ressources contrôlées automatiquement : aucune erreur de route ni lien interne cassé. 37 pages signalées pour références historiques, dont certaines légitimes. Liens externes non testés. | Séparer offre nouvelle et historique dans CGV, confidentialité, tarifs et versions traduites. Garder les anciennes pages d’aide et de vérification. Vérifier les libellés, cookies, navigation et contenus sur téléphone réel avant publication. |

## Condition de publication

Une seule offre : diagnostic et CSV gratuits, puis bilan PDF à 89 € ou utilisation d’un crédit, sans ressaisie. Aucune mise en production avant une commande intégrée réussie et la validation des facteurs, des mentions et de la transition des crédits. Le site en vente reste inchangé pendant la recette.

Source réglementaire : https://eur-lex.europa.eu/eli/reg_del/2026/1560/oj

## Stripe et PDFShift : essais fournisseurs

- Les réglages Stripe et PDFShift sont présents sur le projet Vercel historique. Le projet de revue n'a pas ces réglages. Aucune valeur secrète lue ou copiée, aucun déploiement.
- Une session Stripe du compte sandbox existant répond et la page hébergée affiche 89,00 € en environnement de test. L'ancien produit et sa description « spend-based » apparaissent encore : préparer le libellé et la description B3 sans remplacer le tarif ni modifier le catalogue en production avant validation. La session a été ouverte séparément de l’aperçu : aucun paiement ni rappel de paiement depuis le site n’est validé par ce test.
- Le mode facultatif `CS_TEST_2025=1 CS_PDFSHIFT_SANDBOX=1 node scripts/test-v2-full-flow.cjs` envoie seulement un spécimen fictif au sandbox PDFShift, sans clé ni donnée réelle. Le badge sandbox masquait le QR et ajoutait une cinquième page de filigrane. Le correctif s'applique uniquement à cet adaptateur : arrêt explicite après la quatrième section et QR déplacé hors du badge. Le vrai PDF de test contient les quatre pages et les valeurs attendues ; le QR a été décodé depuis le PDF et vérifié dans le registre local. Paiement et livraison email restent simulés dans cet essai. Les tests ordinaires n'appellent aucun fournisseur.
- Pour la recette hébergée, utiliser des identifiants Stripe sandbox et un registre isolé, jamais les secrets de production. Vérifier la notification Stripe signée et la livraison sans doublon depuis l’aperçu, puis valider séparément le rendu PDFShift authentifié, sans filigrane, avant toute bascule.

## Premier raccordement navigateur → serveur (recette locale)

Activation de développement uniquement, avec `NEXT_PUBLIC_CS_LOCAL_REVIEW_CHECKOUT=1 npm run dev -- --hostname 127.0.0.1 --port 3100`. Sur /fr/generate/, le bouton de recette envoie le diagnostic déjà saisi à /api/checkout/ avec une identité fictive et sans référence de facture réelle. Le serveur recalcule avec le moteur commun et confirme le prix de 89 € sans paiement, inscription en base ni utilisation de crédit. Le test `CS_TEST_LOCAL_CHECKOUT=1 CHROMIUM_EXECUTABLE_PATH=... node scripts/d02-simulation-browser.cjs` couvre mobile, ordinateur, données partielles et refus des requêtes d'origine absente ou étrangère. Les versions hébergées conservent le verrou de lecture seule.

Ce contrôle ne remplace pas le parcours hébergé Stripe test. Il reste à raccorder le bouton au registre de test, à la création de session avec les clés du bac à sable, à la notification Stripe signée et à la livraison PDF. Ne pas réutiliser les identifiants de production.


### Retour de test sur smartphone, 3 décembre

Le résultat de 0,25 tCO₂e pour 12 500 kWh d’électricité en 2025 doit se lire comme une estimation, pas une erreur. La carte de résultat passe en premier ; le calcul RTE (20 g/kWh) est expliqué juste après, avec les détails de source et la réserve commerciale dans un volet. Le questionnaire indique les lignes de facture et les unités à utiliser ; les détails facultatifs d’un relevé et la liste des postes non renseignés se replient. Un volet différencie les consommations directes et l’énergie achetée des anciennes catégories de dépenses externes, dont la plupart ne font pas partie de ce calcul énergie/scopes 1 et 2. Une quantité inconnue reste distincte d’un poste non concerné ou d’un zéro. Aucun changement de facteur, d’éligibilité, de PDF, de paiement ou de production.

### Retour sur la carte de commande et le CSV, 3 décembre

La commande à 89 € reste fermée sur l’aperçu : retirer le bouton inactif qui pouvait passer pour un lien cassé et conserver le lien vers le PDF fictif. Le test local de commande fictive, distinct de l’aperçu, est inchangé. Dans les lignes B3 du CSV, le formatage décimal supprime les résidus binaires sans toucher au calcul ni aux 25 colonnes existantes. Couvrir un cumul fictif gaz/gazole, les cellules inconnues laissées vides et le téléchargement sur mobile.

### 3 décembre : export source et retour de commande Stripe

- Les totaux B3 étaient déjà normalisés, mais les colonnes chiffrées des lignes récapitulatives et de détail provenaient de l'ancien export. La normalisation s'applique maintenant à ces lignes dans l'export B3 (25 colonnes), sans toucher aux calculs, facteurs, cellules vides ou export historique.
- Le retour Stripe du sandbox B3 pointait vers la page historique, bloquée en préproduction. Il possède désormais sa propre page en français, sans identifiant de session dans l'URL, et le retour après annulation mène au diagnostic. La page n'atteste aucun paiement et ne lance aucune délivrance. Seule la notification signée commande la délivrance. Parcours historique, packs et production inchangés.
- Les variables historiques Stripe, PDFShift et Resend existent dans le projet Vercel d'origine. Le projet isolé n'a aucune variable. Deux tarifs de test actifs à 89 € existent dans le compte Stripe sandbox. Cela ne raccorde pas l'aperçu : configurer un accès Stripe de test, son webhook et un registre de commandes séparé ; ensuite valider le flux depuis le navigateur avec des données fictives. Ne pas copier les secrets du projet historique ni diriger un paiement B3 vers le PDF de l'ancienne offre.

### 3 décembre : vérification réelle du tarif depuis Vercel

Le projet d’aperçu isolé contient la clé sensible et l’identifiant du tarif, tous deux réservés à Preview. Le précontrôle de compilation ne s’exécute que sur ce projet, refuse les clés non-test, lit uniquement le tarif Stripe et contrôle le mode, l’état, la devise et le montant (89 € en paiement unique). Il ne journalise que son statut, ne crée aucune session ni paiement et conserve les verrous HTTP. Cas de refus couverts hors ligne par `node scripts/test-stripe-review-config.cjs`. La recette hébergée requiert toujours une notification Stripe signée et un registre de commandes séparé ; aucune bascule de production.

### 3 décembre : réception HTTP de la confirmation Stripe

Le client Stripe de l’aperçu Vercel a lu un tarif actif de test de 89 € lors du déploiement `11c99019`. Aucun paiement n’a été créé ; la commande de préproduction est toujours fermée.

La nouvelle frontière du webhook transmet les octets originaux et la signature au mécanisme de validation. Sur la recette de bout en bout, un POST HTTP local signé retrouve le dossier PostgreSQL, génère le PDF de quatre pages, produit un QR réellement décodé et déclenche une livraison simulée unique. Les deux jeux de données passent, y compris le cas 2025 avec panne d’envoi, réponse 503 (réessayer), récupération et rejeu sans doublon. Une signature absente ou un corps altéré est refusé ; la taille est limitée aussi pour un envoi par morceaux. Typescript vérifié. Aucun message à un client ni appel Stripe réel dans cette recette.

Le module n’est pas encore monté comme route Vercel. Prochaine étape : registre hébergé séparé, exposition du seul endpoint de test et signature du webhook de Stripe, puis recette hébergée de la commande et du PDF. Aucun des projets Supabase observés n’est actif ; ne pas réutiliser les données de l’ancien site ni engager de frais.

### 3 décembre : registre PostgreSQL hébergé et isolé

Projet Supabase distinct **Certif-Scope Stripe Sandbox**, région Paris (`eu-west-3`), actif dans l’organisation Free existante, sans changement de plan. Les quatre lots de schéma revue sont installés (registre, commande, livraison, packs). Le service d’application des migrations a créé deux entrées à la même seconde : la migration livraison avait bien appliqué son schéma avant le conflit du journal. Un contrôle séparé a vérifié les objets et enregistré ce constat sans rejouer la migration.

La [recette SQL transactionnelle](../../db/review/check-hosted-registry.sql) a réussi sur ce registre : dossier inaccessible avant paiement, association et paiement rejouables, dépôt du document fictif vérifiable, une seule finalisation de livraison. Les rôles `anon` et `authenticated` n’ont pas accès au schéma. Après `ROLLBACK`, aucune commande, aucun rapport, aucune livraison ni pack ne reste dans la base. Aucun raccordement de Stripe à ce registre, aucun accès depuis la production. Étape suivante : connecter Vercel à ce seul registre avec un accès hors données de production, puis configurer le webhook Stripe test et dérouler la commande depuis le navigateur.

### 3 décembre : liaison Vercel–registre de commandes de test

Le projet Vercel d’aperçu possède une configuration isolée pour joindre le registre Supabase gratuit. Le contrôle de compilation appelle une fonction limitée à un booléen de disponibilité : premier appel sans jeton refusé, deuxième appel avec un secret dédié en Preview. Ne renvoie aucune donnée de commande et ne crée aucune écriture. Le registre ne conserve que l’empreinte du jeton. L’accès aux fonctions de commande et le webhook restent à brancher ; pas d’ouverture du paiement dans cet aperçu.

### 3 décembre : résultat partiel et retour aux questions sur mobile

Le diagnostic indique juste sous le total pourquoi il est partiel. Chaque poste sans valeur renvoie à sa question, y compris si elle est dans une section repliée, sans effacer les consommations précédentes. Une activité non concernée reste distincte d’une quantité inconnue. Le calcul, les facteurs, l’export et le verrou de commande ne changent pas. Recette navigateur ajoutée à `scripts/d02-simulation-browser.cjs` pour 390 et 1 280 px.

### 3 décembre : accès aux transactions de commande de test

La passerelle SQL et son adaptateur serveur limitent les opérations au flux de commande et de délivrance d’un document fictif, dans le seul environnement d’aperçu isolé. Le jeton d’accès aux commandes est distinct du jeton de disponibilité. La recette transactionnelle sur le registre dédié vérifie le refus sans jeton, la préparation idempotente, le contrôle du paiement avant lecture, la conservation du PDF et la finalisation sans deuxième livraison. Toutes les écritures de cette recette sont annulées. L’adaptateur est testé sans réseau ; aucune route Vercel ne l’appelle encore. Restent le raccordement des routes de test, la notification Stripe signée et la recette Stripe → PDF dans le navigateur.

### 3 décembre : bouton de commande privée en préproduction

Le bouton mène à un formulaire d’essai privé, borné dans le temps et limité au projet Vercel isolé. La commande utilise un dossier fictif préparé côté serveur, pas le CSV ni les réponses du visiteur. Une relance avec le même code conserve l’identifiant de commande ; la redirection refuse toute session Stripe hors mode test. Le bouton reste désactivé sur l’aperçu en cours : il faut encore monter le webhook, configurer ses secrets et effectuer la recette hébergée jusqu’au PDF. Le bouton historique et le verrou des anciennes API restent inchangés.

### 3 décembre : réception Stripe et retrait du PDF d’essai

La route de test vérifie la signature Stripe sur les octets reçus, refuse les événements réels et conserve le verrou des anciennes API. Le registre de préproduction relie le dossier payé à un PDF fictif produit par le mode sandbox de PDFShift. La remise privée est un téléchargement sur saisie du code d’essai, pas un e-mail. La page de retour ne confirme aucun paiement et le QR de test ne publie ni données carbone ni PDF. Le registre ne reconnaît que les références de test qui portent un SIREN fictif.

La recette SQL est exécutée avec annulation sur la base de test. La recette HTTP locale utilise une signature calculée avec une clé fictive : notification signée attendue acceptée, notification réelle ou altérée refusée, et API historique bloquée. La notification Stripe hébergée reste à enregistrer, après accès temporaire réservé à l’intégration sur le projet protégé. Aucun réglage d’accès de production n’est modifié.

### 4 décembre, session de minuit : recette lecture seule et facteur RTE

Le [second passage GitHub](https://github.com/BACOUL/certif-scopev01/actions/runs/47201992348) ne détecte plus de page en échec, mais renvoie 404 sur les quatre POST privés au lieu de 403 localement. Le contrôle accepte désormais ces deux refus pour les seuls POST du parcours d’essai, impose toujours les statuts GET attendus et garde le 403 strict des API historiques. Aucune route n’a été ouverte ou changée.

Le [dossier B03](B03_FACTEURS_PHYSIQUES_VERIFICATION.md#10-vérification-du-jeu-rte-continental-et-conditions-de-réutilisation--4-décembre-2026) distingue le facteur annuel 2025 et la série horaire continentale. Les 8 760 heures UTC attendues sont toutes présentes ; l’agrégation pondérée, le traitement des pertes, le périmètre et les PRG du coefficient annuel doivent encore être confirmés. Aucun changement de calcul, de prix ou de déploiement.
