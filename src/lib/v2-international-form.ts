// Shared user-facing copy for the existing three-step supplier diagnostic.
// Machine-readable values, factor IDs and the CSV schema are deliberately unchanged.
export type DiagnosticLocale="fr"|"en"|"de";
export const DIAGNOSTIC_COPY:Record<string,{en:string;de:string}>={
  "Le facteur du fioul domestique date de 2017. Son utilisation pour cet exercice reste à valider. Si votre facture indique les kWh PCI, saisissez-les pour éviter une estimation à partir des litres.": {
    "en": "The heating oil factor dates from 2017. Its use for this year still needs review. If your bill shows kWh NCV, enter that figure to avoid estimating energy from litres.",
    "de": "Der Heizölfaktor stammt aus dem Jahr 2017. Seine Anwendung für dieses Jahr muss noch geprüft werden. Wenn Ihre Rechnung kWh Hi ausweist, geben Sie diesen Wert ein, um eine Schätzung aus Litern zu vermeiden."
  },
  "Conservez le CSV gratuit. Avant de comparer le scope 1, vérifiez les facteurs des deux exercices et les unités des factures.": {
    "en": "Keep the free CSV. Before comparing Scope 1, check the factors for both years and the units on your bills.",
    "de": "Bewahren Sie die kostenlose CSV-Datei auf. Prüfen Sie vor dem Vergleich von Scope 1 die Faktoren beider Jahre und die Einheiten auf den Rechnungen."
  },
  "Énergie totale (MWh)": {
    "en": "Total energy (MWh)",
    "de": "Gesamtenergie (MWh)"
  },
  "Scope 1 (tCO₂e)": {
    "en": "Scope 1 (tCO₂e)",
    "de": "Scope 1 (tCO₂e)"
  },
  "Scope 2 (tCO₂e)": {
    "en": "Scope 2 (tCO₂e)",
    "de": "Scope 2 (tCO₂e)"
  },
  "Électricité renouvelable (MWh)": {
    "en": "Renewable electricity (MWh)",
    "de": "Erneuerbarer Strom (MWh)"
  },
  "Électricité non renouvelable (MWh)": {
    "en": "Non-renewable electricity (MWh)",
    "de": "Nicht erneuerbarer Strom (MWh)"
  },
  "Électricité totale (MWh)": {
    "en": "Total electricity (MWh)",
    "de": "Strom gesamt (MWh)"
  },
  "Combustibles renouvelables (MWh)": {
    "en": "Renewable fuels (MWh)",
    "de": "Erneuerbare Brennstoffe (MWh)"
  },
  "Combustibles non renouvelables (MWh)": {
    "en": "Non-renewable fuels (MWh)",
    "de": "Nicht erneuerbare Brennstoffe (MWh)"
  },
  "Combustibles totaux (MWh)": {
    "en": "Total fuels (MWh)",
    "de": "Brennstoffe gesamt (MWh)"
  },
  "Autres énergies renouvelables (MWh)": {
    "en": "Other renewable energy (MWh)",
    "de": "Sonstige erneuerbare Energie (MWh)"
  },
  "Autres énergies non renouvelables (MWh)": {
    "en": "Other non-renewable energy (MWh)",
    "de": "Sonstige nicht erneuerbare Energie (MWh)"
  },
  "Autres énergies totales (MWh)": {
    "en": "Total other energy (MWh)",
    "de": "Sonstige Energie gesamt (MWh)"
  },
  "Énergie renouvelable totale (MWh)": {
    "en": "Total renewable energy (MWh)",
    "de": "Erneuerbare Energie gesamt (MWh)"
  },
  "Énergie non renouvelable totale (MWh)": {
    "en": "Total non-renewable energy (MWh)",
    "de": "Nicht erneuerbare Energie gesamt (MWh)"
  },
  "Électricité achetée": {
    "en": "Purchased electricity",
    "de": "Bezogener Strom"
  },
  "Gaz de ville (gaz naturel)": {
    "en": "Mains gas (natural gas)",
    "de": "Erdgas"
  },
  "Diesel (gazole B7)": {
    "en": "Diesel (B7)",
    "de": "Diesel (B7)"
  },
  "Essence SP95-E10": {
    "en": "Petrol SP95-E10",
    "de": "Benzin SP95-E10"
  },
  "Fioul, bois, propane ou butane": {
    "en": "Heating oil, wood, propane or butane",
    "de": "Heizöl, Holz, Propan oder Butan"
  },
  "Fuites de gaz de climatisation / réfrigération": {
    "en": "Air conditioning / refrigerant leaks",
    "de": "Kältemittelleckagen"
  },
  "Chaleur, vapeur ou froid achetés": {
    "en": "Purchased heat, steam or cooling",
    "de": "Bezogene Wärme, Dampf oder Kälte"
  },
  "Procédés industriels ou agricoles": {
    "en": "Industrial or agricultural processes",
    "de": "Industrielle oder landwirtschaftliche Prozesse"
  },
  "Autoproduction ou revente d’énergie": {
    "en": "Own generation or energy resale",
    "de": "Eigenerzeugung oder Energieverkauf"
  },
  "Sur votre facture, cherchez « consommation » en kWh. Deux factures de 6 000 kWh ? Saisissez 12 000. Ne prenez ni le montant en €, ni la puissance en kVA.": {
    "en": "Find consumption in kWh on your bill. Two bills of 6,000 kWh? Enter 12,000. Do not enter euros or kVA.",
    "de": "Suchen Sie den Verbrauch in kWh auf der Rechnung. Zwei Rechnungen über 6.000 kWh? Geben Sie 12.000 ein, nicht Euro oder kVA."
  },
  "Sur votre facture, cherchez « consommation facturée » en kWh. Par exemple, pour 8 500 kWh, saisissez 8 500. Choisissez l’unité de la facture ; le plus souvent, c’est kWh PCS.": {
    "en": "Find billed consumption in kWh. For 8,500 kWh, enter 8,500. Choose the unit on the bill, usually kWh GCV.",
    "de": "Suchen Sie den abgerechneten Verbrauch in kWh. Bei 8.500 kWh geben Sie 8.500 ein. Wählen Sie die Rechnungseinheit, meist kWh Hs."
  },
  "Relevez les litres sur les tickets ou le relevé annuel de la carte carburant. Exemple : 500 L de gazole B7, saisissez 500, pas le montant en €.": {
    "en": "Use litres from receipts or annual fuel card statements. For 500 L of diesel B7, enter 500, not the euro amount.",
    "de": "Nutzen Sie Liter aus Belegen oder Tankkartenabrechnungen. Bei 500 L Diesel B7 geben Sie 500 ein, nicht den Eurobetrag."
  },
  "Relevez les litres de SP95-E10 sur les tickets ou le relevé de carte. Exemple : 350 L, saisissez 350. Si le carburant ne correspond pas, ne le remplacez pas par du SP95-E10.": {
    "en": "Use litres of SP95-E10 from receipts or card statements. For 350 L, enter 350. Do not substitute SP95-E10 for other fuels.",
    "de": "Nutzen Sie Liter SP95-E10 aus Belegen oder Kartenabrechnungen. Bei 350 L geben Sie 350 ein. Andere Kraftstoffe nicht durch SP95-E10 ersetzen."
  },
  "Pour le fioul, additionnez les litres réellement consommés (tenez compte du stock si nécessaire). Pour les autres combustibles, relevez les kWh PCI documentés.": {
    "en": "For heating oil, add litres actually consumed, accounting for stock if needed. For other fuels, use documented kWh NCV.",
    "de": "Bei Heizöl tatsächlich verbrauchte Liter addieren, ggf. Lagerbestand berücksichtigen. Bei anderen Brennstoffen dokumentierte kWh Hi verwenden."
  },
  "Demandez au technicien la masse de gaz perdue correspondant aux fuites réelles.": {
    "en": "Ask the technician for the mass of gas actually leaked.",
    "de": "Fragen Sie den Techniker nach der tatsächlich ausgetretenen Gasmasse."
  },
  "Regardez les kWh de chaleur, vapeur ou froid achetés sur votre facture de réseau.": {
    "en": "Check purchased heat, steam or cooling in kWh on your network bill.",
    "de": "Entnehmen Sie bezogene Wärme, Dampf oder Kälte in kWh der Netzrechnung."
  },
  "Uniquement si votre activité émet des gaz à effet de serre hors consommation de combustibles.": {
    "en": "Only if your activity emits greenhouse gases other than from fuel combustion.",
    "de": "Nur wenn Ihre Tätigkeit außerhalb der Brennstoffverbrennung Treibhausgase emittiert."
  },
  "Utilisez vos relevés de production et d’injection, pas les factures d’achat d’électricité.": {
    "en": "Use generation and export readings, not electricity purchase bills.",
    "de": "Nutzen Sie Erzeugungs- und Einspeisewerte, nicht Stromrechnungen."
  },
  "La quantité d’énergie renouvelable ne peut pas dépasser la consommation totale.": {
    "en": "Renewable energy cannot exceed total consumption.",
    "de": "Erneuerbare Energie darf den Gesamtverbrauch nicht übersteigen."
  },
  "Indiquez une part renouvelable uniquement si vous avez une facture ou un relevé qui la justifie.": {
    "en": "Enter a renewable share only if supported by an invoice or reading.",
    "de": "Erneuerbaren Anteil nur mit Rechnung oder Nachweis angeben."
  },
  "Pour le bois pur, la part renouvelable doit correspondre à la consommation totale.": {
    "en": "For pure wood, renewable energy must equal total consumption.",
    "de": "Bei reinem Holz muss der erneuerbare Anteil dem Gesamtverbrauch entsprechen."
  },
  "Pour vos panneaux solaires, utilisez un relevé et indiquez la production ainsi que l’énergie injectée.": {
    "en": "For solar panels, use readings and enter generation and grid exports.",
    "de": "Bei Solaranlagen Messwerte für Erzeugung und Einspeisung angeben."
  },
  "Vérifiez les relevés solaires : production = énergie autoconsommée + énergie injectée.": {
    "en": "Check solar readings: generation = self-consumption + exports.",
    "de": "Solarmesswerte prüfen: Erzeugung = Eigenverbrauch + Einspeisung."
  },
  "La production photovoltaïque autoconsommée est renouvelable.": {
    "en": "Self-consumed solar generation is renewable.",
    "de": "Selbst verbrauchter Solarstrom ist erneuerbar."
  },
  "Indiquez l’énergie correspondant au carburant, ou utilisez l’estimation proposée.": {
    "en": "Enter the fuel energy or use the suggested estimate.",
    "de": "Kraftstoffenergie angeben oder vorgeschlagene Schätzung nutzen."
  },
  "Si vous n’avez consommé aucun litre, l’énergie doit également être nulle.": {
    "en": "If fuel consumption is zero, energy must also be zero.",
    "de": "Bei null Litern muss auch die Energie null sein."
  },
  "Les kWh saisis ne correspondent pas aux litres de carburant. Vérifiez l’unité ou laissez l’estimation automatique.": {
    "en": "The kWh do not match the fuel litres. Check the unit or use the automatic estimate.",
    "de": "Die kWh passen nicht zu den Kraftstofflitern. Einheit prüfen oder automatische Schätzung nutzen."
  },
  "Deux lignes utilisent la même référence. Regroupez les consommations ou renseignez des justificatifs distincts.": {
    "en": "Two rows use the same reference. Combine consumption or use separate evidence.",
    "de": "Zwei Zeilen nutzen dieselbe Referenz. Verbrauch zusammenfassen oder getrennte Belege angeben."
  },
  "Deux lignes de chaleur utilisent le même justificatif.": {
    "en": "Two heat rows use the same evidence.",
    "de": "Zwei Wärmezeilen nutzen denselben Beleg."
  },
  "Deux lignes de procédé utilisent le même justificatif.": {
    "en": "Two process rows use the same evidence.",
    "de": "Zwei Prozesszeilen nutzen denselben Beleg."
  },
  "Une consommation est renseignée pour une source déclarée absente. Vérifiez vos choix.": {
    "en": "Consumption is entered for a source marked absent. Check your choices.",
    "de": "Verbrauch für eine als nicht vorhanden markierte Quelle eingegeben. Auswahl prüfen."
  },
  "Vérifiez les dates de l’exercice.": {
    "en": "Check the reporting dates.",
    "de": "Berichtszeitraum prüfen."
  },
  "La période ne peut pas se terminer dans le futur.": {
    "en": "The period cannot end in the future.",
    "de": "Der Zeitraum darf nicht in der Zukunft enden."
  },
  "Certaines informations sont manquantes ou incohérentes. Vérifiez les champs signalés et les unités.": {
    "en": "Some information is missing or inconsistent. Check highlighted fields and units.",
    "de": "Angaben fehlen oder sind widersprüchlich. Markierte Felder und Einheiten prüfen."
  },
  "Toute l’entreprise (sites et véhicules concernés)": {
    "en": "Entire company (relevant sites and vehicles)",
    "de": "Gesamtes Unternehmen (betroffene Standorte und Fahrzeuge)"
  },
  "Entreprise non renseignée": {
    "en": "Company not specified",
    "de": "Unternehmen nicht angegeben"
  },
  "Vérifiez les informations de l’entreprise, le périmètre et les dates de l’exercice.": {
    "en": "Check company details, boundary and reporting dates.",
    "de": "Unternehmensangaben, Bilanzgrenze und Berichtszeitraum prüfen."
  },
  "Périmètre géographique non couvert ou non confirmé.": {
    "en": "Geographical boundary not covered or not confirmed.",
    "de": "Geografische Grenze nicht abgedeckt oder nicht bestätigt."
  },
  "Indiquez si les autres sources vous concernent avant de calculer.": {
    "en": "Indicate whether other sources apply before calculating.",
    "de": "Vor der Berechnung angeben, ob weitere Quellen relevant sind."
  },
  "Renseignez les consommations nécessaires pour chaque énergie, ou choisissez « Quantité inconnue ».": {
    "en": "Enter consumption for each energy source or choose “Quantity unknown”.",
    "de": "Verbrauch je Energiequelle angeben oder „Menge unbekannt“ wählen."
  },
  "La part renouvelable doit être comprise entre 0 et 100 %. Corrigez le champ signalé.": {
    "en": "Renewable share must be between 0 and 100%. Correct the highlighted field.",
    "de": "Der erneuerbare Anteil muss zwischen 0 und 100 % liegen. Markiertes Feld korrigieren."
  },
  "Une même référence a été saisie plusieurs fois. Regroupez les quantités ou indiquez des relevés distincts.": {
    "en": "A reference was entered more than once. Combine quantities or enter separate readings.",
    "de": "Eine Referenz wurde mehrfach eingegeben. Mengen zusammenfassen oder getrennte Messwerte angeben."
  },
  "Vérifiez les données de l’année précédente : valeurs positives ou nulles, totaux cohérents avec les ventilations.": {
    "en": "Check prior-year data: non-negative values and totals consistent with breakdowns.",
    "de": "Vorjahresdaten prüfen: nichtnegative Werte und stimmige Summen."
  },
  "Factures ou relevés déclarés, référence non fournie": {
    "en": "Declared invoices or readings, reference not provided",
    "de": "Angegebene Rechnungen oder Messwerte, Referenz fehlt"
  },
  "Estimation énergétique générique ADEME, quantité déclarée": {
    "en": "Generic ADEME energy estimate, declared quantity",
    "de": "Allgemeine ADEME-Energieschätzung, angegebene Menge"
  },
  "Quantité déclarée, justificatif non fourni": {
    "en": "Declared quantity, no evidence supplied",
    "de": "Angegebene Menge, kein Beleg"
  },
  "Commande fictive vérifiée : 89 € (aucun débit). Le serveur a retrouvé les valeurs du diagnostic.": {
    "en": "Fictional order verified: €89 (no charge). Server confirmed the diagnostic values.",
    "de": "Fiktive Bestellung geprüft: 89 € (keine Abbuchung). Server bestätigt die Diagnosewerte."
  },
  "La commande fictive n’a pas pu être vérifiée. Aucun paiement lancé.": {
    "en": "Fictional order could not be verified. No payment initiated.",
    "de": "Fiktive Bestellung konnte nicht geprüft werden. Keine Zahlung ausgelöst."
  },
  " · relevé ": {
    "en": " · reading ",
    "de": " · Messwert "
  },
  "Masse réellement émise": {
    "en": "Mass actually emitted",
    "de": "Tatsächlich emittierte Masse"
  },
  "Électricité photovoltaïque autoconsommée": {
    "en": "Self-consumed solar electricity",
    "de": "Selbst verbrauchter Solarstrom"
  },
  "Quantité consommée": {
    "en": "Quantity consumed",
    "de": "Verbrauchsmenge"
  },
  "litres": {
    "en": "litres",
    "de": "Liter"
  },
  "Ex. 12000": {
    "en": "e.g. 12000",
    "de": "z. B. 12000"
  },
  "Ex. 8500": {
    "en": "e.g. 8500",
    "de": "z. B. 8500"
  },
  "Ex. 500": {
    "en": "e.g. 500",
    "de": "z. B. 500"
  },
  "Ex. 1000": {
    "en": "e.g. 1000",
    "de": "z. B. 1000"
  },
  "Ex. 30": {
    "en": "e.g. 30",
    "de": "z. B. 30"
  },
  "Ex. site A — relevé annuel": {
    "en": "e.g. site A — annual reading",
    "de": "z. B. Standort A — Jahreswert"
  },
  "Entreprise": {
    "en": "Company",
    "de": "Unternehmen"
  },
  "Énergie": {
    "en": "Energy",
    "de": "Energie"
  },
  "Résultats": {
    "en": "Results",
    "de": "Ergebnisse"
  },
  "Votre entreprise et son exercice": {
    "en": "Your company and reporting year",
    "de": "Ihr Unternehmen und Berichtsjahr"
  },
  "Vos consommations et sources d’émissions": {
    "en": "Your consumption and emission sources",
    "de": "Ihr Verbrauch und Ihre Emissionsquellen"
  },
  "Votre résultat gratuit": {
    "en": "Your free result",
    "de": "Ihr kostenloses Ergebnis"
  },
  "Ex. Dupont Services": {
    "en": "e.g. Example Services",
    "de": "z. B. Muster GmbH"
  },
  "Total scopes 1 et 2 indisponible": {
    "en": "Total scopes 1 and 2 unavailable",
    "de": "Summe Scopes 1 und 2 nicht verfügbar"
  },
  "Émissions totales — scopes 1 et 2": {
    "en": "Total emissions — scopes 1 and 2",
    "de": "Gesamtemissionen — Scopes 1 und 2"
  },
  " tCO₂e (partiel)": {
    "en": " tCO₂e (partial)",
    "de": " tCO₂e (teilweise)"
  },
  "Non calculé": {
    "en": "Not calculated",
    "de": "Nicht berechnet"
  },
  "Émissions directes (scope 1)": {
    "en": "Direct emissions (scope 1)",
    "de": "Direkte Emissionen (Scope 1)"
  },
  "Combustibles, véhicules et autres émissions directes": {
    "en": "Fuels, vehicles and other direct emissions",
    "de": "Brennstoffe, Fahrzeuge und weitere direkte Emissionen"
  },
  "Énergie achetée (scope 2)": {
    "en": "Purchased energy (scope 2)",
    "de": "Bezogene Energie (Scope 2)"
  },
  "Émissions liées à l’énergie achetée": {
    "en": "Emissions from purchased energy",
    "de": "Emissionen aus bezogener Energie"
  },
  "Énergie consommée": {
    "en": "Energy consumed",
    "de": "Energieverbrauch"
  },
  "Consommation totale déclarée": {
    "en": "Total declared consumption",
    "de": "Angegebener Gesamtverbrauch"
  },
  "Électricité": {
    "en": "Electricity",
    "de": "Strom"
  },
  "Combustibles": {
    "en": "Fuels",
    "de": "Brennstoffe"
  },
  "Autres énergies achetées": {
    "en": "Other purchased energy",
    "de": "Sonstige bezogene Energie"
  },
  "Total énergie": {
    "en": "Total energy",
    "de": "Energie gesamt"
  },
  "Non disponible": {
    "en": "Not available",
    "de": "Nicht verfügbar"
  },
  "N/D": {
    "en": "N/A",
    "de": "k. A."
  },
  "Total énergétique des sources déclarées : ": {
    "en": "Total energy from declared sources: ",
    "de": "Gesamtenergie der angegebenen Quellen: "
  },
  "Total énergétique incomplet : ": {
    "en": "Incomplete energy total: ",
    "de": "Unvollständige Energiesumme: "
  },
  " MWh pour les lignes renseignées seulement.": {
    "en": " MWh for completed rows only.",
    "de": " MWh nur für ausgefüllte Zeilen."
  },
  "inconnue / non justifiée": {
    "en": "unknown / unsupported",
    "de": "unbekannt / nicht belegt"
  },
  "Le rapport payant ne couvre pas encore le gaz, les carburants, le fioul ou le bois. Gardez toutes vos consommations dans le CSV gratuit.": {
    "en": "The paid report does not yet cover gas, motor fuels, heating oil or wood. Keep all your consumption data in the free CSV.",
    "de": "Der kostenpflichtige Bericht deckt Gas, Kraftstoffe, Heizöl und Holz noch nicht ab. Behalten Sie alle Verbrauchsdaten in der kostenlosen CSV-Datei."
  },
  "Pour 2025, le périmètre du facteur électrique reste à confirmer. Seule la simulation est disponible. Conservez le CSV gratuit.": {
    "en": "For 2025, the scope of the electricity factor still needs confirmation. Only the simulation is available. Keep the free CSV.",
    "de": "Für 2025 muss der Geltungsbereich des Stromfaktors noch bestätigt werden. Nur die Simulation ist verfügbar. Bewahren Sie die kostenlose CSV-Datei auf."
  },
  "Aucun facteur électrique validé pour cet exercice. La simulation utilise une référence historique. Conservez le CSV gratuit.": {
    "en": "No electricity factor has been approved for this year. The simulation uses a historical reference. Keep the free CSV.",
    "de": "Für dieses Jahr ist kein Stromfaktor freigegeben. Die Simulation nutzt einen historischen Wert. Bewahren Sie die kostenlose CSV-Datei auf."
  },
  "La référence électrique correspond à votre exercice. La vente reste fermée en attendant la validation de la méthode. Conservez le CSV gratuit.": {
    "en": "The electricity reference matches your reporting year. Sales remain closed pending method approval. Keep the free CSV.",
    "de": "Die Stromreferenz passt zu Ihrem Berichtsjahr. Der Verkauf bleibt bis zur Freigabe der Methode geschlossen. Bewahren Sie die kostenlose CSV-Datei auf."
  },
  "La référence électrique a changé et doit être vérifiée avant tout achat. Conservez le CSV gratuit.": {
    "en": "The electricity reference has changed and needs to be checked before purchase. Keep the free CSV.",
    "de": "Die Stromreferenz hat sich geändert und muss vor dem Kauf geprüft werden. Bewahren Sie die kostenlose CSV-Datei auf."
  },
  "Vérifiez les données et les sources signalées avant tout achat. Conservez le CSV gratuit.": {
    "en": "Check the flagged data and sources before purchasing. Keep the free CSV.",
    "de": "Prüfen Sie vor dem Kauf die markierten Daten und Quellen. Bewahren Sie die kostenlose CSV-Datei auf."
  },
  "Périmètre géographique à confirmer.": {
    "en": "Geographical boundary to confirm.",
    "de": "Geografische Grenze bestätigen."
  },
  "Exercice calendaire complet requis pour la première version commerciale envisagée.": {
    "en": "A full calendar year is required for the proposed initial commercial release.",
    "de": "Für die geplante erste Verkaufsversion ist ein volles Kalenderjahr erforderlich."
  },
  "Consommation totale ou émissions incomplètes.": {
    "en": "Total consumption or emissions incomplete.",
    "de": "Gesamtverbrauch oder Emissionen unvollständig."
  },
  "Sources exclues à clarifier.": {
    "en": "Excluded sources need clarification.",
    "de": "Ausgeschlossene Quellen klären."
  },
  "Une source nécessite une méthode complémentaire.": {
    "en": "A source requires an additional method.",
    "de": "Eine Quelle erfordert eine zusätzliche Methode."
  },
  "Aucune activité documentée ; vérifier les zéros.": {
    "en": "No documented activity; check zeros.",
    "de": "Keine dokumentierte Aktivität; Nullwerte prüfen."
  },
  "Consommations à documenter.": {
    "en": "Consumption requires documentation.",
    "de": "Verbrauch dokumentieren."
  },
  "première publication": {
    "en": "first disclosure",
    "de": "Erstveröffentlichung"
  },
  "données précédentes déclarées, conservées avec ce calcul": {
    "en": "prior data declared and retained with this calculation",
    "de": "Vorjahresdaten angegeben und mit dieser Berechnung gespeichert"
  },
  "historique non fourni": {
    "en": "prior data unavailable",
    "de": "Vorjahresdaten fehlen"
  },
  "Première publication": {
    "en": "First disclosure",
    "de": "Erstveröffentlichung"
  },
  "Pour un dossier mixte, isolez les sites de France continentale et précisez le périmètre ci-dessous. Si les consommations sont indissociables, demandez des relevés par site avant de continuer.": {
    "en": "For a mixed portfolio, separate the mainland French sites and specify the boundary below. If you cannot separate consumption, request meter readings for each site before continuing.",
    "de": "Erfassen Sie nur Standorte auf dem französischen Festland und geben Sie unten die Bilanzgrenze an. Lässt sich der Verbrauch nicht trennen, fordern Sie zunächst Messwerte je Standort an."
  },
  "La méthode de calcul de l’électricité a changé. Avant de comparer le scope 2, recalculez les deux exercices avec une méthode commune. Pour suivre votre consommation, comparez les kWh à périmètre constant.": {
    "en": "The electricity calculation method has changed. Recalculate both years using the same method before comparing Scope 2. To track consumption, compare kWh within the same boundary.",
    "de": "Die Berechnungsmethode für Strom hat sich geändert. Berechnen Sie beide Jahre nach derselben Methode, bevor Sie Scope 2 vergleichen. Vergleichen Sie den Verbrauch in kWh bei gleicher Bilanzgrenze."
  },
  "Cet exercice est incomplet. Pour comparer deux années, utilisez deux exercices complets couvrant le même périmètre.": {
    "en": "This period covers only part of the year. For an annual comparison, use two full years with the same boundary.",
    "de": "Dieser Zeitraum umfasst nur einen Teil des Jahres. Vergleichen Sie zwei vollständige Jahre mit derselben Bilanzgrenze."
  },
  "Le facteur électrique correspond à une autre année. Vérifiez le facteur de chaque exercice avant de comparer le scope 2.": {
    "en": "The electricity factor is from another year. Check the factor for each year before comparing Scope 2.",
    "de": "Der Stromfaktor stammt aus einem anderen Jahr. Prüfen Sie vor dem Vergleich von Scope 2 den Faktor für jedes Jahr."
  },
  "Comparabilité déclarée": {
    "en": "Comparability declared",
    "de": "Vergleichbarkeit angegeben"
  },
  "Historique indisponible": {
    "en": "Prior data unavailable",
    "de": "Vorjahresdaten fehlen"
  },
  "Comparabilité non établie": {
    "en": "Comparability not established",
    "de": "Vergleichbarkeit ungeklärt"
  },
  "Informations renseignées au format attendu.": {
    "en": "Information entered in the expected format.",
    "de": "Angaben im erwarteten Format."
  },
  "Renseignez le nom, les 9 chiffres du SIREN et le déclarant.": {
    "en": "Enter the name, nine-digit SIREN and declarant.",
    "de": "Name, neunstellige SIREN und erklärende Person angeben."
  },
  "Vérification en cours…": {
    "en": "Checking…",
    "de": "Prüfung läuft…"
  },
  "Tester la commande (sans paiement)": {
    "en": "Test order (no payment)",
    "de": "Bestellung testen (ohne Zahlung)"
  },
  "À préciser": {
    "en": "To be specified",
    "de": "Noch anzugeben"
  },
  "Je saisis la quantité": {
    "en": "I enter the quantity",
    "de": "Ich gebe die Menge ein"
  },
  "Ce poste ne me concerne pas": {
    "en": "This source does not apply",
    "de": "Diese Quelle betrifft mich nicht"
  },
  "Quantité inconnue": {
    "en": "Quantity unknown",
    "de": "Menge unbekannt"
  },
  "Quantité sur l’exercice": {
    "en": "Quantity for the reporting year",
    "de": "Menge im Berichtsjahr"
  },
  "Retirer ce relevé": {
    "en": "Remove this reading",
    "de": "Messwert entfernen"
  },
  "Uniquement gaz fluorés PURS figurant dans la liste. La quantité correspond à la masse réellement émise, jamais à la charge totale de l’équipement. Les mélanges et gaz non listés ne sont pas couverts.": {
    "en": "Only listed PURE fluorinated gases. Enter the mass actually emitted, never the equipment's full charge. Mixtures and unlisted gases are not covered.",
    "de": "Nur aufgeführte REINE fluorierte Gase. Tatsächlich emittierte Masse angeben, nie die gesamte Füllmenge. Gemische und nicht gelistete Gase sind nicht abgedeckt."
  },
  "Unité indiquée sur votre facture": {
    "en": "Unit shown on your bill",
    "de": "Einheit auf Ihrer Rechnung"
  },
  "kWh PCS (facture de gaz habituelle)": {
    "en": "kWh GCV (usual gas bill)",
    "de": "kWh Hs (übliche Gasrechnung)"
  },
  "kWh PCI (seulement si indiqué)": {
    "en": "kWh NCV (only if specified)",
    "de": "kWh Hi (nur falls angegeben)"
  },
  "Combustible (simulation historique)": {
    "en": "Fuel (historical simulation)",
    "de": "Brennstoff (historische Simulation)"
  },
  "Fioul domestique": {
    "en": "Heating oil",
    "de": "Heizöl"
  },
  "Butane — kWh PCI": {
    "en": "Butane — kWh NCV",
    "de": "Butan — kWh Hi"
  },
  "Propane — kWh PCI": {
    "en": "Propane — kWh NCV",
    "de": "Propan — kWh Hi"
  },
  "Bois pur (bûches, granulés, plaquettes) — commerce / tertiaire": {
    "en": "Pure wood (logs, pellets, chips) — commercial / services",
    "de": "Reines Holz (Scheite, Pellets, Hackschnitzel) — Handel / Dienstleistungen"
  },
  "Bois pur (bûches, granulés, plaquettes) — industrie / construction": {
    "en": "Pure wood (logs, pellets, chips) — industry / construction",
    "de": "Reines Holz (Scheite, Pellets, Hackschnitzel) — Industrie / Bau"
  },
  "Pour le fioul, choisissez litres ou kWh PCI. Les autres combustibles demandent une énergie PCI documentée. Facteurs historiques non approuvés pour la vente. Si votre combustible n’est pas dans la liste, choisissez « Quantité inconnue » pour cette source ; ne pas le remplacer par un combustible de cette liste. Pour le bois, ces estimations GIEC concernent seulement le bois pur non traité et la combustion fixe du secteur indiqué. Les mélanges et autres usages restent exclus.": {
    "en": "For heating oil choose litres or kWh NCV. Other fuels require documented NCV energy. Historical factors not approved for sale. If your fuel is not listed, choose “Quantity unknown”; do not substitute another fuel. IPCC wood estimates cover only pure untreated wood and stationary combustion in the stated sector. Mixtures and other uses are excluded.",
    "de": "Bei Heizöl Liter oder kWh Hi wählen. Andere Brennstoffe erfordern dokumentierte Hi-Energie. Historische Faktoren nicht für den Verkauf freigegeben. Nicht gelistete Brennstoffe als „Menge unbekannt“ markieren, nicht ersetzen. IPCC-Holzschätzungen gelten nur für reines unbehandeltes Holz und stationäre Verbrennung im genannten Sektor. Gemische und andere Nutzungen sind ausgeschlossen."
  },
  "Gaz fluoré pur": {
    "en": "Pure fluorinated gas",
    "de": "Reines fluoriertes Gas"
  },
  "Unité de votre relevé de fioul": {
    "en": "Unit of heating oil reading",
    "de": "Einheit Ihres Heizölbelegs"
  },
  "Litres (L)": {
    "en": "Litres (L)",
    "de": "Liter (L)"
  },
  "kWh PCI": {
    "en": "kWh NCV",
    "de": "kWh Hi"
  },
  "kWh PCS": {
    "en": "kWh GCV",
    "de": "kWh Hs"
  },
  "Production photovoltaïque totale (kWh)": {
    "en": "Total solar generation (kWh)",
    "de": "Gesamte Solarstromerzeugung (kWh)"
  },
  "Électricité injectée / vendue (kWh)": {
    "en": "Electricity exported / sold (kWh)",
    "de": "Eingespeister / verkaufter Strom (kWh)"
  },
  "Cas couvert uniquement : panneaux exploités par l’entreprise, relevés concordants, sans stockage ni allocation complexe. Production = autoconsommation + injection. Pour l’électricité achetée, saisir le prélèvement brut du réseau, jamais la consommation totale du bâtiment ni un solde net des injections. Toute autre autoproduction doit être signalée dans les exclusions.": {
    "en": "Only company-operated panels with consistent readings, no storage or complex allocation. Generation = self-consumption + exports. For purchased electricity, enter gross grid imports, never total building consumption or net exports. Report other own generation under exclusions.",
    "de": "Nur betriebseigene Anlagen mit stimmigen Messwerten, ohne Speicher oder komplexe Zuordnung. Erzeugung = Eigenverbrauch + Einspeisung. Bei bezogenem Strom Bruttobezug aus dem Netz angeben, nie Gebäudegesamtverbrauch oder Nettowert. Andere Eigenerzeugung unter Ausschlüssen angeben."
  },
  "Énergie estimée :": {
    "en": "Estimated energy:",
    "de": "Geschätzte Energie:"
  },
  "kWh PCI, d’après la conversion générique ADEME.": {
    "en": "kWh NCV, using generic ADEME conversion.",
    "de": "kWh Hi nach allgemeiner ADEME-Umrechnung."
  },
  "kWh PCI (conversion générique ADEME, non spécifique au mélange de carburant).": {
    "en": "kWh NCV (generic ADEME conversion, not fuel-blend specific).",
    "de": "kWh Hi (allgemeine ADEME-Umrechnung, nicht mischungsspezifisch)."
  },
  "Je connais les kWh PCI exacts (facultatif)": {
    "en": "I know the exact kWh NCV (optional)",
    "de": "Ich kenne die genauen kWh Hi (optional)"
  },
  "Énergie en kWh PCI": {
    "en": "Energy in kWh NCV",
    "de": "Energie in kWh Hi"
  },
  "Détails du relevé : origine du chiffre et part renouvelable (facultatif)": {
    "en": "Reading details: data source and renewable share (optional)",
    "de": "Messwertdetails: Datenquelle und erneuerbarer Anteil (optional)"
  },
  "D’où vient votre chiffre ?": {
    "en": "Where does your figure come from?",
    "de": "Woher stammt Ihr Wert?"
  },
  "Je connais le chiffre, sans justificatif": {
    "en": "I know the figure, without evidence",
    "de": "Ich kenne den Wert, ohne Nachweis"
  },
  "D’après mes factures ou relevés": {
    "en": "From my invoices or readings",
    "de": "Aus Rechnungen oder Messwerten"
  },
  "C’est une estimation": {
    "en": "It is an estimate",
    "de": "Es ist eine Schätzung"
  },
  "Part d’énergie renouvelable (facultatif, en %)": {
    "en": "Renewable energy share (optional, %)",
    "de": "Anteil erneuerbarer Energie (optional, %)"
  },
  "Indiquez le pourcentage inscrit sur la facture ou le contrat. Exemple : 30 pour 30 %. Sinon, laissez vide.": {
    "en": "Enter the percentage on the invoice or contract. Example: 30 for 30%. Otherwise leave blank.",
    "de": "Prozentsatz aus Rechnung oder Vertrag angeben. Beispiel: 30 für 30 %. Sonst leer lassen."
  },
  "Saisissez un pourcentage entre 0 et 100.": {
    "en": "Enter a percentage from 0 to 100.",
    "de": "Prozentwert von 0 bis 100 eingeben."
  },
  "Ajouter une référence de facture (facultatif)": {
    "en": "Add invoice reference (optional)",
    "de": "Rechnungsreferenz hinzufügen (optional)"
  },
  "Référence du justificatif": {
    "en": "Evidence reference",
    "de": "Belegreferenz"
  },
  "Ce relevé est déjà utilisé. Regroupez les quantités ou indiquez une référence différente.": {
    "en": "This reading is already used. Combine quantities or enter a different reference.",
    "de": "Messwert bereits verwendet. Mengen zusammenfassen oder andere Referenz eingeben."
  },
  "Un seul total annuel suffit. Plusieurs lignes servent uniquement à des relevés distincts.": {
    "en": "One annual total is enough. Multiple rows are only for distinct readings.",
    "de": "Eine Jahressumme reicht. Mehrere Zeilen nur für getrennte Messwerte."
  },
  "Ajouter un autre site ou relevé (facultatif)": {
    "en": "Add another site or reading (optional)",
    "de": "Weiteren Standort oder Messwert hinzufügen (optional)"
  },
  "Ne comptez pas deux fois la même facture. Vous pouvez aussi additionner tous vos relevés sur une seule ligne.": {
    "en": "Do not count the same invoice twice. You can combine all readings in one row.",
    "de": "Rechnung nicht doppelt zählen. Alle Messwerte können in einer Zeile addiert werden."
  },
  "Renseignez le réseau de chaleur dans la rubrique ci-dessous.": {
    "en": "Enter the heat network in the section below.",
    "de": "Wärmenetz im Abschnitt unten angeben."
  },
  "Renseignez vos émissions documentées dans la rubrique ci-dessous.": {
    "en": "Enter documented emissions in the section below.",
    "de": "Dokumentierte Emissionen im Abschnitt unten angeben."
  },
  "Simulation gratuite · aucune commande": {
    "en": "Free simulation · no order",
    "de": "Kostenlose Simulation · keine Bestellung"
  },
  "Calculer gratuitement mon bilan carbone": {
    "en": "Calculate my carbon assessment for free",
    "de": "CO₂-Bilanz kostenlos berechnen"
  },
  "Prenez vos factures ou relevés de l’année choisie. Vous saisissez des kWh ou des litres, pas des montants en euros. Un seul total annuel par énergie suffit. Aucun document à envoyer, aucun compte ni paiement.": {
    "en": "Use bills or readings for the selected year. Enter kWh or litres, not euro amounts. One annual total per energy source is enough. No documents, account or payment required.",
    "de": "Nutzen Sie Rechnungen oder Messwerte des gewählten Jahres. kWh oder Liter eingeben, keine Eurobeträge. Eine Jahressumme je Energiequelle genügt. Kein Dokumentversand, Konto oder Zahlung."
  },
  "Résultat de démonstration : facteurs en validation, aucun justificatif commercial délivré.": {
    "en": "Demonstration result: factors under review, no commercial document issued.",
    "de": "Demonstrationsergebnis: Faktoren in Prüfung, kein kommerzielles Dokument."
  },
  "Progression de la simulation": {
    "en": "Simulation progress",
    "de": "Fortschritt der Simulation"
  },
  "Votre entreprise": {
    "en": "Your company",
    "de": "Ihr Unternehmen"
  },
  "Entreprise (facultatif)": {
    "en": "Company (optional)",
    "de": "Unternehmen (optional)"
  },
  "Année du bilan": {
    "en": "Reporting year",
    "de": "Berichtsjahr"
  },
  "Le nom de l’entreprise et le SIREN seront nécessaires uniquement pour commander le PDF. Vous pouvez simuler sans vous identifier.": {
    "en": "Company name and SIREN will only be needed to order the PDF. You can simulate without identification.",
    "de": "Unternehmensname und SIREN werden erst für die PDF-Bestellung benötigt. Simulation ohne Identifikation möglich."
  },
  "Modifier les dates de l’exercice (si nécessaire)": {
    "en": "Change reporting dates (if needed)",
    "de": "Berichtszeitraum ändern (falls nötig)"
  },
  "Début de la période": {
    "en": "Period start",
    "de": "Beginn des Zeitraums"
  },
  "Fin de la période": {
    "en": "Period end",
    "de": "Ende des Zeitraums"
  },
  "Les sites que je déclare sont en France continentale (hors Corse et outre-mer).": {
    "en": "The sites I report are in mainland France (excluding Corsica and overseas territories).",
    "de": "Meine angegebenen Standorte liegen auf dem französischen Festland (ohne Korsika und Überseegebiete)."
  },
  "Quel périmètre souhaitez-vous couvrir ?": {
    "en": "Which boundary do you want to cover?",
    "de": "Welche Bilanzgrenze möchten Sie abdecken?"
  },
  "Toute mon entreprise": {
    "en": "My entire company",
    "de": "Mein gesamtes Unternehmen"
  },
  "Tous les sites, activités et véhicules concernés.": {
    "en": "All relevant sites, activities and vehicles.",
    "de": "Alle betroffenen Standorte, Aktivitäten und Fahrzeuge."
  },
  "Un site ou une partie de mon entreprise": {
    "en": "One site or part of my company",
    "de": "Ein Standort oder Teil meines Unternehmens"
  },
  "Par exemple : un établissement ou une agence.": {
    "en": "For example: a facility or branch.",
    "de": "Zum Beispiel ein Betrieb oder eine Niederlassung."
  },
  "Précisez le périmètre": {
    "en": "Specify the boundary",
    "de": "Bilanzgrenze angeben"
  },
  "Continuer vers mes consommations": {
    "en": "Continue to consumption",
    "de": "Weiter zum Verbrauch"
  },
  "Sources d’énergie et d’émissions": {
    "en": "Energy and emission sources",
    "de": "Energie- und Emissionsquellen"
  },
  "Commencez par l’électricité, puis ajoutez seulement les énergies que vous utilisez. Si vous utilisez une énergie mais n’avez pas le chiffre, choisissez « Quantité inconnue ». Le résultat sera partiel, pas zéro.": {
    "en": "Start with electricity, then add only energy sources you use. If you use a source but do not know its quantity, choose “Quantity unknown”. The result will be partial, not zero.",
    "de": "Beginnen Sie mit Strom und ergänzen Sie nur verwendete Energiequellen. Wenn die Menge fehlt, wählen Sie „Menge unbekannt“. Das Ergebnis ist dann teilweise, nicht null."
  },
  "Que compte ce diagnostic, et que laisse-t-il de côté ?": {
    "en": "What does this diagnostic include and exclude?",
    "de": "Was umfasst diese Diagnose und was nicht?"
  },
  "On compte notamment les combustibles de vos locaux, les carburants des véhicules de l’entreprise et l’énergie achetée (scopes 1 et 2). Les achats de biens et services ou les livraisons faites par un transporteur externe relèvent en général du scope 3 : ils ne sont pas inclus.": {
    "en": "Includes building fuels, company vehicle fuels and purchased energy (scopes 1 and 2). Goods, services and deliveries by external carriers generally fall under scope 3 and are excluded.",
    "de": "Erfasst werden unter anderem Gebäudebrennstoffe, Firmenfahrzeuge und bezogene Energie (Scopes 1 und 2). Güter, Dienstleistungen und Lieferungen externer Frachtführer gehören meist zu Scope 3 und sind ausgeschlossen."
  },
  "Autres situations (si concerné)": {
    "en": "Other situations (if applicable)",
    "de": "Weitere Situationen (falls zutreffend)"
  },
  "Fuites de climatisation, chaleur achetée, panneaux solaires ou émissions industrielles. Ouvrez uniquement si votre entreprise est concernée.": {
    "en": "Air conditioning leaks, purchased heat, solar panels or industrial emissions. Open only if applicable.",
    "de": "Kältemittelleckagen, bezogene Wärme, Solaranlagen oder Industrieemissionen. Nur bei Relevanz öffnen."
  },
  "Avez-vous d’autres sources d’énergie ou d’émissions ?": {
    "en": "Do you have other energy or emission sources?",
    "de": "Haben Sie weitere Energie- oder Emissionsquellen?"
  },
  "Sources non renseignées (": {
    "en": "Unspecified sources (",
    "de": "Nicht angegebene Quellen ("
  },
  "Si vous avez renseigné toutes vos sources, confirmez-le ici. Sinon, vous pouvez obtenir une estimation partielle.": {
    "en": "Confirm here if you have entered all sources. Otherwise, you can obtain a partial estimate.",
    "de": "Bestätigen Sie hier, wenn alle Quellen erfasst sind. Sonst ist eine Teilschätzung möglich."
  },
  "Les autres sources ne concernent pas mon entreprise": {
    "en": "Other sources do not apply to my company",
    "de": "Weitere Quellen betreffen mein Unternehmen nicht"
  },
  "Je ne sais pas — obtenir une estimation partielle": {
    "en": "I do not know — get a partial estimate",
    "de": "Ich weiß es nicht — Teilschätzung erhalten"
  },
  "Une activité ou une énergie non prise en compte ?": {
    "en": "Any activity or energy not covered?",
    "de": "Nicht erfasste Tätigkeit oder Energie?"
  },
  "Précisez ce qui manque (facultatif)": {
    "en": "Specify what is missing (optional)",
    "de": "Fehlende Angaben ergänzen (optional)"
  },
  "Chaleur, vapeur et froid achetés": {
    "en": "Purchased heat, steam and cooling",
    "de": "Bezogene Wärme, Dampf und Kälte"
  },
  "Saisissez les consommations livrées et documentées. Le facteur d’émission du réseau reste à qualifier : le scope 2 et le total des émissions seront indisponibles, jamais supposés nuls. Ne pas saisir la chaleur produite sur place ni le taux combiné renouvelable et récupération.": {
    "en": "Enter documented delivered consumption. The network factor is still under review: scope 2 and total emissions will be unavailable, never assumed zero. Do not enter on-site heat generation or combined renewable and recovered energy rates.",
    "de": "Dokumentierten gelieferten Verbrauch eingeben. Netzfaktor noch in Prüfung: Scope 2 und Gesamtemissionen sind nicht verfügbar, nie als null angenommen. Keine vor Ort erzeugte Wärme oder kombinierte Erneuerbaren-/Rückgewinnungsquote angeben."
  },
  "Énergie achetée": {
    "en": "Purchased energy",
    "de": "Bezogene Energie"
  },
  "Chaleur": {
    "en": "Heat",
    "de": "Wärme"
  },
  "Vapeur": {
    "en": "Steam",
    "de": "Dampf"
  },
  "Froid": {
    "en": "Cooling",
    "de": "Kälte"
  },
  "Réseau ou fournisseur": {
    "en": "Network or supplier",
    "de": "Netz oder Lieferant"
  },
  "Énergie livrée (kWh)": {
    "en": "Delivered energy (kWh)",
    "de": "Gelieferte Energie (kWh)"
  },
  "Énergie renouvelable documentée (kWh, facultatif)": {
    "en": "Documented renewable energy (kWh, optional)",
    "de": "Dokumentierte erneuerbare Energie (kWh, optional)"
  },
  "Laissez vide si inconnue. Elle ne peut pas dépasser les kWh livrés.": {
    "en": "Leave blank if unknown. It cannot exceed delivered kWh.",
    "de": "Leer lassen, falls unbekannt. Darf gelieferte kWh nicht übersteigen."
  },
  "La part renouvelable dépasse la consommation totale de chaleur.": {
    "en": "Renewable energy exceeds total heat consumption.",
    "de": "Erneuerbarer Anteil übersteigt den gesamten Wärmeverbrauch."
  },
  "Référence du relevé ou de la facture": {
    "en": "Reading or invoice reference",
    "de": "Messwert- oder Rechnungsreferenz"
  },
  "Supprimer": {
    "en": "Remove",
    "de": "Entfernen"
  },
  "Ajouter une énergie thermique achetée": {
    "en": "Add purchased thermal energy",
    "de": "Bezogene thermische Energie hinzufügen"
  },
  "Émissions des procédés": {
    "en": "Process emissions",
    "de": "Prozessemissionen"
  },
  "Réservé aux entreprises disposant d’un calcul documenté des émissions directes de leurs procédés, hors combustion, fuites et CO₂ biogénique. Saisir des émissions brutes, sans compensation ni émissions évitées. Sans chiffre justifié, le Scope 1 restera incomplet.": {
    "en": "For companies with documented direct process emissions, excluding combustion, leaks and biogenic CO₂. Enter gross emissions, without offsets or avoided emissions. Without evidence, scope 1 remains incomplete.",
    "de": "Für Unternehmen mit dokumentierten direkten Prozessemissionen, ohne Verbrennung, Leckagen und biogenes CO₂. Bruttoemissionen ohne Kompensation oder vermiedene Emissionen eingeben. Ohne Nachweis bleibt Scope 1 unvollständig."
  },
  "Procédé concerné": {
    "en": "Relevant process",
    "de": "Betroffener Prozess"
  },
  "Émissions brutes directes (tCO₂e)": {
    "en": "Gross direct emissions (tCO₂e)",
    "de": "Direkte Bruttoemissionen (tCO₂e)"
  },
  "Méthode de calcul ou mesure": {
    "en": "Calculation or measurement method",
    "de": "Berechnungs- oder Messmethode"
  },
  "Référence des PRG utilisés": {
    "en": "Reference for GWP values used",
    "de": "Referenz der verwendeten GWP-Werte"
  },
  "Référence du document source": {
    "en": "Source document reference",
    "de": "Quelldokumentreferenz"
  },
  "Je confirme le même exercice et périmètre, sans double comptage avec les autres postes, sans CO₂ biogénique ni compensation.": {
    "en": "I confirm the same year and boundary, no double counting, biogenic CO₂ or offsets.",
    "de": "Ich bestätige dasselbe Jahr und dieselbe Bilanzgrenze, ohne Doppelzählung, biogenes CO₂ oder Kompensation."
  },
  "Ajouter un procédé documenté": {
    "en": "Add a documented process",
    "de": "Dokumentierten Prozess hinzufügen"
  },
  "Résultats de l’année précédente": {
    "en": "Prior-year results",
    "de": "Vorjahresergebnisse"
  },
  "Avez-vous déjà publié ces indicateurs ?": {
    "en": "Have you published these metrics before?",
    "de": "Haben Sie diese Kennzahlen bereits veröffentlicht?"
  },
  "Je ne sais pas / je n’ai pas les résultats": {
    "en": "I do not know / I do not have the results",
    "de": "Ich weiß es nicht / mir fehlen die Ergebnisse"
  },
  "Non, c’est ma première publication": {
    "en": "No, this is my first disclosure",
    "de": "Nein, dies ist meine Erstveröffentlichung"
  },
  "Oui, je dispose de résultats précédents": {
    "en": "Yes, I have prior results",
    "de": "Ja, ich habe frühere Ergebnisse"
  },
  "Saisissez les résultats de": {
    "en": "Enter the results for",
    "de": "Geben Sie die Ergebnisse für"
  },
  "que vous connaissez. Laissez vide si indisponible. Aucun ancien PDF à transmettre.": {
    "en": "that you know. Leave blank if unavailable. No old PDF required.",
    "de": "ein, soweit bekannt. Sonst leer lassen. Kein früheres PDF erforderlich."
  },
  "Première publication de cet indicateur": {
    "en": "First disclosure of this metric",
    "de": "Erstveröffentlichung dieser Kennzahl"
  },
  "Autres indicateurs énergétiques (si déjà publiés)": {
    "en": "Other energy metrics (if previously disclosed)",
    "de": "Weitere Energiekennzahlen (falls bereits veröffentlicht)"
  },
  "Je confirme que le périmètre et la méthode sont identiques. Les écarts repérés par le simulateur resteront signalés.": {
    "en": "I confirm that the boundary and method are the same. The simulator will still flag any differences it detects.",
    "de": "Ich bestätige, dass Bilanzgrenze und Methode gleich sind. Erkannte Unterschiede werden weiterhin angezeigt."
  },
  "Je confirme mes réponses. Le résultat est une estimation, pas un audit.": {
    "en": "I confirm my answers. The result is an estimate, not an audit.",
    "de": "Ich bestätige meine Angaben. Das Ergebnis ist eine Schätzung, kein Audit."
  },
  "Retour": {
    "en": "Back",
    "de": "Zurück"
  },
  "Calculer ma simulation gratuite": {
    "en": "Calculate my free simulation",
    "de": "Kostenlose Simulation berechnen"
  },
  "Simulation indicative · non commercialisable": {
    "en": "Indicative simulation · not for sale",
    "de": "Unverbindliche Simulation · nicht verkäuflich"
  },
  "Votre diagnostic carbone gratuit": {
    "en": "Your free carbon diagnostic",
    "de": "Ihre kostenlose CO₂-Diagnose"
  },
  "Indicateurs énergie et émissions — rubrique B3 · du": {
    "en": "Energy and emissions metrics — B3 · from",
    "de": "Energie- und Emissionskennzahlen — B3 · von"
  },
  "au": {
    "en": "to",
    "de": "bis"
  },
  "Les résultats portent sur vos réponses. Les facteurs restent en validation ; aucun bilan commercial n’est délivré dans cet aperçu.": {
    "en": "Results reflect your answers. Factors remain under review; no commercial assessment is issued in this preview.",
    "de": "Ergebnisse basieren auf Ihren Angaben. Faktoren in Prüfung; keine kommerzielle Bilanz in dieser Vorschau."
  },
  "Aucun facteur électrique du millésime demandé n’est validé dans ce prototype. Le résultat électrique utilise uniquement la référence historique de 2023 à titre de démonstration, pas un facteur de l’exercice sélectionné.": {
    "en": "No electricity factor for the requested year is validated in this prototype. The result uses the 2023 historical reference for demonstration only, not a factor for the selected year.",
    "de": "Kein Stromfaktor des gewählten Jahres ist in diesem Prototyp validiert. Das Ergebnis nutzt nur den historischen Referenzwert 2023 zur Demonstration, nicht den Faktor des Berichtsjahres."
  },
  "Sous-total calculé :": {
    "en": "Calculated subtotal:",
    "de": "Berechnete Zwischensumme:"
  },
  "tCO₂e. Ce n’est pas le total de votre entreprise.": {
    "en": "tCO₂e. This is not your company's total.",
    "de": "tCO₂e. Dies ist nicht die Gesamtsumme Ihres Unternehmens."
  },
  "Exercice": {
    "en": "Reporting year",
    "de": "Berichtsjahr"
  },
  "· Scope 3 non calculé": {
    "en": "· Scope 3 not calculated",
    "de": "· Scope 3 nicht berechnet"
  },
  "Pourquoi le résultat est-il partiel ?": {
    "en": "Why is the result partial?",
    "de": "Warum ist das Ergebnis unvollständig?"
  },
  "Les postes ci-dessous ne sont pas inclus dans le calcul. Pour chacun, indiquez une quantité si vous la connaissez, ou sélectionnez « Ce poste ne me concerne pas » s’il ne s’applique pas. Si vous ne connaissez pas la quantité, laissez « Quantité inconnue ».": {
    "en": "The sources below are excluded from the calculation. Enter known quantities or select “This source does not apply”. If the quantity is unknown, leave “Quantity unknown”.",
    "de": "Die folgenden Quellen sind nicht enthalten. Bekannte Mengen eingeben oder „Diese Quelle betrifft mich nicht“ wählen. Unbekannte Mengen als „Menge unbekannt“ belassen."
  },
  "Vérifier :": {
    "en": "Review:",
    "de": "Prüfen:"
  },
  "Votre consommation de chaleur ou de froid est comptée dans l’énergie. Faute de facteur d’émission validé pour le réseau, les émissions correspondantes ne sont pas calculées.": {
    "en": "Your heat or cooling consumption counts towards energy. Without a validated network emission factor, related emissions are not calculated.",
    "de": "Wärme- oder Kälteverbrauch zählt zur Energie. Ohne validierten Netzfaktor werden entsprechende Emissionen nicht berechnet."
  },
  "Les activités que vous avez exclues ne sont pas incluses dans les totaux.": {
    "en": "Excluded activities are not included in totals.",
    "de": "Ausgeschlossene Tätigkeiten sind nicht in den Summen enthalten."
  },
  "Comment l’électricité 2025 est-elle calculée ?": {
    "en": "How is 2025 electricity calculated?",
    "de": "Wie wird Strom 2025 berechnet?"
  },
  "On multiplie vos kWh par la moyenne française publiée par RTE : 20 g de CO₂e par kWh.": {
    "en": "Your kWh are multiplied by RTE's published French average: 20 g CO₂e per kWh.",
    "de": "Ihre kWh werden mit dem von RTE veröffentlichten französischen Mittelwert multipliziert: 20 g CO₂e je kWh."
  },
  "pour l’électricité déclarée.": {
    "en": "for declared electricity.",
    "de": "für den angegebenen Strom."
  },
  "Source et limite de cette estimation": {
    "en": "Source and limitation of this estimate",
    "de": "Quelle und Grenze dieser Schätzung"
  },
  "Source :": {
    "en": "Source:",
    "de": "Quelle:"
  },
  "Bilan électrique 2025 de RTE": {
    "en": "RTE 2025 electricity review",
    "de": "RTE-Strombilanz 2025"
  },
  ". Cette moyenne annuelle de consommation tient compte des échanges d’électricité avec les autres pays. RTE inclut la Corse dans la consommation brute du bilan et l’exclut de sa série horaire continentale. Nous devons encore confirmer le périmètre de la moyenne annuelle. La méthode diffère de celle des facteurs ADEME historiques. Une variation des émissions ne prouve donc pas une économie d’énergie. Son usage dans le rapport payant reste à valider.": {
    "en": ". This annual consumption average includes electricity exchanges with other countries. RTE includes Corsica in the gross consumption total and excludes it from its hourly mainland series. We still need to confirm the scope of the annual average. The method differs from that used for historical ADEME factors. A change in emissions alone does not prove energy savings. Use in paid reports remains under review.",
    "de": ". Der Jahresverbrauchsmittelwert berücksichtigt Stromhandel mit anderen Ländern. RTE berücksichtigt Korsika beim Bruttostromverbrauch, aber nicht in der stündlichen Zeitreihe für das Festland. Der Geltungsbereich des Jahresmittels ist noch zu klären. Die Methode unterscheidet sich von derjenigen der früheren ADEME-Faktoren. Eine Emissionsänderung allein belegt keine Energieeinsparung. Verwendung im kostenpflichtigen Bericht noch in Prüfung."
  },
  "Résultat partiel · données renseignées uniquement": {
    "en": "Partial result · entered data only",
    "de": "Teilergebnis · nur eingegebene Daten"
  },
  "Répartition des émissions déclarées": {
    "en": "Breakdown of declared emissions",
    "de": "Aufteilung der angegebenen Emissionen"
  },
  "Énergie déclarée": {
    "en": "Declared energy",
    "de": "Angegebene Energie"
  },
  "Renouvelable :": {
    "en": "Renewable:",
    "de": "Erneuerbar:"
  },
  "Non renouvelable :": {
    "en": "Non-renewable:",
    "de": "Nicht erneuerbar:"
  },
  "N/D : information non disponible. Une absence confirmée est indiquée par 0 ; une donnée inconnue ne devient jamais un zéro.": {
    "en": "N/A: information unavailable. Confirmed absence is shown as 0; unknown data are never treated as zero.",
    "de": "k. A.: keine Angabe. Bestätigtes Fehlen wird als 0 angezeigt; unbekannte Daten sind nie null."
  },
  "Part renouvelable :": {
    "en": "Renewable share:",
    "de": "Erneuerbarer Anteil:"
  },
  "Part non renouvelable :": {
    "en": "Non-renewable share:",
    "de": "Nicht erneuerbarer Anteil:"
  },
  "% · Non renouvelable :": {
    "en": "% · Non-renewable:",
    "de": "% · Nicht erneuerbar:"
  },
  "CO₂ biogénique séparé (hors total) :": {
    "en": "Separate biogenic CO₂ (outside total):",
    "de": "Separates biogenes CO₂ (außerhalb der Summe):"
  },
  "Aucune émission calculée. N’interprétez pas les zéros comme une absence d’émissions.": {
    "en": "No emissions calculated. Do not interpret zeros as an absence of emissions.",
    "de": "Keine Emissionen berechnet. Nullwerte nicht als Emissionsfreiheit verstehen."
  },
  "Périmètre de votre bilan": {
    "en": "Your assessment boundary",
    "de": "Ihre Bilanzgrenze"
  },
  "Au moins un facteur de carburant utilisé dans cette simulation (diesel B7 ou essence E10) est archivé par l’ADEME depuis le 18 juin 2026. Le résultat reste indicatif ; les nouveaux facteurs européens doivent être qualifiés avant toute délivrance payante.": {"en":"At least one fuel factor used in this simulation (B7 diesel or E10 petrol) has been archived by ADEME since 18 June 2026. The result remains indicative; the new European factors require review before any paid issuance.","de":"Mindestens ein in dieser Simulation verwendeter Kraftstofffaktor (Diesel B7 oder Benzin E10) ist seit dem 18. Juni 2026 bei der ADEME archiviert. Das Ergebnis bleibt unverbindlich; die neuen europäischen Faktoren müssen vor einer kostenpflichtigen Ausstellung geprüft werden."},
  "Le facteur historique de gaz naturel utilisé dans cette simulation a une date de validité au 28 février 2025. Son application à cet exercice ultérieur n’est pas validée pour une attestation commerciale.": {"en":"The historical natural gas factor used in this simulation has a validity date of 28 February 2025. Its use for this later reporting period has not been validated for a commercial attestation.","de":"Der in dieser Simulation verwendete historische Erdgasfaktor hat ein Gültigkeitsdatum vom 28. Februar 2025. Seine Anwendung auf diesen späteren Berichtszeitraum ist für eine kommerzielle Bescheinigung nicht validiert."},
  "Commande indisponible : version de travail non commercialisée.": {
    "en": "Ordering unavailable: non-commercial working version.",
    "de": "Bestellung nicht verfügbar: nicht kommerzielle Arbeitsversion."
  },
  "Comparatifs annuels :": {
    "en": "Annual comparisons:",
    "de": "Jahresvergleiche:"
  },
  ". Aucune transmission d’un ancien PDF.": {
    "en": ". No prior PDF upload.",
    "de": ". Kein Upload früherer PDFs."
  },
  "Voir les comparatifs": {
    "en": "View comparisons",
    "de": "Vergleiche ansehen"
  },
  "Modifier mes données": {
    "en": "Edit my data",
    "de": "Meine Daten ändern"
  },
  "Diagnostic et CSV gratuits": {
    "en": "Free diagnostic and CSV",
    "de": "Kostenlose Diagnose und CSV"
  },
  "Pour ouvrir le CSV dans un tableur, choisissez UTF-8, le point-virgule entre les colonnes et le point pour les décimales (0.24 = 0,24).": {
    "en": "When importing the CSV into a spreadsheet, choose UTF-8, semicolons between columns and a decimal point (0.24).",
    "de": "Wählen Sie beim CSV-Import in die Tabellenkalkulation UTF-8, das Semikolon als Spaltentrenner und den Punkt als Dezimalzeichen (0.24 = 0,24)."
  },
  "Télécharger mon CSV gratuit": {
    "en": "Download my free CSV",
    "de": "Kostenlose CSV herunterladen"
  },
  "Le CSV est généré localement, sans envoi au serveur. Il ne contient ni l’identité de l’entreprise, ni les références des justificatifs, ni un total énergétique inventé lorsque des sources sont inconnues. Il ne constitue pas la fiche PDF commerciale.": {
    "en": "The CSV is generated locally, with unchanged French column names for compatibility. No server upload, company identity, evidence references or invented energy total for unknown sources. It is not the commercial PDF.",
    "de": "Die CSV wird lokal mit unveränderten französischen Spaltennamen erstellt. Keine Serverübertragung, Unternehmensidentität, Belegreferenzen oder erfundene Energiesumme bei unbekannten Quellen. Sie ist kein kommerzielles PDF."
  },
  "Rapport personnalisé · 4 pages": {
    "en": "Personalised report · 4 pages",
    "de": "Personalisierter Bericht · 4 Seiten"
  },
  "Synthèse, énergie, détail des facteurs, comparatifs annuels et QR de vérification. Les données saisies serviront au rapport, sans recommencer le questionnaire.": {
    "en": "Summary, energy, factor details, annual comparisons and verification QR. Entered data will be reused without repeating the questionnaire.",
    "de": "Übersicht, Energie, Faktorendetails, Jahresvergleiche und Prüf-QR. Eingegebene Daten werden ohne erneutes Formular verwendet."
  },
  "Voir un exemple de rapport": {
    "en": "View a sample report (French)",
    "de": "Musterbericht ansehen (Französisch)"
  },
  "Identification pour le PDF": {
    "en": "Identification for the PDF",
    "de": "Identifikation für das PDF"
  },
  "Complétez uniquement les informations manquantes. Les consommations déjà saisies ne changent pas.": {
    "en": "Complete only missing information. Previously entered consumption remains unchanged.",
    "de": "Nur fehlende Angaben ergänzen. Bereits eingegebener Verbrauch bleibt unverändert."
  },
  "Nom de l’entreprise": {
    "en": "Company name",
    "de": "Unternehmensname"
  },
  "SIREN (9 chiffres)": {
    "en": "SIREN (9 digits)",
    "de": "SIREN (9 Stellen)"
  },
  "Nom du déclarant": {
    "en": "Declarant name",
    "de": "Name der erklärenden Person"
  },
  "Aucune donnée envoyée au serveur ; le SIREN n’est pas vérifié auprès d’un registre.": {
    "en": "No data sent to the server; SIREN is not checked against a register.",
    "de": "Keine Daten an den Server gesendet; SIREN wird nicht im Register geprüft."
  },
  "Essayer la commande du bilan": {
    "en": "Try the assessment order",
    "de": "Bilanzbestellung testen"
  },
  "Essai privé avec une entreprise fictive. Aucun débit réel.": {
    "en": "Private trial with a fictional company. No real charge.",
    "de": "Privater Test mit einem fiktiven Unternehmen. Keine echte Abbuchung."
  },
  "Rapport personnalisé non disponible à la commande dans cet aperçu.": {
    "en": "Personalised report cannot be ordered in this preview.",
    "de": "Personalisierter Bericht in dieser Vorschau nicht bestellbar."
  },
  "Vous pouvez consulter l’exemple de rapport et télécharger votre CSV. Aucun paiement ni crédit n’est utilisé.": {
    "en": "You can view the sample report and download your CSV. No payment or credit is used.",
    "de": "Sie können den Musterbericht ansehen und Ihre CSV herunterladen. Keine Zahlung oder Guthabennutzung."
  },
  "Prévisualiser mon bilan (4 pages)": {
    "en": "Preview my report (4 pages)",
    "de": "Meine Bilanz ansehen (4 Seiten)"
  },
  "Aperçu de vos chiffres dans le modèle original, avec QR de démonstration. Non valable, sans paiement. Imprimez la nouvelle page pour enregistrer le PDF.": {
    "en": "Preview your figures in the original layout, with a demo QR code. Not valid, no payment. Print the new page to save a PDF.",
    "de": "Vorschau Ihrer Zahlen im Original-Layout mit Demo-QR-Code. Ungültig, ohne Zahlung. Neue Seite drucken, um ein PDF zu speichern."
  },
  "Complétez les consommations et les émissions des sources couvertes pour prévisualiser le rapport.": {
    "en": "Complete consumption and emissions for covered sources to preview the report.",
    "de": "Verbrauch und Emissionen der erfassten Quellen ergänzen, um den Bericht anzusehen."
  },
  "Impossible d’ouvrir l’aperçu. Vérifiez les données saisies.": {
    "en": "Cannot open preview. Check entered data.",
    "de": "Vorschau kann nicht geöffnet werden. Eingaben prüfen."
  }
};
export function diagnosticText(locale:DiagnosticLocale,value:string):string{
 if(locale==="fr")return value;
 const entry=Object.prototype.hasOwnProperty.call(DIAGNOSTIC_COPY,value)?DIAGNOSTIC_COPY[value]:undefined;
 return entry?.[locale]??value;
}
