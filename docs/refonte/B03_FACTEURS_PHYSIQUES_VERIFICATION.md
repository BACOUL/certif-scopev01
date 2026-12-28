# B03 / préparation C02 — Vérification des facteurs physiques
27 novembre 2026. Lot B, recherche documentaire, sans changement du moteur ni du produit commercial.
Source : [Base Carbone ADEME](https://data.ademe.fr/datasets/base-carboner). [Recette publique](https://github.com/BACOUL/certif-scopev01/actions/runs/46071605778), job 140749603872, workflow commit 20d273385b73653de631003bec9e8a4096bd6bad, résultat success. [Archive de preuve](evidence/B03_ADEME_PHYSICAL_20261127.json), commit 29a91a72f6d54044fe5587e00676827519a443fb, relue : 5 références exactes et 397 résultats de découverte (doublons possibles entre recherches). Toutes les 5 valeurs exactes concordent avec le prototype. Les réponses API ont une empreinte archivée ; l'archive JSON est une re-sérialisation, pas la réponse brute. Recherche sans secret ni service payant externe.

## 1. Références exactes vérifiées
Toutes les lignes ci-dessous concernent la France continentale. Statut API Valide générique, Type_Ligne Poste, facteur de combustion. Ce statut ne garantit pas la pertinence pour une année future.
| Clé historique | ID / poste API | Unité | Valeur | Période de validité déclarée par la source |
|---|---|---|---:|---|
| electricity | 43273 / JF-Ssewkm48XeLYhjMd0C | kgCO2e/kWh | 0.0394 | Année 2023 |
| gas_pcs | 37133 / 3oceUt65q5HMNWwmGxohv | kgCO2e/kWh PCS | 0.181 | 28/02/2025 (gaz 2022) |
| gas_pci | 37132 / 4hxvzq5E9w-8ueSVrvooB | kgCO2e/kWh PCI | 0.201 | 28/02/2025 (gaz 2022) |
| diesel_b7 | 25775 / bxSZYsoSp4G8TYo_p8S27 | kgCO2e/litre | 2.49 | déc-20, modification 2021-06-18 |
| petrol_e10 | 13988 / 75uU5oI94zp14HF0O-Yxe | kgCO2e/litre | 2.19 | déc-20, modification 2021-06-18 |

Les dates de modification ne sont pas assimilables à des millésimes d'activité. La valeur de CO2 biogénique diesel (0.155899) et essence (0.151869) est aussi confirmée dans les lignes correspondantes. Le gaz 2022 a des champs CH4 et N2O à zéro : qualifier la couverture des gaz et les émissions fugitives du périmètre avant approbation ; ne pas conclure que toute combustion de gaz est exempte de CH4/N2O. Ne pas additionner les composantes gaz au total déjà agrégé, ni traiter CO2b comme un crédit.

## 2. Candidats additionnels
| Candidat | ID / poste | Valeur | Réserve |
|---|---|---:|---|
| Electricité 2024 mix moyen consommation — combustion centrale | 43642 / 4a-V7kBU5QVSOA-uwyHZp | 0.035 kgCO2e/kWh | valable pour 2024 ; pas de facteur 2025 identifié par la recherche limitée |
| Fioul domestique source fixe — combustion | 14087 / xupxpYVZPv-OAgYUfe5cz | 2.68 kgCO2e/L | Validité déc-17, vérifier source plus récente et contenu énergétique avant adoption |
| Propane inclus maritime — combustion | 13554 / aRCjX1sQ_wNVhNm-nQcOk | 64.8 kgCO2e/GJ PCI | Validité déc-17, périmètre usage et unité à qualifier ; ne pas appliquer à tous les GPL |
| Granulés bois, 8% humidité | 14172 / vsOCHZ2gp41SDlRKX2ZMe | 17.6 GJ/tonne | Donnée PCI, PAS un facteur d'émission ; anciennes lignes d'émissions archivées ; rechercher postes actuels |
| Réseaux chaleur/froid | recherche tronquée à 100 / 1582 | non retenu | facteur du réseau effectivement utilisé et année ; ne pas choisir une moyenne arbitraire |

Les recherches fioul (100/134), propane (100/138) et chaleur (100/1582) sont tronquées, les recherches électricité et bois ne sont pas une preuve d'exhaustivité de la base. Aucun facteur 2025/2026/2027 n'est approuvé par ce travail. Licence, référence de méthode, couverture des gaz, cohérence des PRG et méthode GHG restent à examiner. La documentation ADEME actuelle évoque V23.8 ; ne pas assimiler le portail API et toute autre version de Base Empreinte.

## 3. Règles opérationnelles à implémenter après B
- [Electricité ADEME](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/electricite.htm) : séparer combustion centrale des émissions amont et pertes ; [mix moyen](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/electricite_reglementaire.htm) annonce une évolution méthodologique en 2027. Conserver version et année, traiter comparatifs avec rupture de méthode et expliquer le proxy ; pas d'usage aveugle du facteur 2024 en 2027.
- [Gaz ADEME](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/gaz.htm) : facteur combustion 2022 distinct du total amont+combustion ; vérifier PCS/PCI et cohérence de l'unité d'énergie. 
- [GHG Protocol Scope 2](https://ghgprotocol.org/scope-2-guidance) : inclure électricité, chaleur, vapeur et froid achetés consommés. [ADEME réseaux](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/reseau_de_chaleur.htm) : distinguer contenu en émissions et ACV, décomposition retirée dans une version en raison d'erreurs ; facteur spécifique au réseau et à sa période. Ne pas utiliser un taux EnR&R comme part renouvelable sans vérifier récupération.
- Registre de facteurs par pays et année, unité et frontière, preuve source, statut approuvé/proxy/non disponible, méthode PRG ; ne pas traiter valeur manquante comme zéro. Pas de sélection par langue ou siège social.
- Le périmètre de la déclaration couvre les sources significatives contrôlées/achetées ; autres combustibles, procédés, émissions fugitives, autoconsommation à couvrir selon l'activité ou déclarer non applicable avec justification ; un facteur officiel ne suffit pas à valider l'inventaire.
- Comparaison N/N-1 : cas numérique de référence 10 000 kWh, facteur 2023 = 0.394 tCO2e ; facteur 2024 = 0.350 tCO2e. Même consommation, variation 0.044 t liée au facteur, pas à une économie d'énergie. Ne pas annoncer une réduction d'activité.
- C02 reste ouvert : validation méthodologique et temporelle, données actualisées, facteurs réseaux et procédés. C03/C04/C05 : moteur et éligibilité à compléter, D : graphiques et rapports cohérents. Aucune modification du prototype ni des anciens documents.


## 4. Sélection temporelle et géographique — complément du 27 novembre 2026
Source RTE : [Bilan électrique 2025, émissions](https://analysesetdonnees.rte-france.com/bilan-electrique-2025/emissions), consulté le 27 novembre. RTE distingue émissions directes et cycle de vie ; pour 2025, production 19,6 gCO2e/kWh, consommation prenant en compte les échanges 20,0 gCO2e/kWh. Candidat pour scope 2 location-based (0,020 kgCO2e/kWh), à qualifier pour France continentale/métropole, périmètre des pertes, couverture des gaz/PRG, cohérence avec ADEME et licence. Ne pas traiter 19,6 comme facteur de consommation ni 29 g/kWh de production cycle de vie comme facteur direct. RTE n'a pas été ajouté au registre exécutable ; aucune substitution ADEME-RTE ni affirmation de comparabilité. Source 2025 retrouvée hors API ADEME, ce qui lève uniquement le manque de candidat.

### Différences géographiques dans l'archive
- Fioul domestique France continentale : ID 14087, ligne xupxpYVZPv-OAgYUfe5cz, 2,68 kgCO2e/L, validité déc-17.
- Europe : ID 14086, 2,62 kgCO2e/L. Outre-mer : ID 26672 et autres, 2,66 kgCO2e/L, validité déc-21. Ne pas substituer une valeur plus récente de zone différente. La sélection exige l'aire du site d'activité, pas uniquement FR/siège.
- Butane France continentale : ID 13546, 2,95 kgCO2e/kg, validité déc-20 ; propane ID 13554, 64,8 kgCO2e/GJ PCI, validité déc-17, libellé incluant maritime. Candidats historiques non approuvés.
- [ADEME PCI et masse volumique](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/pci_et_masse_volumique.htm) fournit des données de conversion ; contrôler produit et convention, notamment biocarburants et température. Ne pas utiliser une densité générique incompatible avec le facteur.
- [ADEME biocombustibles solides](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/solides2.htm) distingue CO2 et autres gaz de combustion ainsi que production/transport. Ne pas imputer zéro pour toute biomasse, ni employer une valeur ACV par MWh thermique comme facteur direct par MWh de combustible. Recherche de facteurs spécifiques encore nécessaire.
- [Arrêté du 30 mars 2026, réseaux de chaleur/froid](https://www.legifrance.gouv.fr/eli/arrete/2026/3/30/ECOR2605189A/jo/texte) contient un tableau destiné à DPE, tertiaire et RE2020. Source de piste réseau/année, pas automatiquement facteur GHG Protocol B3. Qualifier colonne et frontière ; demander le réseau ou une donnée documentée appropriée. Les taux renouvelable et récupération ne sont pas interchangeables.

### Contrat de sélection — étude exécutable hors application
[scripts/b03-factor-selection-study.py](../../scripts/b03-factor-selection-study.py) commit d0065cec6270578d756572daaec7ffc666b990e9 ; [recette réussie](https://github.com/BACOUL/certif-scopev01/actions/runs/46071916246) job 140750629457, workflow 6ff41f3a4793ac5a1083ad1fbc380b798406ab8c. 19 tests OK, sans dépendance ni service externe. Les facteurs sont lus dans l'archive, identification par ligne, contrôle géographie, unité, frontière, statut, scope et millésime ; une date de validité/modification n'est pas une année d'activité. Une année exacte retourne un candidat, jamais une autorisation de vente ; historique à examiner, données absentes => null, aucun fallback automatique, aucun facteur futur. Les comparaisons 2023/2024 sont vérifiées par arithmétique décimale. Ce script de recherche ne remplace ni le registre final ni une validation de scientificité ; pas de code commercial modifié. En C02/C03, définir les règles de proxies documentés et contrôlés pour combustibles stables et exercices sans millésime exact, sans rendre les PME incapables de déclarer inutilement, et valider RTE et les méthodes géographiques. La règle conservative du test n'interdit pas un proxy ultérieurement approuvé.

## 5. Préqualification des facteurs récents — reprise du 1er décembre 2026
Recherche documentaire, sans modifier le moteur tant que l'étape 2 n'est pas clôturée.
- [Documentation officielle ADEME, mix continental](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/mix_electrique.htm) : les facteurs étiquetés 2023 et 2024 sont des moyennes glissantes, pas des intensités mesurées pendant la seule année affichée. 2023 = données 2019–2022 ; 2024 = 2021–2024 ; 2025 = 2022–2025. La référence 2024 est confirmée à 0,035 kgCO2e/kWh combustion par la [documentation ferroviaire ADEME](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/ferroviaire.htm). Remplacer dans le produit la notion ambiguë de « facteur exact de l'année » par « facteur publié pour l'exercice, selon la méthode de la source ». L'évolution 2027 des données et de la méthode annoncée par l'ADEME doit être documentée, pas assimilée à une économie d'énergie.
- [RTE bilan 2025](https://analysesetdonnees.rte-france.com/bilan-electrique-2025/emissions) confirme 0,020 kgCO2e/kWh consommé en 2025, émissions directes tenant compte des échanges. 0,0196 en production et 0,029 en cycle de vie de production sont d'autres périmètres. La comparaison RTE annuel / ADEME lissé n'est pas homogène sans revue ; ne pas choisir mécaniquement la valeur la plus faible. Exemple : 1 500 kWh × 0,020 = 30 kgCO2e selon RTE, contre 59,1 kg avec le proxy de démonstration ADEME 2023. Candidat, pas approbation.
- [Portail open data ADEME](https://data.ademe.fr/datasets/base-carboner) affiche V23.6. La [documentation officielle carburants](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/new_liquides.htm) décrit une mise à jour GLEC 3.1 dans V23.8 ; PCI et densités de référence diesel 42,8 MJ/kg / 0,832 kg/L, essence 42,5 / 0,743, biodiesel 37 / 0,892, bioéthanol 27 / 0,760. Ne pas traiter les anciens facteurs 2020/2021 comme les plus récents. Les valeurs des mélanges, facteurs directs en kgCO2e/L, CO2 biogénique, CH4/N2O, PRG et licence doivent être obtenus dans les données sources récentes ; pas d'inférence d'un facteur complet à partir du PCI seul. Les données V23.6 et V23.8 ne sont pas interchangeables.
- Priorité suivante : obtenir les lignes ADEME récentes du millésime de consommation 2025 et des carburants, ou documenter une source alternative et sa méthode harmonisée. Pas d'approbation commerciale ni de changement des facteurs dans cette reprise.

## 6. Reprise étape 3 — source récente identifiée (1er décembre 2026)
- Le [portail officiel Base Empreinte](https://base-empreinte.ademe.fr/) annonce Base Carbone v23.11 depuis le 18 mai 2026 ; la version applicative 1.2 du 1er septembre 2026 est distincte. L'[export public](https://data.ademe.fr/datasets/base-carboner) est toujours étiqueté v23.6. Il ne faut donc pas supposer que son API reflète les dernières valeurs.
- La [documentation du modèle ADEME Nos Gestes Climat](https://nosgestesclimat.fr/documentation/commun/mix-%C3%A9lectrique/empreinte-carbone) confirme l'existence du mix 2025 et son lissage 2022–2025. Elle porte sur l'empreinte complète et ne donne pas une preuve suffisante du poste combustion seul. Ne pas utiliser 0,0461 kgCO2e/kWh (cycle de vie) comme scope 2 direct.
- Obtenir l'export officiel v23.11 via Base Empreinte (accès au téléchargement possiblement soumis à compte), relever les identifiants, poste combustion, unité, zone, période, PRG et conditions de réutilisation pour électricité 2025, gaz PCS/PCI, diesel B7, essence E10 et fioul. Une source secondaire indique que le téléchargement exige un compte : https://support.workiva.com/hc/fr/articles/36667080237716-Sources-de-facteurs-d-%C3%A9missions-pour-Workiva-Carbon. Export non récupéré à cette date, valeur de combustion 2025 non vérifiée. Aucune invention ou activation de facteur commercial.
- Si l'export n'est pas accessible, demander au propriétaire le fichier officiel ou examiner un référentiel alternatif homogène et documenté ; ne pas substituer silencieusement le chiffre annuel RTE à une série ADEME lissée.

## 7. Référence annuelle RTE 2025 — intégration de revue uniquement
- Source primaire : [RTE, Bilan électrique 2025 — Émissions](https://analysesetdonnees.rte-france.com/bilan-electrique-2025/emissions), consultée le 1er décembre 2026. Section intensité carbone : 20,0 gCO2e/kWh de consommation, échanges compris ; 19,6 en production. RTE distingue émissions directes et cycle de vie. Le périmètre des pertes, la zone continentale exacte, les gaz/PRG et les conditions de réutilisation doivent encore être qualifiés avant toute délivrance commerciale.
- Base Empreinte officielle : https://base-empreinte.ademe.fr/ ; consultation des données et documentation avec compte gratuit ; version v23.11 annoncée le 18 mai 2026. Export public https://data.ademe.fr/datasets/base-carboner toujours v23.6. Aucun accès à l'export récent authentifié obtenu et aucune prétention de valeur ADEME 2025 vérifiée. Le facteur ADEME 2024 à 0,035 kgCO2e/kWh combustion est aussi confirmé par https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/ferroviaire.htm.
- Décision de revue : moteur commun CS-ENERGY-1.9.0-REVIEW, candidat RTE 2025 à 0,020 kgCO2e/kWh pour le seul exercice 2025, affichage et CSV explicites, sélection annual_rte_candidate et blocage RTE_2025_METHOD_REVIEW_REQUIRED. Pas de modification des candidats ADEME 2023/2024 ni de substitution 2026. Ne pas comparer RTE annuel et ADEME lissé comme une série homogène. Ne pas présenter la différence comme réduction de consommation. Le diagnostic reste un prototype non commercial ; l'éligibilité ne permet aucune vente.
- Tests ajoutés : 10 000 kWh en 2025 => 0,200 tCO2e ; 1 500 => 0,030 t ; 2023 => 0,394 et 2024 => 0,350 pour 10 000 kWh ; chaleur achetée sans facteur conserve l'énergie mais bloque le total scope 2 ; CSV distingue la référence RTE. Les résultats des nouvelles recettes ne sont pas encore confirmés.
- Commits moteur 1e4529facd6c540520b4fc6104de5a78c0f66982 et f6e9897f6826261e82942d64b975b4f5e46d198a ; éligibilité eef9ec13457e842f0ef8c593fb2750b5d729093d ; interface fe48581a891659b03e216324510346e2033d4c6d ; CSV 69ae30275da6625baa678d4061c11c95b5697f68 ; tests b1ca46091a7b65fb9fec574c0d5a10eb03f2ebbe. Régénérer le spécimen depuis D01 réussi avant recette globale. Étape 3 ouverte : récupérer export v23.11 et vérifier facteurs gaz, fioul, diesel et essence, conversions, licence et méthode. Aucun déploiement commercial.

## 8. Vérification croisée des combustibles et restauration des actifs
- Recette 873b4c7ffc9a9a9b7655b8cf91cee84c36fba1cb : moteur et CSV réussis dans 46753323518, D01 46753323377 réussi, garde A04 46753323372 réussie. Site et D02 bloqués uniquement sur l'empreinte du spécimen. Actifs exacts du job 143022031141 restaurés (69bc88d2f013f48d879dcb68cc003ae062060d39, b62f392e556d0b550e097152abc101cb7101dd14). Recette globale post-restauration à vérifier.
- Gaz : [documentation ADEME](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/gaz.htm), tableau mix France 2022 fondé sur données 2020, combustion 0,201 kgCO2e/kWh PCI, total cycle de vie 0,240 à exclure des scopes 1/2. [Conversion PCS/PCI](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/passage_du_pcs_au_pci.htm) : 1 kWh PCS = 0,9 kWh PCI ; 0,201 × 0,9 = 0,1809, cohérent avec ligne 0,181. Confirmation documentaire, pas nouvelle validation des PRG et gaz de combustion.
- Carburants routiers : [ADEME Liquides](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/new_liquides.htm) et [Routier](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/routier2.htm) confirment actualisation GLEC 3.1 dans V23.8, y compris B7 ; la documentation distingue essence pompe et E85 et ne prouve pas une ligne E10 actualisée. Ne pas appliquer facteurs amont ou maritimes au scope 1.
- [GLEC Framework v3.1, mars 2025, pp. 87–88](https://smart-freight-centre-media.s3.amazonaws.com/documents/GLEC_FRAMEWORK_v3.1_March_2025_1-3.pdf#page=87), tableaux vérifiés visuellement : mélange européen diesel 93/7, TTW 70,1 gCO2e/MJ, 35,4 MJ/L => 2,48154 kgCO2e/L (2,97 kg/kg × 0,836 kg/L = 2,48292) ; essence/éthanol 90/10, TTW 67,5 gCO2e/MJ, 30,6 MJ/L => 2,0655 kgCO2e/L (2,76 kg/kg × 0,747 = 2,06172). Écarts entre colonnes dus aux arrondis. Ce sont mélanges types Europe, pas facteurs ADEME V23.11 France. Le label B7/E10 est une teneur maximale, pas une preuve de composition réelle. Comparer couverture CH4/N2O, PRG et CO2 biogénique séparé ; ne pas mixer les anciens coefficients biogéniques avec ces nouvelles valeurs. Ne pas les intégrer au moteur commercial avant qualification. Valeurs actuelles maintenues dans le prototype, marquées historiques.
- Fioul : ligne ADEME 14085, combustion source fixe à 0,272 kgCO2e/kWh PCI reste historique ; les mises à jour transport maritime ne s'appliquent pas au fioul domestique. Pas de remplacement par un coefficient DPE/CEE ou ACV.
- Blocage réel : export récent ADEME v23.11 authentifié indisponible. Demander au propriétaire le fichier CSV/XLSX officiel (pas les identifiants du compte). Poursuivre les travaux de parcours et interface indépendants des facteurs en parallèle, sans déclarer étape 3 validée ni lever les blocages de vente. Aucun nouveau facteur ajouté dans cette reprise.

## 9. Rapport complet RTE 2025 et remise en état de la recette B3 — 3 décembre 2026

- [Bilan électrique 2025, rapport complet RTE](https://assets.rte-france.com/analyse-et-donnees/2026-03/BE2025%20-%20Rapport%20Complet.pdf#page=104) : le **20,0 gCO₂e/kWh** du calcul de revue est bien l’intensité **directe de consommation** avec échanges (p. 104 et fig. 5.11 p. 108). La valeur de production (19,6) et celle du cycle de vie de la production (29,0) ne sont pas interchangeables. À 12 000 kWh, le contrôle indépendant donne 0,240 tCO₂e.
- Le rapport cadre son périmètre général comme **France métropolitaine, Corse incluse** (p. 12) et distingue consommation brute (avec pertes) et consommation finale (hors pertes). Ces définitions ne prouvent pas quel dénominateur ni le traitement exact de la Corse pour l’indicateur de la p. 104. Ne pas présenter le coefficient comme une mesure dédiée à la France continentale. L’annexe p. 145 donne des facteurs agrégés par filière, pas un détail par gaz ni la version des PRG à utiliser pour une comparaison avec l’ADEME. PDF contrôlé : SHA-256 `dcd91c93275cebd23543a87c044b598ace2c4243a714d69de002c20bf15e4f74`.
- Avant approbation : confirmer le périmètre et le dénominateur de ce coefficient, la couverture des gaz et la réutilisation, puis rapprocher l’export ADEME v23.11 marqué combustion. Maintenir en attendant le statut RTE de revue seulement ; aucun report sur 2026 ou 2027, aucun changement de facteur ou de blocage commercial.
- La suite B03 s’arrêtait à sa première attente obsolète (2025 supposé utiliser l’exemple ADEME 2023). Les cas corrigés distinguent désormais le candidat RTE, le proxy historique et les motifs de blocage. **85 assertions B03**, **19 assertions de sélection documentaire** et **moteur/CSV du diagnostic public** passent localement. Pas de modification du calculateur, du questionnaire ni des rapports déjà produits.

## 10. Vérification du jeu RTE continental et conditions de réutilisation — 4 décembre 2026

**Deux objets distincts.** Le [Bilan électrique 2025 de RTE](https://analysesetdonnees.rte-france.com/bilan-electrique-2025/emissions) est la source du coefficient annuel de revue de 20,0 gCO₂e/kWh. Le [jeu horaire RTE hébergé par ODRÉ](https://odre.opendatasoft.com/explore/dataset/part-enr-intensite-ges-conso-tr/) décrit explicitement la **France métropolitaine continentale, hors Corse**. Sa [méthode RTE d’avril 2026](https://odre.opendatasoft.com/api/datasets/1.0/part-enr-intensite-ges-conso-tr/attachments/rte_methodologie_fr_part_enr_intensite_ges_conso_v1_pdf/) documente le traçage des échanges, les facteurs d’émissions directes par filière et un dénominateur horaire calculé par production domestique + importations − exportations. Elle indique une harmonisation des facteurs par filière entre publications mais ne démontre pas à elle seule une identité de périmètre, de dénominateur ou de pondération avec le 20,0 annuel.

**Contrôle reproductible.** `python3 scripts/b03-check-rte-hourly.py --fetch` lit uniquement les deux colonnes publiques horodatage UTC et intensité. L’export 2025 contient **8 760 heures distinctes, toutes renseignées**, du 31/12/2024 23:00 UTC inclus au 31/12/2025 23:00 UTC exclu (année civile de Paris). Le test local vérifie aussi qu’une heure manquante, dupliquée ou dépourvue de fuseau est rejetée. Ne pas faire la moyenne arithmétique des intensités horaires : rechercher les kWh horaires avec la même frontière et pondérer par ces volumes, puis comparer au chiffre publié et documenter les arrondis. Ce contrôle n’approuve ni ne recalcule le facteur.

**Réutilisation.** Les [mentions du portail RTE](https://analysesetdonnees.rte-france.com/mentions-legales) autorisent la réutilisation de ses données publiques avec attribution. Citer l’indicateur, le millésime et l’URL, distinguer la valeur de RTE de la multiplication Certif-Scope, sans reproduire logos, graphiques et textes. Le jeu horaire ODRÉ porte séparément la Licence Ouverte 2.0. Ce constat documentaire clarifie l’attribution ; ne pas en déduire une garantie méthodologique de RTE.

**Décision conservatoire.** Le [B3 §33](https://eur-lex.europa.eu/eli/reg_del/2026/1560/oj) demande les émissions de production de l’énergie achetée en scope 2 géographique. Pour un consommateur final, les [pertes de transport et distribution](https://ghgprotocol.org/sites/default/files/GHG%20Protocol%20Scope%202%20Guidance.pdf#page=21) se traitent à part en scope 3, pas en ajout automatique en scope 2. Confirmer le traitement des pertes, le périmètre de l’indicateur annuel et les gaz/PRG avant d’autoriser le facteur dans le rapport payant. Ne pas substituer le mix renouvelable national à la part d’électricité déclarée par l’entreprise. Aucun changement de calcul, de CSV, de PDF ni de préproduction.


## 11. Référentiels alternatifs et décision de revue — 7 décembre 2026

- [ADEME — accès aux données](https://affichage-environnemental.ademe.fr/node/45) confirme que la consultation et l'export Base Empreinte nécessitent une inscription. [Portail officiel](https://base-empreinte.ademe.fr/) annonce v23.11 le 18/05/2026 ; [export ouvert](https://data.ademe.fr/datasets/base-carboner) reste v23.6. Aucun export récent obtenu.
- [Portail RSE — émissions brutes](https://portail-rse.beta.gouv.fr/vsme/%C3%A9missions-brutes-de-gaz-%C3%A0-effet-de-serre-ges/) répertorie ADEME, GIEC et JRC parmi ses références. Ce guide n'est pas une approbation automatique de chaque facteur, ni une obligation d'utiliser exclusivement ADEME.
- [JRC NEEFE, DOI 10.2905/JRC.4800KC0](https://doi.org/10.2905/JRC.4800KC0) : accès anonyme et licence CC BY 4.0 déclarés ; facteurs CO2 seul, GES directs (CO2, CH4, N2O) et cycle de vie distingués. Le catalogue indique une couverture 1990–2021, malgré sa citation affichée 2026. **Ne pas utiliser ce jeu comme facteur France 2025**. Les lignes France du fichier XLSX n'ont pas été examinées ; aucune valeur intégrée.
- [Citepa Ominea 2026](https://www.citepa.org/donnees-air-climat/methodologie-de-linventaire-ominea/) : rapport et base de facteurs mis à jour le 30/04/2026. Piste de vérification des combustibles par gaz et secteur ; les coefficients EU ETS CO2 seul ne suffisent pas à eux seuls pour un total CO2e scope 1. Les lignes et la licence de la base n'ont pas encore été qualifiées. Ne pas substituer de coefficients nationaux agrégés aux mélanges routiers sans preuve de correspondance.
- [Documentation ADEME mix moyen](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/electricite_reglementaire.htm) annonce une évolution méthodologique en 2027, avec impact possible sur le facteur moyen. Garder millésime et version de méthode dans les comparatifs, séparer variations physiques et méthodologiques. Ne pas extrapoler cette annonce à la valeur numérique.
- Décision : conserver les facteurs existants en revue uniquement. Priorité à l'export officiel v23.11 pour six sources candidates, y compris poste combustion, unité, zone, millésime, PRG, licence et CO2 biogénique ; à défaut, évaluer RTE continental et Ominea par source avec preuves explicites. Aucun passage automatique en commercial.
- Recette technique de référence : commit cf2e10597df8d42815a0d084dabdd1afd111570d, quatre workflows réussis (A04 47805238993, D01 47805238837, D02 47805238740, Preserve 47805238843). Formulaire et PDF FR/EN/DE validés sur scénarios fictifs. Ces succès ne valident pas les facteurs, une transaction Stripe hébergée réelle en mode test, la délivrance commerciale ou les droits des anciens clients en production.


## 12. Accès Ominea — 7 décembre 2026

La page officielle [Ominea 2026](https://www.citepa.org/donnees-air-climat/methodologie-de-linventaire-ominea/) fournit le [classeur des facteurs et paramètres clés](https://www.citepa.org/wp-content/uploads/2026/04/BDD_OMINEA_A_EF-d-v23.1.xlsx). Le téléchargement n'a pas abouti dans l'environnement de travail. Aucune ligne ni coefficient n'a été vérifié dans ce classeur. Les [mentions légales](https://www.citepa.org/mentions-legales/) autorisent la reproduction des éléments appartenant au Citepa sous réserve de citation ; les éventuelles restrictions propres aux sources tierces et au classeur restent à examiner. La méthodologie de l'inventaire utilise les PRG à 100 ans AR5 : ne pas mélanger directement avec des facteurs AR6. Demander l'export Base Empreinte v23.11 ou le classeur officiel Ominea, pas d'identifiants de connexion. En parallèle, étendre uniquement la recette fictive de délivrance aux trois langues. Aucun coefficient commercial approuvé, aucun changement de production.


## 13. Actualisation du référentiel ADEME — 10 décembre 2026

Le [portail officiel Base Empreinte](https://base-empreinte.ademe.fr/) annonce le 4 décembre 2026 la version **Base Carbone v23.12**. Les modifications mises en avant concernent notamment le mix électrique Guyane 2024 et une réorganisation des catégories ; le détail est dans **Données > Télécharger > Suivi des modifications**. La consultation des données et de la documentation nécessite un compte gratuit. Le [jeu ouvert Base Carbone](https://data.ademe.fr/datasets/base-carboner) affiche toujours v23.6 (mise à jour du 3 juillet 2025).

La v23.12 remplace v23.11 comme cible de vérification documentaire des six sources candidates. L'annonce publique ne suffit pas à prouver que leurs valeurs, périmètres, identifiants ou conditions de réutilisation sont inchangés. Obtenir l'export officiel v23.12 et le suivi des modifications (pas d'identifiants ni de clé de compte). Le portail annonce également le retrait des données multicritères LCIA ecoinvent le 17 décembre 2026 ; ne pas assimiler ce retrait à une suppression de tous les facteurs GES monocritères ADEME. Vérifier la provenance et les droits des lignes réellement retenues.

La recette technique du commit 7c2be1c5e37376747fd5eae7a7974c1ad3fedfee a réussi ses quatre workflows : A04 48278952375, D01 48278952090, D02 48278952281, Preserve 48278952298. Le spécimen actualisé contient l'adresse historique sous le logo, le titre indicatif, le déclarant et le QR. Aucun coefficient supplémentaire n'est approuvé par cette recette. La délivrance payante reste verrouillée tant que la revue méthodologique, la recette hébergée et les conditions commerciales ne sont pas validées. 


## 14. Comparaison reproductible du nouvel export — 11 décembre 2026

Le portail ADEME annonce v23.12, mais son export public reste v23.6. Un catalogue tiers, [open-climate.ai](https://open-climate.ai/factors/libraries/), annonce avoir chargé v23.12 le 5 décembre. Les lignes précises et leur provenance n'ont pas été contrôlées dans ce catalogue : aucune substitution ni approbation automatique.

Nouvel outil local, sans compte ni réseau : `python3 scripts/b03-compare-ademe-export.py --file EXPORT.csv --version 23.12`. Utiliser le CSV détaillé des postes de la Base Carbone, pas un export de totaux. Il compare sept lignes archivées (électricité 2023 et 2024, gaz PCS/PCI, diesel B7, essence E10, fioul), signale les valeurs et métadonnées modifiées, les identifiants absents ou ambigus, et extrait les candidats électricité 2025 de combustion à la centrale. Empreinte SHA-256 du fichier et version déclarée, sans prétendre authentifier son origine. Test autonome `--self-test` dans la CI. Aucun facteur ni verrou commercial modifié. Le CSV officiel v23.12, son historique de modifications et la documentation PRG/usage restent nécessaires à la décision.


## 15. Nouvelle recette publique — 11 décembre 2026

[Base Empreinte](https://base-empreinte.ademe.fr/) confirme v23.12 depuis le 4 décembre. [Accès ADEME](https://affichage-environnemental.ademe.fr/node/45) : consultation/documentation/export après inscription gratuite. L'[API publique Base Carbone](https://data.ademe.fr/datasets/base-carboner) affiche v23.6 ; ne pas la présenter comme v23.12.

Nouvelle lecture réussie des données publiques le 11 décembre, job [150188510695](https://github.com/BACOUL/certif-scopev01/actions/runs/48843220583/job/150188510695) : les lignes exactes suivantes sont retrouvées. La valeur de l'archive et celle de l'API coïncident pour les cinq références historiques contrôlées individuellement. Les résultats de découverte 2024 et fioul restent séparés de cette vérification individuelle.

- electricity — ID 43273, 0.0394 kgCO2e/kWh, Combustion à la centrale, France continentale, Valide générique.
- gas_pcs — ID 37133, 0.181 kgCO2e/kWh PCS, Combustion, France continentale, Valide générique.
- gas_pci — ID 37132, 0.201 kgCO2e/kWh PCI, Combustion, France continentale, Valide générique.
- diesel_b7 — ID 25775, 2.49 kgCO2e/litre, Combustion, France continentale, Valide générique.
- petrol_e10 — ID 13988, 2.19 kgCO2e/litre, Combustion, France continentale, Valide générique.
- electricity_2025 — ID 43642, 0.035 kgCO2e/kWh, Combustion à la centrale, France continentale, Valide générique.
- fuel_oil — ID 14085, 0.272 kgCO2e/kWh PCI, Combustion, France continentale, Valide générique.

Aucune ligne 2025 de combustion à la centrale pour le mix moyen continental n'a été retrouvée dans la recherche publique 2025. Les valeurs de gaz et carburants sont historiques ; les statuts de la source ne constituent pas une approbation par Certif-Scope pour chaque millésime et usage.

Contrôle RTE : [job 150188510049](https://github.com/BACOUL/certif-scopev01/actions/runs/48843220583/job/150188510049). Tests synthétiques du rapprochement réussis. L'export réel des volumes éCO2mix contient une anomalie d'horodatage détectée à 2025-03-30 01:30 UTC (doublon ou horodatage inattendu). Le script s'arrête conformément à son contrat. Aucune moyenne pondérée annuelle réelle calculée ; ne pas supprimer ni agréger arbitrairement la ligne. Examiner les enregistrements à la transition horaire et la convention de mesure, puis reprendre la comparaison. L'indicateur éCO2mix demeure un proxy du dénominateur exact du jeu d'intensités.

La v23.6 est un référentiel officiel ouvert et versionné, pas une source invalide du seul fait de son ancienneté. Une éventuelle première offre restreinte aux exercices et sources vérifiés devra justifier l'applicabilité temporelle, la frontière, les gaz/PRG, le CO2 biogénique, les unités, les droits et les comparatifs, puis recevoir une approbation méthodologique explicite. Aucun changement de coefficient, de périmètre commercial ou de verrou de délivrance dans cette recette.


## 16. Tableau de suivi ADEME v23.11 → v23.12 transmis par le propriétaire — 11 décembre 2026

Fichier examiné : `Tableau-de-suivi-v23-11-a-v23-12.xlsx`, SHA-256 `ecf4de44e7d0a60260e8c730c5996aea15a941d0e69bdfff781cf45ab7bad42c`. Synthèse et trois onglets détaillés : FE_Elec (11 lignes renseignées, 3 identifiants), FE_PRG (9 lignes, 9 identifiants), FE_Divers (486 lignes, 214 identifiants).

- Électricité : archivage 15591, renommage 24307 (Guyane 2018–2019), ajout 48838 (Guyane 2024). Aucun des deux identifiants continentaux 43273/43642 dans les modifications.
- PRG : ajout HFE-338pcc13, archivage 43030, modification des incertitudes de certains gaz selon AR6. Valeurs affichées du méthane fossile 29,8 (incertitude 37 %), non fossile 27 (41 %) et N2O 273 (48 %). Ne pas appliquer ces PRG une seconde fois à des facteurs déjà exprimés en kgCO2e.
- Divers : recatégorisation d'achats de biens et services pour la migration annoncée fin janvier 2027.
- Aucun des sept identifiants historiques 43273, 43642, 37133, 37132, 25775, 13988, 14085 n'apparaît dans les trois onglets de modifications. Aucun changement de ces lignes n'est donc signalé **entre v23.11 et v23.12**.

Ce classeur n'est pas l'export complet : il ne prouve pas l'absence de modifications entre v23.6 (archive publique actuellement exploitée) et v23.11, ni l'applicabilité aux années récentes, ni l'exhaustivité des émissions. Conserver le classeur source fourni séparément ; aucune redistribution intégrale ni changement de facteur ou de garde-fou commercial. Obtenir l'export complet v23.12 pour la comparaison par identifiant et poste.


## 17. Export complet Base Carbone v23.12 — reçu et examiné le 11 décembre 2026

Fichier transmis par le propriétaire après inscription sur Base Empreinte : `Base_Carbone_V23.12.csv`, 14 268 378 octets, SHA-256 `21183593f6628df47e360f2951c7876f5e6711ca0049d3dc4f242fc6721675c4`. Encodage Windows-1252, séparateur point-virgule, 23 929 lignes de données (17 847 éléments et 6 082 postes), aucun enregistrement à nombre de champs incohérent selon le lecteur CSV. Provenance déclarée par le propriétaire ; l'empreinte permet de retrouver exactement le fichier examiné, pas d'authentifier indépendamment son téléchargement. Le fichier intégral reste hors GitHub (pas de redistribution massive des données).

### Comparaison des postes directs

| Source | ID | kgCO2e/unité v23.6 | kgCO2e/unité v23.12 | Statut v23.12 | Validité source |
|---|---|---:|---:|---|---|
| Electricité 2023 / kWh | 43273 | 0,0394 | 0,0394 | Valide générique | Année 2023 |
| Electricité 2024 / kWh | 43642 | 0,035 | 0,035 | Valide générique | Année 2024 |
| Gaz naturel 2022 / kWh PCS | 37133 | 0,181 | 0,181 | Valide générique | 28/02/2025 |
| Gaz naturel 2022 / kWh PCI | 37132 | 0,201 | 0,201 | Valide générique | 28/02/2025 |
| Diesel B7 / L | 25775 | 2,49 | 2,49 | **Archivé** | déc-20 |
| Essence E10 / L | 13988 | 2,19 | 2,19 | **Archivé** | déc-20 |
| Fioul domestique / kWh PCI | 14085 | 0,272 | 0,272 | Valide générique | déc-17 |

Les sept postes exacts ont chacun été retrouvés une fois, tous en France continentale. Ne pas confondre les lignes Elément (cycle de vie) avec les lignes Poste (combustion ou combustion à la centrale). Les deux anciens carburants ont été archivés le 18/06/2026, modification antérieure au tableau de suivi v23.11→v23.12 : ils ne doivent plus être présentés comme facteurs courants. Le gaz 2022 affiche CO2f égal au total direct et CH4f/N2O nuls ; la couverture des gaz reste à qualifier pour le périmètre et les exercices proposés.

### Nouveaux candidats carburants

| Source | ID | Poste direct kgCO2e/L | Zone | Référence | Statut |
|---|---|---:|---|---|---|
| Diesel B7 (7% biodiesel) - usage routier | 48823 | 2,50 | Europe | GLEC Framework 3.1 | Valide générique |
| Essence E10 (10% bioéthanol) - usage routier | 48825 | 2,06 | Europe | GLEC Framework 3.1 | Valide générique |

Création/modification : 18/06/2026, contributeur ADEME. Validité et incertitude non renseignées dans ces lignes. Diesel : CO2f 2,48 ; CH4f 0,000993 ; CH4b 0 ; N2O 0,0202 ; CO2b 0. Essence : CO2f 2,03 ; CH4f 0,0171 ; CH4b 0 ; N2O 0,0171 ; CO2b 0. Les colonnes des contributions ne doivent pas être interprétées comme masses de gaz brutes ni repondérées sans confirmation documentaire. Le CO2 biogénique indiqué à zéro malgré les taux de mélange nécessite clarification avant déclaration séparée. Les totaux cycle de vie (3,33 et 2,84) ne sont pas les facteurs directs à retenir. Les coefficients européens ne sont pas des données exclusivement françaises et ne doivent pas être présentés comme telles. Pas de remplacement silencieux des valeurs historiques dans les rapports ou comparatifs.

### Electricité 2025 et décision

Aucun poste de combustion à la centrale correspondant à un mix moyen France continentale 2025 trouvé dans cet export. Les mix moyens 2008–2024 existent ; 2024 est le dernier millésime continental identifié. Le coefficient RTE 2025 reste un candidat distinct, pas un chiffre ADEME 2025.

**Obtention de l'export complet : terminée.** Les données exactes et leur statut sont désormais documentés. Le script de comparaison accepte l'encodage Windows-1252 et détecte les remplaçants 48823/48825. Reste à qualifier l'usage des nouveaux carburants européens (périmètre, GES/PRG, biogénique, millésime et réutilisation), le gaz/fioul pour les exercices visés et la méthode électrique 2025. Envisager une offre restreinte explicitement aux sources et périodes effectivement approuvées. Aucun facteur nouveau activé, aucune autorisation commerciale ni modification de production. 


## 18. Qualification documentaire des nouveaux carburants et verrou explicite — 11 décembre 2026

La [documentation ADEME des combustibles liquides](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/new_liquides.htm) confirme le passage au GLEC v3.1 pour les carburants routiers, avec conversion des valeurs opérationnelles TTW par PCI/densité. L'ADEME indique avoir conservé cette version malgré la disponibilité de v3.2 ; les contributions CH4/N2O des filières essence/diesel s'appuient sur BIOIS 2010.

Contrôle de cohérence indépendant avec le [GLEC v3.1](https://smart-freight-centre-media.s3.amazonaws.com/documents/GLEC_FRAMEWORK_v3.1_March_2025_1-3.pdf), p. 87–88 : conversion des valeurs TTW par densité des mélanges, approximativement 2,482 kgCO2e/L B7 et 2,062 kgCO2e/L E10 (écart B7 d'environ 0,74 % par rapport à 2,50 dans l'export ADEME ; E10 compatible avec l'arrondi). Ne pas substituer le calcul indépendant au poste ADEME. Le tableau des mélanges n'indique pas le CO2 biogénique ; le zéro dans les deux lignes ADEME n'est pas une preuve d'absence d'émissions biogéniques. Demander une clarification méthodologique. Le GLEC mentionne des restrictions d'usage commercial de sa publication en p. 6 : vérifier les droits propres aux données ADEME dérivées, sans assimiler la disponibilité publique du document à une licence commerciale GLEC.

Nouvelle lecture du CSV complet : aucun mix moyen continental de gaz naturel plus récent que 2022 identifié dans les postes combustion kWh PCS/PCI ; 37132 et 37133 portent la date de validité 28/02/2025. Les autres postes génériques européens ne constituent pas une mise à jour française. Ne pas traiter une échéance de validité comme une autorisation d'extrapolation.

Décision conservatoire dans `src/lib/carbon/eligibility.ts` : blocage explicite `ARCHIVED_ROAD_FUEL_FACTOR` pour 25775/13988 et `GAS_FACTOR_VALIDITY_EXPIRED` pour 37132/37133 après leur date de validité. Les valeurs historiques, simulations, snapshots et rapports existants restent inchangés. Tests de non-régression dédiés. Il ne s'agit pas d'une validation commerciale des autres sources. Aucun nouvel accès payant, aucune mise en production.


## 19. Clôture du contrôle quantitatif RTE et qualification documentaire du gaz — 12 décembre 2026

[Recette B03 réussie](https://github.com/BACOUL/certif-scopev01/actions/runs/48958636497), commit `2780af3c31cc02be52f4902e1bcbe6206a45534f`. 8 760 intensités horaires, 17 518 demi-heures mesurées correctement appariées sur 17 520 attendues. Deux heures locales inexistantes au printemps exclues du calcul de sensibilité ; deux demi-heures automnales restent manquantes. Volume observé 443 831 155,5 MWh ; proxy sur mesures disponibles 20,145636 gCO2e/kWh. Scénarios conditionnels sur les deux volumes absents (chacun entre 15 155,5 et 43 856,5 MWh, extrema observés) : 20,143829 à 20,145012 gCO2e/kWh. Cet intervalle n'est ni un intervalle de confiance ni un résultat annuel exhaustif. Il confirme l'ordre de grandeur du bilan publié RTE (20 g/kWh) ; conserver 0,020 comme candidat publié, ne pas introduire les décimales du proxy dans le moteur. Empreintes des exports : intensités `ce59aeb13d82494bcbbfbef2816eef77a55823c7b37bfdaa36e76d6e555b1a88`, volumes `2ff18c2d6030246cc55bee53985d780c89de5b92556c74f8b180e1b556cc77be`. Couverture stricte, convention de dénominateur, territoire, pertes et GES/PRG restent distincts de cette cohérence numérique.

Gaz : la [documentation ADEME Gaz](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/gaz.htm), actualisation 2022 (données de mix 2020), confirme 0,201 kgCO2e/kWh PCI de combustion contre 0,240 sur le cycle de vie ; présence de 0,47 % de biométhane dans le mix étudié. La [conversion ADEME PCS/PCI](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/passage_du_pcs_au_pci.htm) donne 0,9 kWh PCI par kWh PCS, donc 0,1809 arrondi à 0,181. Aucun motif de remplacer 0,201 par 0,240 : ce dernier inclut l'amont. Ne pas traiter la date de validité passée des lignes 37132/37133 comme une autorisation d'usage pour 2025. Les valeurs génériques du GIEC pour le gaz fossile pur ne caractérisent pas à elles seules le mix réseau français actuel et son biométhane. Conserver les protections existantes.

Droits : la [fiche publique ADEME](https://data.ademe.fr/datasets/base-carboner) affiche Licence Ouverte pour **ce jeu de données** ; ne pas en déduire automatiquement la licence de l'export authentifié v23.12, notamment les lignes dérivées GLEC. Les [conditions accessibles via Nos Gestes Climat](https://nosgestesclimat.fr/mentions-legales-base-empreinte) distinguent données hors ecoinvent et ecoinvent, mais leur objet vise ces outils et Impact CO2 ; elles ne suffisent pas à attester les conditions exactes acceptées par le propriétaire lors du téléchargement. L'ADEME annonce la fusion des bases en janvier 2027 sur [Base Empreinte](https://base-empreinte.ademe.fr/). Maintenir une référence versionnée ; ne pas mettre à jour automatiquement les coefficients.

Questions résiduelles à adresser à base-empreinte@ademe.fr (adresse publique de la fiche de données) :
1. Pour le mix réseau France sur exercice 2025, quelle référence directe PCS/PCI faut-il retenir après le 28/02/2025 ? La date représente-t-elle une échéance d'usage ou de revue ? Quelle couverture CO2, CH4, N2O, PRG et biogénique pour la ligne combustion ?
2. Pour les lignes 48823/48825, les zéros de CO2 biogénique signifient-ils absence de quantification ? Quelle référence adopter pour sa déclaration séparée et quels PRG ?
3. Quelles conditions de réutilisation et attribution s'appliquent aux facteurs de l'export v23.12 dans un outil web commercial qui vend des rapports calculés sans redistribuer la base, y compris les facteurs dérivés GLEC ?

Ne pas interpréter ce registre comme une approbation réglementaire, une validation ADEME de Certif-Scope ou une activation des ventes. Les quatre suites applicatives du dernier SHA sont également réussies : 48958640501, 48958640464, 48958640445, 48958640440. Aucun changement de production.

## 20. Contrôle multisource de la simulation française · 28 décembre 2026

**Décision pour 2025 en France continentale.** Les cinq postes de combustion historiques restent exclus de la vente. La simulation ne remplace aucun coefficient et conserve le CSV gratuit. Les précisions documentaires sur les sources, les millésimes et les droits des sections 17 à 19 restent à lever.

Le contrôle de l’export privé v23.12 retrouve une seule ligne de combustion par identifiant, avec les mêmes valeurs, unités, zones et périodes de référence que les enregistrements archivés. Le comparateur lit les contributions des gaz en décimal exact, y compris les virgules et les exposants. Une case vide reste distincte d’un zéro. Les dates de modification ont changé. Les postes 25775 et 13988 sont désormais archivés. Les autres postes portent le statut générique de la base, qui ne suffit pas pour autoriser l’exercice 2025.

| Lecture fictive | Poste et facteur direct en kgCO₂e par unité | Énergie (MWh) | Émissions (kgCO₂e) | Limite |
|---|---|---:|---:|---|
| Gaz, 10 000 kWh PCS | 37133 · 0,181 | 9 | 1 810 | Date source dépassée |
| Fioul, 5 000 kWh PCI | 14085 · 0,272 | 5 | 1 360 | Référence de décembre 2017 |
| Gazole B7, 100 L | 25775 · 2,49 | 1 | 249 | Archivé |
| Essence E10, 100 L | 13988 · 2,19 | 0,9 | 219 | Archivé |
| Électricité, 12 000 kWh | RTE 2025 · 0,020 | 12 | 240 | Méthode à qualifier |
| **Total** | **3 638 kg en scope 1 et 240 kg en scope 2** | **27,9** | **3 878** | **Simulation** |

Dans ce cas, les deux énergies routières sont fournies explicitement. Les émissions biogéniques des anciens postes restent séparées. La [conversion ADEME du PCS au PCI](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/passage_du_pcs_au_pci.htm) s’applique à l’énergie du gaz. Le facteur d’émission s’applique directement dans l’unité de la facture. Remplacer la ligne PCS par 9 000 kWh PCI au facteur 37132 de 0,201 donne 1 809 kg et 3,877 tCO₂e au total. L’écart de 1 kg vient de la précision des deux facteurs publiés. Il ne traduit aucune économie. Le moteur rejette deux lignes PCS et PCI portant la même référence de facture.

Le second essai utilise le formulaire anonyme, 1 000 litres de fioul à la place des 5 000 kWh PCI et aucune énergie routière renseignée. Les [PCI et masses volumiques génériques de l’ADEME](https://prod-basecarbonesolo.ademe-dri.fr/documentation/UPLOAD_DOC_FR/pci_et_masse_volumique.htm) permettent seulement une estimation. Les consommations en litres sont multipliées par le PCI en MJ/kg et par la masse volumique en kg/L, puis divisées par 3,6. Les couples utilisés sont 42 et 0,845 pour le fioul, 42,6 et 0,832 pour le gazole, 44 et 0,747 pour l’essence. Le résultat arrondi est de 32,75587 MWh et 5,19947 tCO₂e. Le serveur requiert l’énergie des carburants et le fioul en kWh PCI. Il refuse des litres utilisés comme des kWh.

**Interprétation.** La politique `CS-B3-P0-REVIEW-2` signale le gaz au-delà du 28 février 2025, le fioul historique et les deux carburants archivés. Le CSV B3 garde ses 25 colonnes et indique le motif sur chaque ligne concernée. Les mêmes limites figurent sur l’écran et en page 3 du projet de rapport. Pour ces facteurs, une déclaration de comparabilité du scope 1 ne suffit plus. La valeur de l’année précédente reste visible avec un astérisque en page 4. La comparaison des MWh repose toujours sur les déclarations de l’utilisateur, à périodes complètes, données disponibles et périmètre constant.

**Reproduction locale** avec les dépendances du projet, Chromium et Poppler, sans appel de paiement

```sh
python3 scripts/b03-compare-ademe-export.py --self-test
node --test --test-concurrency=1 scripts/test-combustion.cjs scripts/test-electricity.cjs
npm run build -- --webpack
node scripts/test-buyer-request-browser.cjs
```

Le contrôle direct du CSV ADEME nécessite l’export hors dépôt et la commande de la section 14. Le test automatisé public utilise les seules références déjà archivées. Les essais ne valent ni approbation des facteurs ni acceptation par un acheteur.
