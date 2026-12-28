// Localised report labels only; never translate customer input or source identifiers.
export type ReportLanguage="fr"|"en"|"de";
const COPY:Record<string,{en:string;de:string}>={
  "Gaz hors validité (28/02/2025).": {
    "en": "Gas validity ended 28 Feb 2025.",
    "de": "Gas gültig bis 28.02.2025."
  },
  "Fioul historique (2017).": {
    "en": "Historical heating oil factor (2017).",
    "de": "Historischer Heizölfaktor (2017)."
  },
  "Facteur routier archivé.": {
    "en": "Archived road fuel factor.",
    "de": "Kraftstofffaktor archiviert."
  },
  "France continentale. Vente exclue.": {
    "en": "Mainland France. Sale disabled.",
    "de": "Französisches Festland. Kein Verkauf."
  },
  "Mix consommé, échanges inclus": {
    "en": "Consumption mix incl. trade",
    "de": "Verbrauchsmix inkl. Handel"
  },
  "Combustion fixe": {
    "en": "Stationary combustion",
    "de": "Stationäre Verbrennung"
  },
  "Gaz naturel en kWh PCS × 0,9 = kWh PCI. Énergie en MWh = kWh PCI ou électriques ÷ 1 000.": {
    "en": "Natural gas in kWh GCV × 0.9 = kWh NCV. Energy in MWh = kWh (NCV or electricity) ÷ 1,000.",
    "de": "Erdgas in kWh Hs × 0,9 = kWh Hi. Energie in MWh = kWh (Heizwert oder Strom) ÷ 1.000."
  },
  "Non disponible": {
    "en": "Not available",
    "de": "Nicht verfügbar"
  },
  "Électricité": {
    "en": "Electricity",
    "de": "Strom"
  },
  "Gaz naturel PCS": {
    "en": "Natural gas GCV",
    "de": "Erdgas Hs"
  },
  "Gaz naturel PCI": {
    "en": "Natural gas NCV",
    "de": "Erdgas Hi"
  },
  "Diesel B7": {
    "en": "Diesel B7",
    "de": "Diesel B7"
  },
  "Essence E10": {
    "en": "Petrol E10",
    "de": "Benzin E10"
  },
  "Fioul PCI": {
    "en": "Heating oil NCV",
    "de": "Heizöl Hi"
  },
  "Gaz naturel": {
    "en": "Natural gas",
    "de": "Erdgas"
  },
  "Fluides frigorigènes": {
    "en": "Refrigerants",
    "de": "Kältemittel"
  },
  "Autres combustibles": {
    "en": "Other fuels",
    "de": "Sonstige Brennstoffe"
  },
  "Chaleur / froid achetés": {
    "en": "Purchased heat / cooling",
    "de": "Bezogene Wärme / Kälte"
  },
  "Procédés": {
    "en": "Processes",
    "de": "Prozesse"
  },
  "Autoproduction": {
    "en": "Own generation",
    "de": "Eigenerzeugung"
  },
  "Répartition non disponible : données incomplètes ou total nul.": {
    "en": "Breakdown unavailable: incomplete data or zero total.",
    "de": "Aufteilung fehlt: Daten unvollständig oder Summe null."
  },
  "QR de démonstration": {
    "en": "Demo QR code",
    "de": "Demo-QR-Code"
  },
  "QR NON ACTIF": {
    "en": "QR INACTIVE",
    "de": "QR INAKTIV"
  },
  "QR non émis": {
    "en": "QR not issued",
    "de": "QR nicht ausgestellt"
  },
  "Émetteur du spécimen : Certif-Scope": {
    "en": "Specimen issuer: Certif-Scope",
    "de": "Musteraussteller: Certif-Scope"
  },
  "Émetteur du projet : Certif-Scope": {
    "en": "Draft issuer: Certif-Scope",
    "de": "Entwurfsaussteller: Certif-Scope"
  },
  "SPÉCIMEN • DONNÉES FICTIVES • NON VALABLE": {
    "en": "SPECIMEN • FICTIONAL DATA • NOT VALID",
    "de": "MUSTER • FIKTIVE DATEN • UNGÜLTIG"
  },
  "PROJET DE REVUE • NON VALABLE": {
    "en": "REVIEW DRAFT • NOT VALID",
    "de": "PRÜFENTWURF • UNGÜLTIG"
  },
  "certif-scope.com  |  Modèle FR v2  |  ": {
    "en": "certif-scope.com  |  EN template v2  |  ",
    "de": "certif-scope.com  |  DE-Vorlage v2  |  "
  },
  "Spécimen non valable": {
    "en": "Invalid specimen",
    "de": "Ungültiges Muster"
  },
  "Projet non valable": {
    "en": "Invalid draft",
    "de": "Ungültiger Entwurf"
  },
  "Synthèse": {
    "en": "Summary",
    "de": "Übersicht"
  },
  "BILAN CARBONE SIMPLIFIÉ": {
    "en": "SIMPLIFIED CARBON REPORT",
    "de": "VEREINFACHTE CO₂-BILANZ"
  },
  "Énergie et émissions de gaz à effet de serre": {
    "en": "Energy and greenhouse gas emissions",
    "de": "Energie und Treibhausgasemissionen"
  },
  "Indicateurs B3 • Règlement délégué (UE) 2026/1560, annexe I": {
    "en": "B3 metrics • Delegated Regulation (EU) 2026/1560, Annex I",
    "de": "B3-Kennzahlen • Delegierte Verordnung (EU) 2026/1560, Anhang I"
  },
  "ÉMISSIONS BRUTES — SCOPES 1 + 2": {
    "en": "GROSS EMISSIONS — SCOPES 1 + 2",
    "de": "BRUTTOEMISSIONEN — SCOPES 1 + 2"
  },
  "Exercice ": {
    "en": "Reporting year ",
    "de": "Berichtsjahr "
  },
  " • estimation brute • hors scope 3": {
    "en": " • gross estimate • excluding scope 3",
    "de": " • Bruttoschätzung • ohne Scope 3"
  },
  "tCO₂e · direct": {
    "en": "tCO₂e · direct",
    "de": "tCO₂e · direkt"
  },
  "tCO₂e · géographique": {
    "en": "tCO₂e · location-based",
    "de": "tCO₂e · standortbezogen"
  },
  "ÉNERGIE": {
    "en": "ENERGY",
    "de": "ENERGIE"
  },
  "MWh consommés": {
    "en": "MWh consumed",
    "de": "MWh Verbrauch"
  },
  "Identification de l’entité": {
    "en": "Entity identification",
    "de": "Angaben zum Unternehmen"
  },
  "IDENTIFIANT": {
    "en": "IDENTIFIER",
    "de": "KENNNUMMER"
  },
  "000 000 000 (fictif)": {
    "en": "000 000 000 (fictional)",
    "de": "000 000 000 (fiktiv)"
  },
  "EXERCICE": {
    "en": "REPORTING PERIOD",
    "de": "BERICHTSZEITRAUM"
  },
  "PÉRIMÈTRE": {
    "en": "BOUNDARY",
    "de": "BILANZGRENZE"
  },
  "ZONE D’ACTIVITÉ": {
    "en": "ACTIVITY AREA",
    "de": "TÄTIGKEITSGEBIET"
  },
  "France continentale": {
    "en": "Continental France",
    "de": "Französisches Festland"
  },
  "Nature du document": {
    "en": "Nature of the document",
    "de": "Art des Dokuments"
  },
  "Émissions estimées à partir de consommations déclarées, sur le périmètre indiqué. Données non auditées ; aucune assurance indépendante ni certification officielle.": {
    "en": "Emissions estimated from declared consumption within the stated boundary. Unaudited data; no independent assurance or official certification.",
    "de": "Geschätzte Emissionen aus angegebenem Verbrauch innerhalb der Bilanzgrenze. Ungeprüfte Daten; keine unabhängige Prüfung oder amtliche Zertifizierung."
  },
  "Usage professionnel": {
    "en": "Professional use",
    "de": "Geschäftliche Nutzung"
  },
  "Indicateurs destinés aux échanges professionnels. Leur adéquation aux exigences du destinataire doit être vérifiée ; ce rapport ne remplace pas un BEGES réglementaire.": {
    "en": "Metrics for business exchanges. Check the recipient’s requirements; this report does not replace a statutory French BEGES inventory.",
    "de": "Kennzahlen für den Geschäftsverkehr. Anforderungen des Empfängers prüfen; kein Ersatz für die gesetzliche französische BEGES-Bilanz."
  },
  "RÉFÉRENCE DOCUMENTAIRE": {
    "en": "DOCUMENT REFERENCE",
    "de": "DOKUMENTREFERENZ"
  },
  "DATE • VERSION • STATUT": {
    "en": "DATE • VERSION • STATUS",
    "de": "DATUM • VERSION • STATUS"
  },
  " · FR v2 · non valable": {
    "en": " · EN v2 · not valid",
    "de": " · DE v2 · ungültig"
  },
  "Couverture partielle": {
    "en": "Partial coverage",
    "de": "Teilweise erfasst"
  },
  "Sources déclarées couvertes": {
    "en": "Declared sources covered",
    "de": "Angegebene Quellen erfasst"
  },
  "Indicateurs B3": {
    "en": "B3 metrics",
    "de": "B3-Kennzahlen"
  },
  "Énergie et émissions": {
    "en": "Energy and emissions",
    "de": "Energie und Emissionen"
  },
  "Consommations physiques et émissions brutes de l’exercice ": {
    "en": "Physical consumption and gross emissions for ",
    "de": "Verbrauchsmengen und Bruttoemissionen im Jahr "
  },
  "Périmètre et indicateurs B3": {
    "en": "Boundary and B3 metrics",
    "de": "Bilanzgrenze und B3-Kennzahlen"
  },
  "Consommation totale en MWh et ventilation disponible, selon le § 32. Les zéros correspondent aux sources déclarées absentes.": {
    "en": "Total consumption in MWh and available breakdown (§ 32). Zeros denote sources declared absent.",
    "de": "Gesamtverbrauch in MWh und verfügbare Aufteilung (§ 32). Nullwerte: als nicht vorhanden gemeldete Quellen."
  },
  "Source (MWh)": {
    "en": "Source (MWh)",
    "de": "Quelle (MWh)"
  },
  "Renouvelable": {
    "en": "Renewable",
    "de": "Erneuerbar"
  },
  "Non renouvelable": {
    "en": "Non-renewable",
    "de": "Nicht erneuerbar"
  },
  "Total": {
    "en": "Total",
    "de": "Summe"
  },
  "Combustibles": {
    "en": "Fuels",
    "de": "Brennstoffe"
  },
  "Autres énergies achetées¹": {
    "en": "Other purchased energy¹",
    "de": "Sonstige bezogene Energie¹"
  },
  "Total (MWh)": {
    "en": "Total (MWh)",
    "de": "Summe (MWh)"
  },
  "¹ Ligne complémentaire : chaleur, vapeur et froid achetés.": {
    "en": "¹ Additional row: purchased heat, steam and cooling.",
    "de": "¹ Zusatzzeile: bezogene Wärme, Dampf und Kälte."
  },
  "Mix énergétique déclaré": {
    "en": "Declared energy mix",
    "de": "Angegebener Energiemix"
  },
  "Non renouvelable : ": {
    "en": "Non-renewable: ",
    "de": "Nicht erneuerbar: "
  },
  "Renouvelable : ": {
    "en": "Renewable: ",
    "de": "Erneuerbar: "
  },
  "Émissions brutes par scope": {
    "en": "Gross emissions by scope",
    "de": "Bruttoemissionen je Scope"
  },
  "Indicateur": {
    "en": "Metric",
    "de": "Kennzahl"
  },
  "Résultat (tCO₂e)": {
    "en": "Result (tCO₂e)",
    "de": "Ergebnis (tCO₂e)"
  },
  "Couverture": {
    "en": "Coverage",
    "de": "Abdeckung"
  },
  "Scope 1 – émissions directes": {
    "en": "Scope 1 – direct emissions",
    "de": "Scope 1 – direkte Emissionen"
  },
  "Scope 2 – location-based": {
    "en": "Scope 2 – location-based",
    "de": "Scope 2 – standortbezogen"
  },
  "Total scopes 1 + 2": {
    "en": "Total scopes 1 + 2",
    "de": "Summe Scopes 1 + 2"
  },
  "§ 33 : émissions absolues brutes. Pourcentages calculés avant arrondi. Ventilation énergétique déclarée ; sans effet sur le calcul du scope 2 géographique. Aucune compensation déduite.": {
    "en": "§ 33: absolute gross emissions. Percentages use unrounded values. Declared energy mix does not affect location-based scope 2. No offsets deducted.",
    "de": "§ 33: absolute Bruttoemissionen. Prozentwerte vor Rundung. Der angegebene Energiemix beeinflusst Scope 2 (standortbezogen) nicht. Keine Kompensation abgezogen."
  },
  "Non renseignée": {
    "en": "Not stated",
    "de": "Keine Angabe"
  },
  "Registre des facteurs : RTE et sources associées": {
    "en": "Factor register: RTE and related sources",
    "de": "Faktorenregister: RTE und weitere Quellen"
  },
  "Registre des facteurs : ADEME Base Carbone": {
    "en": "Factor register: ADEME Base Carbone",
    "de": "Faktorenregister: ADEME Base Carbone"
  },
  "UE 2026/1560, annexe I, B3 ; GHG Protocol. Électricité 2025 : RTE, Bilan électrique 2025, « Émissions », intensité directe de consommation. Référence annuelle de revue, non comparable par défaut au mix lissé ADEME.": {
    "en": "EU 2026/1560, Annex I, B3; GHG Protocol. Electricity 2025: RTE, Bilan électrique 2025, Emissions, direct consumption intensity. Annual review reference, not automatically comparable with ADEME’s smoothed mix.",
    "de": "EU 2026/1560, Anhang I, B3; GHG Protocol. Strom 2025: RTE, Bilan électrique 2025, Emissionen, direkte Verbrauchsintensität. Jahreswert zur Prüfung, nicht ohne Weiteres mit dem geglätteten ADEME-Mix vergleichbar."
  },
  "UE 2026/1560, annexe I, B3 (§§ 32–33) ; GHG Protocol Corporate Standard (2004) et Scope 2 Guidance ; data.ademe.fr/datasets/base-carboner. Références de méthode, sans revendication de conformité intégrale.": {
    "en": "EU 2026/1560, Annex I, B3 (§§ 32–33); GHG Protocol Corporate Standard (2004) and Scope 2 Guidance; data.ademe.fr/datasets/base-carboner. Method references, not a claim of full compliance.",
    "de": "EU 2026/1560, Anhang I, B3 (§§ 32–33); GHG Protocol Corporate Standard (2004) und Scope 2 Guidance; data.ademe.fr/datasets/base-carboner. Methodenbezüge, kein Anspruch auf vollständige Konformität."
  },
  "factures simulées pour les deux sources": {
    "en": "simulated invoices for both sources",
    "de": "fiktive Rechnungen für beide Quellen"
  },
  "factures déclarées": {
    "en": "declared invoices",
    "de": "angegebene Rechnungen"
  },
  "factures, estimations ou déclarations selon les sources": {
    "en": "invoices, estimates or declarations depending on source",
    "de": "Rechnungen, Schätzungen oder Angaben je Quelle"
  },
  "France continentale. Registre moteur : ADEME-V23.6 (libellé interne) ; archive API du 27/11/2026. Gaz : facteur historique 2022, validité source au 28/02/2025. Électricité : mix moyen 2023. Facteurs candidats, non approuvés pour émission commerciale.": {
    "en": "Continental France. Engine register: ADEME-V23.6 (internal label); API archive 27/11/2026. Gas: 2022 historical factor, source validity 28/02/2025. Electricity: 2023 average mix. Candidate factors, not approved for commercial issuance.",
    "de": "Französisches Festland. Rechenregister: ADEME-V23.6 (intern); API-Archiv 27.11.2026. Gas: historischer Faktor 2022, Quellgültigkeit 28.02.2025. Strom: Durchschnittsmix 2023. Vorläufige Faktoren, nicht für den Verkauf freigegeben."
  },
  "France continentale. Versions et dates des facteurs : ": {
    "en": "Continental France. Factor versions and dates: ",
    "de": "Französisches Festland. Faktorversionen und Daten: "
  },
  ". Facteurs candidats, non approuvés pour émission commerciale.": {
    "en": ". Candidate factors, not approved for commercial issuance.",
    "de": ". Vorläufige Faktoren, nicht für den Verkauf freigegeben."
  },
  "Méthodologie": {
    "en": "Methodology",
    "de": "Methodik"
  },
  "Calculs et traçabilité": {
    "en": "Calculations and traceability",
    "de": "Berechnung und Nachvollziehbarkeit"
  },
  "Activités, facteurs, qualité des données et sources méthodologiques.": {
    "en": "Activities, factors, data quality and methodological sources.",
    "de": "Aktivitäten, Faktoren, Datenqualität und Methodenquellen."
  },
  "Principe méthodologique": {
    "en": "Calculation method",
    "de": "Berechnungsmethode"
  },
  "Émissions (tCO₂e) = quantité × facteur ÷ 1 000": {
    "en": "Emissions (tCO₂e) = quantity × factor ÷ 1,000",
    "de": "Emissionen (tCO₂e) = Menge × Faktor ÷ 1.000"
  },
  "Énergie en MWh = quantité en kWh ÷ 1 000": {
    "en": "Energy in MWh = quantity in kWh ÷ 1,000",
    "de": "Energie in MWh = Menge in kWh ÷ 1.000"
  },
  "Données d’activité et calculs": {
    "en": "Activity data and calculations",
    "de": "Aktivitätsdaten und Berechnung"
  },
  "Activité / unité": {
    "en": "Activity / unit",
    "de": "Aktivität / Einheit"
  },
  "Quantité": {
    "en": "Quantity",
    "de": "Menge"
  },
  "Facteur¹": {
    "en": "Factor¹",
    "de": "Faktor¹"
  },
  "¹ kgCO₂e par unité d’activité. Qualité déclarée : ": {
    "en": "¹ kgCO₂e per activity unit. Declared data quality: ",
    "de": "¹ kgCO₂e je Aktivitätseinheit. Angegebene Datenqualität: "
  },
  " ; relevés regroupés par facteur": {
    "en": "; readings grouped by factor",
    "de": "; Werte je Faktor gruppiert"
  },
  " ; aucun justificatif contrôlé. PCI : pouvoir calorifique inférieur.": {
    "en": "; no evidence audited. NCV: net calorific value.",
    "de": "; keine Belege geprüft. Hi: Heizwert."
  },
  "Activité": {
    "en": "Activity",
    "de": "Aktivität"
  },
  "ID / millésime": {
    "en": "ID / year",
    "de": "ID / Jahr"
  },
  "Frontière": {
    "en": "Boundary",
    "de": "Abgrenzung"
  },
  "Incertitude²": {
    "en": "Uncertainty²",
    "de": "Unsicherheit²"
  },
  "² Incertitudes des lignes sources, non une marge d’erreur globale. CO₂ biogénique séparé : ": {
    "en": "² Source-level uncertainties, not an overall error margin. Separate biogenic CO₂: ",
    "de": "² Unsicherheiten je Quelle, keine Gesamtfehlermarge. Separates biogenes CO₂: "
  },
  " tCO₂. Méthode ": {
    "en": " tCO₂. Method ",
    "de": " tCO₂. Methode "
  },
  "Références méthodologiques": {
    "en": "Method references",
    "de": "Methodenreferenzen"
  },
  "Électricité (MWh)": {
    "en": "Electricity (MWh)",
    "de": "Strom (MWh)"
  },
  "Combustibles (MWh)": {
    "en": "Fuels (MWh)",
    "de": "Brennstoffe (MWh)"
  },
  "Autres énergies (MWh)": {
    "en": "Other energy (MWh)",
    "de": "Sonstige Energie (MWh)"
  },
  "Total énergie (MWh)": {
    "en": "Total energy (MWh)",
    "de": "Energie gesamt (MWh)"
  },
  "Scope 1 (tCO₂e)": {
    "en": "Scope 1 (tCO₂e)",
    "de": "Scope 1 (tCO₂e)"
  },
  "Scope 2 (tCO₂e)": {
    "en": "Scope 2 (tCO₂e)",
    "de": "Scope 2 (tCO₂e)"
  },
  "N/D": {
    "en": "N/A",
    "de": "k. A."
  },
  "1re": {
    "en": "1st",
    "de": "erstm."
  },
  "Première publication — année de référence": {
    "en": "First disclosure — baseline year",
    "de": "Erstveröffentlichung — Basisjahr"
  },
  "Indicateurs publiés pour la première fois": {
    "en": "Metrics disclosed for the first time",
    "de": "Erstmals veröffentlichte Kennzahlen"
  },
  " dans ce scénario": {
    "en": " in this scenario",
    "de": " in diesem Szenario"
  },
  " (§ 14). Aucun N-1 fourni ; aucun taux d’évolution calculé. L’entreprise conserve ses propres résultats.": {
    "en": " (§ 14). No prior year provided; no rate of change calculated. The entity keeps its own results.",
    "de": " (§ 14). Kein Vorjahr angegeben; keine Änderungsrate berechnet. Das Unternehmen bewahrt seine Ergebnisse auf."
  },
  "Historique non fourni": {
    "en": "Prior data unavailable",
    "de": "Vorjahresdaten fehlen"
  },
  "L’antériorité n’est pas établie ou les données précédentes ne sont pas disponibles. Aucun taux d’évolution calculé. L’entreprise conserve ses propres résultats.": {
    "en": "Prior reporting is unconfirmed or prior data are unavailable. No rate of change is calculated. The entity keeps its own results.",
    "de": "Frühere Berichterstattung ungeklärt oder Vorjahresdaten fehlen. Keine Änderungsrate berechnet. Das Unternehmen bewahrt seine Ergebnisse auf."
  },
  "N": {
    "en": "Current",
    "de": "Berichtsjahr"
  },
  "N−1": {
    "en": "Prior year",
    "de": "Vorjahr"
  },
  "Énergie : renouvelable / non renouvelable / total. N/D : non disponible ; 1re : première publication ; * : comparabilité non établie.": {
    "en": "Energy: renewable / non-renewable / total. N/A: not available; 1st: first disclosure; *: comparability not established.",
    "de": "Energie: erneuerbar / nicht erneuerbar / gesamt. k. A.: keine Angabe; erstm.: erstmals veröffentlicht; *: Vergleichbarkeit ungeklärt."
  },
  "Électricité et gaz déclarés ; autres sources directes et énergies achetées déclarées non applicables.": {
    "en": "Electricity and gas declared; other direct sources and purchased energy declared not applicable.",
    "de": "Strom und Gas angegeben; weitere direkte Quellen und bezogene Energie als nicht relevant angegeben."
  },
  "Sources manquantes : ": {
    "en": "Missing sources: ",
    "de": "Fehlende Quellen: "
  },
  "Sources déclarées couvertes selon le périmètre fourni.": {
    "en": "Declared sources covered within the reported boundary.",
    "de": "Angegebene Quellen innerhalb der Bilanzgrenze erfasst."
  },
  "Exclusions": {
    "en": "Exclusions",
    "de": "Ausschlüsse"
  },
  "Scope 3 exclu ; émissions brutes, hors compensation. Pas d’inventaire exhaustif.": {
    "en": "Scope 3 excluded; gross emissions, no offsets. Not a comprehensive inventory.",
    "de": "Scope 3 ausgeschlossen; Bruttoemissionen ohne Kompensation. Kein vollständiges Inventar."
  },
  " Exclusions déclarées : ": {
    "en": " Declared exclusions: ",
    "de": " Angegebene Ausschlüsse: "
  },
  "Responsabilité": {
    "en": "Responsibility",
    "de": "Verantwortung"
  },
  "L’entité renseigne ses données ; Certif-Scope applique la méthode identifiée. Aucun audit des justificatifs.": {
    "en": "The entity supplies its data; Certif-Scope applies the stated method. No audit of evidence.",
    "de": "Das Unternehmen liefert seine Daten; Certif-Scope wendet die angegebene Methode an. Keine Belegprüfung."
  },
  "Qualité et vérification": {
    "en": "Quality and verification",
    "de": "Qualität und Verifizierung"
  },
  "Première publication des indicateurs de l’entreprise": {
    "en": "First disclosure of entity metrics",
    "de": "Erstveröffentlichung der Kennzahlen"
  },
  "Comparabilité des indicateurs de l’entreprise": {
    "en": "Comparability of entity metrics",
    "de": "Vergleichbarkeit der Kennzahlen"
  },
  " • exercice de référence ": {
    "en": " • reporting year ",
    "de": " • Berichtsjahr "
  },
  "Comparabilité et lecture par un tiers": {
    "en": "Comparability and third-party use",
    "de": "Vergleichbarkeit und Nutzung durch Dritte"
  },
  "Authenticité documentaire": {
    "en": "Document authenticity",
    "de": "Dokumentauthentizität"
  },
  "RÉFÉRENCE / VERSION": {
    "en": "REFERENCE / VERSION",
    "de": "REFERENZ / VERSION"
  },
  " · FR v2": {
    "en": " · EN v2",
    "de": " · DE v2"
  },
  "STATUT DE VÉRIFICATION": {
    "en": "VERIFICATION STATUS",
    "de": "VERIFIZIERUNGSSTATUS"
  },
  "Le QR contrôle le statut documentaire, pas la véracité des données déclarées.": {
    "en": "The QR checks document status, not the accuracy of declared data.",
    "de": "Der QR-Code prüft den Dokumentstatus, nicht die Richtigkeit der Angaben."
  },
  "Le QR de page 1 mène à une vérification fictive. La comparaison du fichier porte sur le PDF enregistré, jamais sur la véracité des données déclarées.": {
    "en": "The QR on page 1 links to a fictional verification. File comparison checks the stored PDF, never the truth of declared data.",
    "de": "Der QR-Code auf Seite 1 führt zu einer fiktiven Prüfung. Der Dateivergleich prüft das gespeicherte PDF, nicht die Richtigkeit der Angaben."
  },
  "Le QR du futur rapport permettra de consulter son statut. La vérification ne porte pas sur la véracité des données déclarées.": {
    "en": "The future report QR will show its status. Verification does not assess the accuracy of declared data.",
    "de": "Der QR-Code des künftigen Berichts zeigt seinen Status. Die Verifizierung prüft nicht die Richtigkeit der Angaben."
  },
  "Périmètre et limites": {
    "en": "Boundary and limitations",
    "de": "Bilanzgrenze und Einschränkungen"
  },
  "Synthèse et confidentialité": {
    "en": "Summary and confidentiality",
    "de": "Fazit und Vertraulichkeit"
  },
  "Énergie et scopes 1 et 2 : ni rapport VSME complet, ni BEGES réglementaire. Facteurs et délivrance en validation.": {
    "en": "Energy and scopes 1 and 2 only: neither full VSME reporting nor statutory BEGES. Factors and issuance under review.",
    "de": "Nur Energie und Scopes 1 und 2: kein vollständiger VSME-Bericht und keine gesetzliche BEGES-Bilanz. Faktoren und Ausstellung in Prüfung."
  },
  "Indicateurs énergie et scopes 1 et 2 uniquement : ni rapport VSME complet, ni BEGES réglementaire. Les facteurs et la vérification doivent être validés avant délivrance commerciale.": {
    "en": "Energy and scopes 1 and 2 only: neither full VSME reporting nor statutory BEGES. Factors and verification require approval before commercial issuance.",
    "de": "Nur Energie und Scopes 1 und 2: kein vollständiger VSME-Bericht, keine gesetzliche BEGES-Bilanz. Faktoren und Verifizierung vor Verkauf freizugeben."
  },
  "Seuls les indicateurs N−1 utiles sont saisis, sans transfert d’ancien PDF. Modalités de conservation à valider.": {
    "en": "Only relevant prior-year metrics are entered; no prior PDF upload. Retention arrangements require approval.",
    "de": "Nur relevante Vorjahreswerte werden erfasst; kein Upload früherer PDFs. Aufbewahrung noch zu klären."
  },
  "Minimisation des données — principe de conception": {
    "en": "Data minimisation — design principle",
    "de": "Datenminimierung — Gestaltungsprinzip"
  },
  "L’entreprise conserve ses PDF. Pour un renouvellement, seuls les indicateurs N-1 utiles sont saisis, sans transfert d’ancien rapport. Modalités de conservation à valider avant lancement.": {
    "en": "The entity keeps its PDFs. For renewal, enter only relevant prior-year metrics, without uploading past reports. Retention arrangements require approval before launch.",
    "de": "Das Unternehmen bewahrt seine PDFs auf. Bei Erneuerung nur relevante Vorjahreswerte eingeben, keine alten Berichte hochladen. Aufbewahrung vor Markteinführung klären."
  },
  "kWh PCS": {
    "en": "kWh GCV",
    "de": "kWh Hs"
  },
  "kWh PCI": {
    "en": "kWh NCV",
    "de": "kWh Hi"
  },
  "kWh": {
    "en": "kWh",
    "de": "kWh"
  },
  "L": {
    "en": "L",
    "de": "L"
  },
  "Combustion à la centrale": {
    "en": "Power plant combustion",
    "de": "Verbrennung im Kraftwerk"
  },
  "Combustion": {
    "en": "Combustion",
    "de": "Verbrennung"
  },
  "Combustion — fioul domestique, source fixe": {
    "en": "Combustion — heating oil, stationary",
    "de": "Verbrennung — Heizöl, stationär"
  },
  "Émissions directes du mix de consommation français, échanges inclus": {
    "en": "Direct emissions of French consumption mix, trade included",
    "de": "Direkte Emissionen des französischen Verbrauchsmixes inkl. Stromhandel"
  },
  "Attestation indicative standardisée": {
    "en": "Standardised indicative attestation",
    "de": "Standardisierte indikative Bescheinigung"
  },
  "ATTESTATION INDICATIVE D’ÉMISSIONS DE CARBONE": {
    "en": "INDICATIVE CARBON EMISSIONS ATTESTATION",
    "de": "INDIKATIVE CO₂-EMISSIONSBESCHEINIGUNG"
  },
  "Bilan carbone simplifié · énergie et émissions de GES": {
    "en": "Simplified carbon report · energy and GHG emissions",
    "de": "Vereinfachte CO₂-Bilanz · Energie und THG-Emissionen"
  },
  "DÉCLARANT": {
    "en": "DECLARANT",
    "de": "ERKLÄRENDE PERSON"
  },
  "Scope 2 – méthode géographique": {
    "en": "Scope 2 – location-based",
    "de": "Scope 2 – standortbasiert"
  },
  "Aucune consommation déclarée sur le périmètre couvert.": {
    "en": "No consumption declared within the covered boundary.",
    "de": "Kein Verbrauch im erfassten Bereich angegeben."
  },
  "Origine de l’énergie non renseignée ou incomplète. Le total consommé reste disponible s’il est connu.": {
    "en": "Energy origin missing or incomplete. Total consumption is shown if known.",
    "de": "Energieherkunft fehlt oder ist unvollständig. Der Gesamtverbrauch wird angezeigt, falls bekannt."
  }
};
export function reportText(locale:ReportLanguage,value:string):string{
 if(locale==="fr")return value;
 const entry=Object.prototype.hasOwnProperty.call(COPY,value)?COPY[value]:undefined;
 if(!entry)throw Error("REPORT_TRANSLATION_MISSING");
 return entry[locale];
}
