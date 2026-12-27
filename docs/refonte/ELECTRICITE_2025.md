# Électricité achetée en France continentale · exercices 2023 à 2025

**Revue du 27 décembre 2026 · simulation uniquement.** Les trois coefficients restent exclus de la vente. Un site hors de France continentale ne peut pas utiliser cette série. Un exercice sans référence exacte ne reçoit jamais par prolongation la valeur RTE 2025.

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

## Contrôle du rapport et du CSV

12 MWh = 12 000 kWh. Pour 2025, 12 000 × 20,0 = 240 000 gCO₂e, soit 240 kgCO₂e et **0,240 tCO₂e**. Le calcul additionne les relevés avant l’arrondi. Le CSV gratuit conserve les mesures numériques avec au plus 15 chiffres significatifs. Le PDF affiche trois décimales pour la synthèse, quatre pour le détail des émissions et six pour le coefficient. Un total incomplet reste indisponible.

À consommation constante, le passage de 0,420 à 0,240 tCO₂e représente un écart arithmétique de 0,180 tCO₂e. Il ne prouve aucune économie d’énergie. La déclaration de comparabilité de l’utilisateur reste conservée. Le contrôle commun à l’écran, au CSV et au PDF maintient une réserve pour le scope 2 lors du changement de fenêtre ADEME en 2024, du passage à RTE en 2025 ou de l’emploi d’une référence historique de substitution. Une période incomplète empêche la comparaison annuelle de chaque indicateur. Les valeurs absentes, nulles et publiées pour la première fois restent distinctes.

Pour une comparaison exploitable, réunir les deux périodes entières, les mêmes sites et des références compatibles. Si nécessaire, recalculer les deux années selon la même méthode et conserver les résultats d’origine.

## Reproduire les essais locaux

Avec les dépendances du dépôt, Node 22 et les [outils de vérification des documents](CONTROLE_REVISION.md), lancer les commandes suivantes à la racine du projet.

```sh
node --test scripts/test-electricity.cjs
python3 scripts/b03-factor-selection-study.py
node scripts/b03-b3-coverage-study.cjs
node scripts/verify-supplier-engine.mjs
node scripts/test-candidate-dossiers.cjs
```

Le dernier contrôle rapproche les deux CSV au format du diagnostic des deux rapports fictifs, vérifie le repère de comparaison en page 4 du cas 2025 et décode les QR locaux. Les dossiers 2023 et 2025 sont indépendants. Seul le second contient son propre historique fictif 2024. Aucun paiement, envoi ni changement d’un rapport antérieur.
