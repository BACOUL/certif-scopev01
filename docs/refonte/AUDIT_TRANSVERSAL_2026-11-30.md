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
