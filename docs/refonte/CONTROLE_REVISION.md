# Vérifier la révision de la V2 avant une recette

Le contrôle local produit deux couples CSV et PDF de démonstration. La comparaison vérifie ensuite si la révision Git visée correspond à la compilation testée et à celle déclarée pour un aperçu isolé. Aucune commande ne déploie le site.

## Compiler et tester

Utiliser une copie Git propre du commit à tester, avec Node 22, les dépendances du fichier de verrouillage, Poppler et un lecteur de QR. Le script utilise zbarimg ou, à défaut, Python 3 avec Pillow et zxing-cpp. Le navigateur provient du projet ou de CHROMIUM_EXECUTABLE_PATH. Travailler localement sans fichier .env ni identifiants de prestataires.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node scripts/candidate-proof.cjs build
```

Le contrôle associe l’identifiant Git complet, l’identifiant de compilation Next.js, la liste des tests réussis et les empreintes des fichiers dans `.next/candidate-proof/proof.json`. Le dossier est local et ignoré par Git. Une nouvelle compilation impose de refaire la preuve. Si un test échoue, corriger la cause et relancer sur la révision corrigée.

Les scénarios français de 2023 et 2025 utilisent des données fictives et des facteurs en cours de revue. Les chiffres attendus servent aux tests de non-régression. Les tests comparent le CSV du diagnostic au recalcul serveur, extraient les valeurs du PDF et lisent le QR imprimé sur la première page. Les références pointent vers une boucle locale. Ces essais ne créent ni commande commerciale, ni paiement, ni envoi de courriel.

## Comparer à l’aperçu existant

Relever séparément le SHA Git complet prévu pour la recette. Dans les métadonnées authentifiées du déploiement d’aperçu Vercel, conserver uniquement les champs suivants dans un JSON temporaire hors du dépôt.

- `name`, `id`, `target` et `readyState` du déploiement. Garder la valeur JSON null lorsqu’elle est fournie pour un aperçu.
- Les identifiants disponibles sous leurs clés d’origine `meta.githubCommitSha`, `meta.gitCommitSha` et `gitSource.sha`. Ne jamais compléter une valeur manquante par le SHA attendu.

```sh
node scripts/candidate-proof.cjs compare "$REVISION_PREVUE" < "$METADONNEES_APERCU"
```

Un code de sortie non nul bloque la validation. En cas de PREVIEW_REVISION_MISMATCH, garder les révisions distinctes dans le suivi et attendre un aperçu autorisé du bon commit. Un succès indique une correspondance des révisions déclarées. Les réglages de l’hébergement, le parcours de paiement test, la remise du dossier et les autres critères de publication restent à contrôler séparément.
