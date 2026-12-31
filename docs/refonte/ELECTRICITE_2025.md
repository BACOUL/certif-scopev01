# Électricité achetée en France continentale · exercices 2023 à 2025

**Revue du 31 décembre 2026 · simulation uniquement.** Les trois coefficients restent exclus de la vente. Un site hors de France continentale ne peut pas utiliser cette série. Un exercice sans référence exacte ne reçoit jamais par prolongation la valeur RTE 2025.

## Quelle donnée calcule-t-on ?

L'entreprise déclare les kWh achetés et consommés sur ses sites. Le calcul indicatif du scope 2 géographique utilise les émissions directes de production attribuables à l’électricité consommée. Aucun supplément pour les pertes de réseau, aucune déduction pour une garantie d'origine et aucune estimation de la part renouvelable à partir du mix national.

| Exercice | Origine du chiffre et version conservée | Périmètre de la source | kgCO₂e/kWh | Pour 12 MWh, en tCO₂e |
|---|---|---|---:|---:|
| 2023 | ADEME 43273 · ADEME-V23.6 | France continentale, mix de consommation 2019 à 2022 | 0,0394 | 0,4728 |
| 2024 | ADEME 43642 · ADEME-API-2026-11-27 | France continentale, mix de consommation 2021 à 2024 | 0,035 | 0,420 |
| 2025 | RTE-BE2025-CONSOMMATION · RTE-BE2025-REVIEW | Consommation française 2025 avec échanges. Application continentale à confirmer | 0,020 | 0,240 |

Pour 2023 et 2024, le test retrouve les deux postes directs de combustion à la centrale dans [les lignes de l’API ADEME archivées le 27 novembre](evidence/B03_ADEME_PHYSICAL_20261127.json). Les versions indiquées sont celles des calculs conservés. [Le rapprochement de décembre, section 17](B03_FACTEURS_PHYSIQUES_VERIFICATION.md) confirme les valeurs dans l’export v23.12 examiné. Aucun poste équivalent pour 2025 n’y a été identifié. La [méthode ADEME, tableau du lissage sur quatre ans](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/mix_electrique.htm) précise le changement de fenêtre en 2024. La présence d’une fenêtre théorique 2022 à 2025 ne fournit pas un coefficient.

Pour 2025, [RTE, Bilan électrique 2025, Émissions](https://analysesetdonnees.rte-france.com/bilan-electrique-2025/emissions), passage sur les intensités horaires et tableau de synthèse en fin de chapitre, consultés le 27 décembre 2026. La case consommation et émissions directes retranche la part exportée et tient compte des importations. L’indicateur de consommation vaut **20,0 gCO₂e/kWh**. Les deux indicateurs de production, 19,6 en direct et 29,0 sur le cycle de vie, répondent à d’autres questions. Les [mentions du portail RTE](https://analysesetdonnees.rte-france.com/mentions-legales) autorisent la réutilisation des données avec mention de source. Conserver cette attribution et distinguer le chiffre publié des calculs de Certif-Scope. Aucune reprise du visuel ou du logo RTE.

## Vérification du dénominateur

[RTE, Consommation, définitions et tableau des flux 2025](https://analysesetdonnees.rte-france.com/bilan-electrique-2025/consommation) inclut la Corse et les pertes dans le périmètre de consommation brute et en exclut le pompage. Le chapitre Émissions donne 9,1 MtCO₂e pour la consommation. Les calculs de sensibilité ci-dessous utilisent les chiffres publiés arrondis. Aucun n’alimente le moteur.

| Dénominateur examiné | TWh | 9,1 × 1 000 / TWh, en gCO₂e/kWh |
|---|---:|---:|
| Consommation brute publiée | 446,1 | 20,399 |
| Brute avec réintégration hypothétique du pompage de 8,1 TWh | 454,2 | 20,035 |
| Production nette de 547,5 TWh moins solde commercial exportateur de 92,3 TWh | 455,2 | 19,991 |

Si le volume et les émissions sont arrondis au dixième le plus proche, le premier quotient est au minimum de 9 050 / 446,15, soit environ 20,285. Il dépasse donc 20,05, borne haute d’un chiffre arrondi à 20,0. Les deux autres quotients s’arrondissent tous deux à 20,0. **L’accord au dixième ne permet pas de choisir le dénominateur.** Les périmètres et la pondération peuvent différer.

Le [jeu horaire continental de RTE](https://odre.opendatasoft.com/explore/dataset/part-enr-intensite-ges-conso-tr/information/) exclut la Corse. Sa [notice d’avril 2026, v1, pages 2 à 4 et 6](https://odre.opendatasoft.com/api/datasets/1.0/part-enr-intensite-ges-conso-tr/attachments/rte_methodologie_fr_part_enr_intensite_ges_conso_v1_pdf/) détaille les échanges et les filières. Cette notice ne suffit pas à établir que la série annuelle du bilan suit exactement la même convention.

**Pièces manquantes avant approbation.** Justifier pour le chiffre annuel la zone exacte, la pondération des heures, les volumes utilisés, le pompage, les pertes, les gaz couverts et leurs potentiels de réchauffement. Documenter l’adéquation aux kWh facturés et faire relire le rapprochement. En cas d’écart, conserver l’historique et versionner séparément toute autre méthode.

## Ce que les annexes de RTE permettent de vérifier

Comparaison du 31 décembre 2026 entre le [Bilan électrique 2025, figures 5.7 et 5.11, annexe des facteurs directs p. 145](https://assets.rte-france.com/prod/public/2026-03/Bilan-electrique-2025-rapport-complet.pdf#page=145) et la [notice horaire v1, p. 1, 2, 4 et 6](https://odre.opendatasoft.com/api/datasets/1.0/part-enr-intensite-ges-conso-tr/attachments/rte_methodologie_fr_part_enr_intensite_ges_conso_v1_pdf/).

1. En ne prenant que les coefficients directs, 22 libellés de filière sont identiques sur 26 lignes annuelles et 23 lignes horaires. Les 22 coefficients concordent, dont dix non nuls. Le bilan distingue en plus deux filières hydrogène et les véhicules électriques. Les deux intitulés relatifs aux déchets renouvelables diffèrent. On ne suppose aucune équivalence des volumes.
2. La notice horaire exclut la Corse. Elle tient compte des échanges commerciaux et utilise pour les périodes antérieures à mars 2026 les entrées disponibles à cette date. La note 6 sur le pompage concerne la part renouvelable de l’annexe II. Elle ne permet pas de corriger les émissions de l’annexe I. La définition de la consommation brute du bilan, Corse comprise, ne donne pas à elle seule la zone de l’intensité annuelle.
3. En supposant un quotient de totaux de même périmètre et des arrondis au dixième, les 9,1 Mt et les 20,0 g/kWh impliqueraient entre 9 050 / 20,05 et 9 150 / 19,95, soit environ 451,37 à 458,65 TWh. Les deux hypothèses à 454,2 et 455,2 restent possibles. Contre-épreuve sur la production nationale, 10,9 Mt divisées par 547,5 TWh donnent 19,91 g/kWh. Même 10 850 / 547,55 dépasse 19,65. L’arrondi seul ne réconcilie donc pas non plus ce quotient avec les 19,6 publiés.
4. Exemple fictif pour distinguer les moyennes. Deux heures à 10 et 30 g/kWh donnent 20 en moyenne simple. Avec des volumes de 1 et 3 kWh, le quotient des totaux vaut 25 g/kWh. Cet exemple ne détermine pas la convention de RTE.

La valeur annuelle publiée reste inchangée dans la simulation. Pour lever la réserve, retrouver la règle annuelle ou reproduire une série continentale sur les 8 760 heures de 2025 avec ses volumes synchronisés, la version des données, les changements d’heure et le contrôle des lacunes. Comparer les moyennes simple et pondérée et justifier le périmètre retenu auprès du relecteur. Une coïncidence numérique ne suffit pas.

## Filtre préalable à la commande française

Le [filtre](../../src/lib/b3-order-scope.ts) porte sur les entrées structurées et les lignes du calcul. Le [serveur](../../src/lib/b3-order-review.ts) repart des activités déclarées. Une référence concordante permet seulement la suite des contrôles. Aucun facteur n’est approuvé et aucune émission commerciale n’est activée.

| Cas | Décision du filtre | Suite |
|---|---|---|
| 2023 ou 2024, année entière, électricité seule en France continentale, factures déclarées, données complètes | `reference_matched` si chaque compteur correspond à la ligne et à la version attendues | Relecture de la méthode et des pièces nécessaire |
| Référence modifiée sur un seul compteur ou méthode différente | `reference_mismatch` | Revoir la ligne avant tout changement |
| Électricité 2025 | `annual_rte_review` | Conserver le CSV et la réserve de périmètre |
| Électricité sans année prise en charge | `year_unavailable` | Aucun report commercial du facteur 2023 |
| Gaz PCS ou PCI, B7, E10, fioul, propane, butane, bois | `combustion_excluded` même avec électricité et même pour une ligne nulle | Conserver les lignes réelles dans le CSV. Voir [le registre, sections 17 à 20](B03_FACTEURS_PHYSIQUES_VERIFICATION.md) |
| Autres sources ou données à compléter | `needs_review` ou rejet des données invalides | Vérifier les motifs détaillés. Un site hors zone est rejeté avant calcul serveur |

Les avertissements sur les données incomplètes restent affichés même lorsqu’une source a déjà entraîné une exclusion. La lecture libre des demandes reste une aide locale. Elle ne transmet pas de texte au serveur et ne lève aucun refus. Le futur parcours commercial devra vérifier séparément les exigences de l’acheteur. Les exercices de recette restent réservés aux dossiers fictifs. L’état interne de complétude, le CSV, les archives et le spécimen conservent leur format.

## Contrôle du rapport et du CSV

12 MWh = 12 000 kWh. Pour 2025, 12 000 × 20,0 = 240 000 gCO₂e, soit 240 kgCO₂e et **0,240 tCO₂e**. Le calcul additionne les relevés avant l’arrondi. Le CSV gratuit conserve les mesures numériques avec au plus 15 chiffres significatifs. Le PDF affiche trois décimales pour la synthèse, quatre pour le détail des émissions et six pour le coefficient. Un total incomplet reste indisponible.

À consommation constante, le passage de 0,420 à 0,240 tCO₂e représente un écart arithmétique de 0,180 tCO₂e. Il ne prouve aucune économie d’énergie. La déclaration de comparabilité de l’utilisateur reste conservée. Le contrôle commun à l’écran, au CSV et au PDF maintient une réserve pour le scope 2 lors du changement de fenêtre ADEME en 2024, du passage à RTE en 2025 ou de l’emploi d’une référence historique de substitution. Une période incomplète empêche la comparaison annuelle de chaque indicateur. Les valeurs absentes, nulles et publiées pour la première fois restent distinctes.

Pour une comparaison exploitable, réunir les deux périodes entières, les mêmes sites et des références compatibles. Si nécessaire, recalculer les deux années selon la même méthode et conserver les résultats d’origine.

## Reproduire les essais locaux

Avec les dépendances du dépôt, Node 22 et les [outils de vérification des documents](CONTROLE_REVISION.md), lancer les commandes suivantes à la racine du projet.

```sh
node --test --test-concurrency=1 scripts/test-electricity.cjs scripts/test-combustion.cjs
node scripts/test-v2-order-snapshot.cjs
node scripts/test-diagnostic-handoff.cjs
python3 scripts/b03-factor-selection-study.py
node scripts/b03-b3-coverage-study.cjs
node scripts/verify-supplier-engine.mjs
node scripts/test-candidate-dossiers.cjs
```

Le dernier contrôle rapproche les deux CSV au format du diagnostic des deux rapports fictifs, vérifie le repère de comparaison en page 4 du cas 2025 et décode les QR locaux. Les dossiers 2023 et 2025 sont indépendants. Seul le second contient son propre historique fictif 2024. Aucun paiement, envoi ni changement d’un rapport antérieur.
