import type { EuHomeLocale } from "./eu-home-locales";
export type InternationalReviewLocale = Exclude<EuHomeLocale, "fr">;
type Copy = readonly [title:string,description:string,availability:string,simulation:string,specimen:string,verify:string,price:string];
export const V2_INTL_REVIEW: Record<InternationalReviewLocale, Copy> = {
  "en": [
    "Simplified carbon assessment",
    "Energy consumption and scope 1 and 2 greenhouse gas emissions, based on the voluntary European B3 indicators. Not an audit, certification or complete emissions inventory.",
    "The free diagnostic is available in French for sites in mainland France (excluding Corsica and overseas territories). Ordering is not available in this preview.",
    "Open the free diagnostic in French",
    "Fictional PDF specimen (French, 4 pages)",
    "Existing document verification",
    "Target price: €89 per report; purchases closed."
  ],
  "de": [
    "Vereinfachte CO₂-Bilanz",
    "Energieverbrauch und Treibhausgasemissionen der Scopes 1 und 2, orientiert an den freiwilligen europäischen B3-Indikatoren. Kein Audit, keine Zertifizierung und kein vollständiges Emissionsinventar.",
    "Die kostenlose Simulation ist auf Französisch für Standorte auf dem französischen Festland verfügbar (ohne Korsika und Überseegebiete). Eine Bestellung ist in dieser Vorschau nicht möglich.",
    "Kostenlose Simulation auf Französisch öffnen",
    "Fiktives PDF-Muster (Französisch, 4 Seiten)",
    "Bestehendes Dokument prüfen",
    "Geplanter Preis: 89 € pro Bericht; Kauf nicht verfügbar."
  ],
  "bg": [
    "Опростена въглеродна оценка",
    "Енергийно потребление и емисии на парникови газове от обхват 1 и 2 по доброволните европейски показатели B3. Не е одит, сертификация или пълен инвентар.",
    "Новата оценка се валидира за континентална Франция. Местни изчисления и поръчки все още не са достъпни.",
    "Безплатна симулация на френски",
    "Фиктивен PDF образец (на френски, 4 страници)",
    "Проверка на съществуващ документ",
    "Целева цена: 89 € за отчет; покупките са затворени."
  ],
  "hr": [
    "Pojednostavljeni ugljični bilans",
    "Potrošnja energije i emisije stakleničkih plinova opsega 1 i 2 prema dobrovoljnim europskim pokazateljima B3. Nije revizija, certifikat ni potpuni inventar.",
    "Novi bilans provjerava se za metropolitansku Francusku. Lokalizirani izračuni i narudžbe još nisu dostupni.",
    "Besplatna simulacija na francuskom",
    "Fiktivni PDF primjer (francuski, 4 stranice)",
    "Provjera postojećeg dokumenta",
    "Ciljana cijena: 89 € po izvještaju; kupnja nije dostupna."
  ],
  "cs": [
    "Zjednodušená uhlíková bilance",
    "Spotřeba energie a emise skleníkových plynů rozsahu 1 a 2 podle dobrovolných evropských ukazatelů B3. Nejde o audit, certifikaci ani úplnou inventuru emisí.",
    "Nová bilance se ověřuje pro metropolitní Francii. Místní výpočty a objednávky zatím nejsou dostupné.",
    "Bezplatná simulace ve francouzštině",
    "Fiktivní vzor PDF (francouzsky, 4 strany)",
    "Ověření existujícího dokumentu",
    "Cílová cena: 89 € za zprávu; nákup není dostupný."
  ],
  "da": [
    "Forenklet klimaregnskab",
    "Energiforbrug og drivhusgasudledninger i scope 1 og 2 baseret på frivillige europæiske B3-indikatorer. Ikke en revision, certificering eller komplet emissionsopgørelse.",
    "Den nye beregning valideres for det franske hovedland. Lokale beregninger og bestillinger er endnu ikke tilgængelige.",
    "Gratis simulation på fransk",
    "Fiktivt PDF-eksempel (fransk, 4 sider)",
    "Kontrollér eksisterende dokument",
    "Målpris: 89 € pr. rapport; køb er lukket."
  ],
  "nl": [
    "Vereenvoudigde CO₂-balans",
    "Energieverbruik en broeikasgasemissies van scope 1 en 2 op basis van vrijwillige Europese B3-indicatoren. Geen audit, certificering of volledige emissie-inventaris.",
    "De nieuwe balans wordt gevalideerd voor Europees Frankrijk. Lokale berekeningen en bestellingen zijn nog niet beschikbaar.",
    "Gratis simulatie in het Frans",
    "Fictief PDF-voorbeeld (Frans, 4 pagina’s)",
    "Bestaand document verifiëren",
    "Beoogde prijs: € 89 per rapport; aankoop gesloten."
  ],
  "et": [
    "Lihtsustatud süsinikuarvestus",
    "Energiatarbimine ning 1. ja 2. mõjuala kasvuhoonegaaside heide vabatahtlike Euroopa B3 näitajate alusel. Ei ole audit, sertifikaat ega täielik heiteinventuur.",
    "Uut arvestust valideeritakse Prantsusmaa Euroopa-osa jaoks. Kohalikud arvutused ja tellimused pole veel saadaval.",
    "Tasuta simulatsioon prantsuse keeles",
    "Fiktiivne PDF-näidis (prantsuse keeles, 4 lehekülge)",
    "Olemasoleva dokumendi kontroll",
    "Sihtväärtus: 89 € aruande kohta; ostmine suletud."
  ],
  "fi": [
    "Yksinkertaistettu hiililaskelma",
    "Energiankulutus ja scope 1- ja 2 -kasvihuonekaasupäästöt vapaaehtoisten eurooppalaisten B3-indikaattorien pohjalta. Ei auditointi, sertifiointi eikä kattava päästöinventaario.",
    "Uutta laskelmaa validoidaan Ranskan Euroopan-puoleiselle alueelle. Paikalliset laskelmat ja tilaukset eivät ole vielä saatavilla.",
    "Maksuton ranskankielinen simulaatio",
    "Kuvitteellinen PDF-malli (ranska, 4 sivua)",
    "Tarkista olemassa oleva asiakirja",
    "Tavoitehinta: 89 € raportilta; ostot suljettu."
  ],
  "el": [
    "Απλοποιημένος απολογισμός άνθρακα",
    "Κατανάλωση ενέργειας και εκπομπές αερίων του θερμοκηπίου πεδίων 1 και 2 βάσει των εθελοντικών ευρωπαϊκών δεικτών B3. Δεν αποτελεί έλεγχο, πιστοποίηση ή πλήρη απογραφή.",
    "Ο νέος απολογισμός επικυρώνεται για τη μητροπολιτική Γαλλία. Τοπικοί υπολογισμοί και παραγγελίες δεν είναι ακόμη διαθέσιμοι.",
    "Δωρεάν προσομοίωση στα γαλλικά",
    "Εικονικό δείγμα PDF (γαλλικά, 4 σελίδες)",
    "Επαλήθευση υπάρχοντος εγγράφου",
    "Ενδεικτική τιμή: 89 € ανά έκθεση· οι αγορές είναι κλειστές."
  ],
  "hu": [
    "Egyszerűsített karbonmérleg",
    "Energiafogyasztás és az 1. és 2. hatókörű üvegházhatásúgáz-kibocsátás az önkéntes európai B3 mutatók alapján. Nem audit, tanúsítás vagy teljes kibocsátási leltár.",
    "Az új mérleg validálása Franciaország európai területére folyik. Helyi számítások és megrendelések még nem érhetők el.",
    "Ingyenes francia nyelvű szimuláció",
    "Fiktív PDF-minta (francia, 4 oldal)",
    "Meglévő dokumentum ellenőrzése",
    "Célár: 89 € jelentésenként; vásárlás nem elérhető."
  ],
  "ga": [
    "Measúnú carbóin simplithe",
    "Tomhaltas fuinnimh agus astaíochtaí gás ceaptha teasa raon 1 agus 2 bunaithe ar tháscairí deonacha Eorpacha B3. Ní iniúchadh, deimhniú ná fardal iomlán astaíochtaí é.",
    "Tá an measúnú nua á bhailíochtú do mhórthír na Fraince. Níl ríomhanna áitiúla ná orduithe ar fáil fós.",
    "Insamhladh saor in aisce i bhFraincis",
    "Sampla PDF ficseanúil (Fraincis, 4 leathanach)",
    "Doiciméad atá ann cheana a fhíorú",
    "Praghas sprice: €89 in aghaidh na tuarascála; ceannach dúnta."
  ],
  "it": [
    "Bilancio del carbonio semplificato",
    "Consumi energetici ed emissioni di gas serra degli ambiti 1 e 2, sulla base degli indicatori europei volontari B3. Non è un audit, una certificazione o un inventario completo.",
    "Il nuovo bilancio è in fase di validazione per la Francia metropolitana. Calcoli locali e ordini non sono ancora disponibili.",
    "Simulazione gratuita in francese",
    "Esempio PDF fittizio (francese, 4 pagine)",
    "Verifica un documento esistente",
    "Prezzo previsto: 89 € per rapporto; acquisti chiusi."
  ],
  "lv": [
    "Vienkāršota oglekļa bilance",
    "Enerģijas patēriņš un 1. un 2. tvēruma siltumnīcefekta gāzu emisijas, pamatojoties uz brīvprātīgajiem Eiropas B3 rādītājiem. Nav audits, sertifikācija vai pilnīga emisiju uzskaite.",
    "Jaunā bilance tiek validēta Francijas Eiropas teritorijai. Vietējie aprēķini un pasūtījumi vēl nav pieejami.",
    "Bezmaksas simulācija franču valodā",
    "Fiktīvs PDF paraugs (franču valodā, 4 lapas)",
    "Pārbaudīt esošu dokumentu",
    "Plānotā cena: 89 € par pārskatu; pirkumi slēgti."
  ],
  "lt": [
    "Supaprastinta anglies dioksido apskaita",
    "Energijos vartojimas ir 1 bei 2 apimties šiltnamio efektą sukeliančių dujų emisijos pagal savanoriškus Europos B3 rodiklius. Tai nėra auditas, sertifikavimas ar išsamus emisijų inventorius.",
    "Naujoji apskaita tikrinama Prancūzijos europinei teritorijai. Vietiniai skaičiavimai ir užsakymai dar negalimi.",
    "Nemokama simuliacija prancūzų kalba",
    "Fiktyvus PDF pavyzdys (prancūzų kalba, 4 puslapiai)",
    "Patikrinti esamą dokumentą",
    "Numatoma kaina: 89 € už ataskaitą; pirkimai uždaryti."
  ],
  "mt": [
    "Valutazzjoni simplifikata tal-karbonju",
    "Konsum tal-enerġija u emissjonijiet ta’ gassijiet serra tal-ambiti 1 u 2 skont l-indikaturi Ewropej volontarji B3. Mhijiex awditu, ċertifikazzjoni jew inventarju sħiħ.",
    "Il-valutazzjoni l-ġdida qed tiġi vvalidata għal Franza metropolitana. Kalkoli lokali u ordnijiet għadhom mhux disponibbli.",
    "Simulazzjoni b’xejn bil-Franċiż",
    "Kampjun PDF fittizju (bil-Franċiż, 4 paġni)",
    "Ivverifika dokument eżistenti",
    "Prezz ippjanat: 89 € għal kull rapport; xiri mhux disponibbli."
  ],
  "pl": [
    "Uproszczony bilans emisji",
    "Zużycie energii i emisje gazów cieplarnianych zakresu 1 i 2 w oparciu o dobrowolne europejskie wskaźniki B3. Nie jest to audyt, certyfikacja ani pełna inwentaryzacja emisji.",
    "Nowy bilans jest walidowany dla Francji metropolitalnej. Lokalne obliczenia i zamówienia nie są jeszcze dostępne.",
    "Bezpłatna symulacja po francusku",
    "Fikcyjny wzór PDF (francuski, 4 strony)",
    "Sprawdź istniejący dokument",
    "Cena docelowa: 89 € za raport; zakup niedostępny."
  ],
  "pt": [
    "Balanço de carbono simplificado",
    "Consumo de energia e emissões de gases com efeito de estufa dos âmbitos 1 e 2, com base nos indicadores europeus voluntários B3. Não é uma auditoria, certificação ou inventário completo.",
    "O novo balanço está a ser validado para a França metropolitana. Os cálculos locais e as encomendas ainda não estão disponíveis.",
    "Simulação gratuita em francês",
    "Exemplo PDF fictício (francês, 4 páginas)",
    "Verificar documento existente",
    "Preço previsto: 89 € por relatório; compras encerradas."
  ],
  "ro": [
    "Bilanț de carbon simplificat",
    "Consumul de energie și emisiile de gaze cu efect de seră din domeniile 1 și 2, pe baza indicatorilor europeni voluntari B3. Nu reprezintă un audit, o certificare sau un inventar complet.",
    "Noul bilanț este în curs de validare pentru Franța metropolitană. Calculele locale și comenzile nu sunt încă disponibile.",
    "Simulare gratuită în franceză",
    "Model PDF fictiv (franceză, 4 pagini)",
    "Verifică un document existent",
    "Preț vizat: 89 € pe raport; cumpărarea este închisă."
  ],
  "sk": [
    "Zjednodušená uhlíková bilancia",
    "Spotreba energie a emisie skleníkových plynov rozsahu 1 a 2 podľa dobrovoľných európskych ukazovateľov B3. Nie je to audit, certifikácia ani úplný inventár emisií.",
    "Nová bilancia sa overuje pre metropolitné Francúzsko. Miestne výpočty a objednávky zatiaľ nie sú dostupné.",
    "Bezplatná simulácia vo francúzštine",
    "Fiktívna vzorka PDF (francúzsky, 4 strany)",
    "Overiť existujúci dokument",
    "Cieľová cena: 89 € za správu; nákup nie je dostupný."
  ],
  "sl": [
    "Poenostavljena ogljična bilanca",
    "Poraba energije in emisije toplogrednih plinov obsegov 1 in 2 na podlagi prostovoljnih evropskih kazalnikov B3. Ni revizija, certificiranje ali celovit popis emisij.",
    "Nova bilanca se preverja za metropolitansko Francijo. Lokalni izračuni in naročila še niso na voljo.",
    "Brezplačna simulacija v francoščini",
    "Izmišljen vzorec PDF (francoščina, 4 strani)",
    "Preveri obstoječi dokument",
    "Ciljna cena: 89 € na poročilo; nakupi zaprti."
  ],
  "es": [
    "Balance de carbono simplificado",
    "Consumo de energía y emisiones de gases de efecto invernadero de los alcances 1 y 2, según los indicadores europeos voluntarios B3. No es una auditoría, certificación ni inventario completo.",
    "El nuevo balance se está validando para la Francia metropolitana. Los cálculos locales y los pedidos aún no están disponibles.",
    "Simulación gratuita en francés",
    "Ejemplo PDF ficticio (francés, 4 páginas)",
    "Verificar un documento existente",
    "Precio previsto: 89 € por informe; compras cerradas."
  ],
  "sv": [
    "Förenklad klimatberäkning",
    "Energiförbrukning och utsläpp av växthusgaser inom scope 1 och 2 enligt frivilliga europeiska B3-indikatorer. Ingen revision, certifiering eller fullständig utsläppsinventering.",
    "Den nya beräkningen valideras för Frankrikes europeiska del. Lokala beräkningar och beställningar är ännu inte tillgängliga.",
    "Kostnadsfri simulering på franska",
    "Fiktivt PDF-exempel (franska, 4 sidor)",
    "Verifiera befintligt dokument",
    "Planerat pris: 89 € per rapport; köp är stängda."
  ]
};
export const V2_SPECIMEN_PATH = "/fr/fiche-carbone-fournisseur/specimen/";
export function historicalVerifyPath(locale: InternationalReviewLocale) {
  return locale === "de" ? "/de/pruefen/" : "/"+locale+"/verify/";
}

// Preserve acquired rights in every reviewed locale; no automatic conversion claim.
export const V2_LEGACY_CREDIT_NOTICE: Record<InternationalReviewLocale,string> = {
  "en": "Existing credits retain their original conditions. Contact support before buying again if an existing key does not work.",
  "de": "Bestehende Guthaben behalten ihre ursprünglichen Bedingungen. Wenden Sie sich vor einem erneuten Kauf an den Support, falls ein vorhandener Schlüssel nicht funktioniert.",
  "bg": "Съществуващите кредити запазват първоначалните си условия. Ако наличен ключ не работи, свържете се с поддръжката преди нова покупка.",
  "hr": "Postojeći krediti zadržavaju izvorne uvjete. Ako postojeći ključ ne radi, obratite se podršci prije ponovne kupnje.",
  "cs": "Stávající kredity si zachovávají původní podmínky. Pokud stávající klíč nefunguje, před dalším nákupem kontaktujte podporu.",
  "da": "Eksisterende kreditter beholder deres oprindelige vilkår. Kontakt support før et nyt køb, hvis en eksisterende nøgle ikke virker.",
  "nl": "Bestaande tegoeden behouden hun oorspronkelijke voorwaarden. Neem vóór een nieuwe aankoop contact op met de ondersteuning als een bestaande sleutel niet werkt.",
  "et": "Olemasolevad krediidid säilitavad algsed tingimused. Kui olemasolev võti ei tööta, võtke enne uut ostu ühendust klienditoega.",
  "fi": "Nykyisiin krediitteihin sovelletaan alkuperäisiä ehtoja. Jos nykyinen avain ei toimi, ota yhteyttä tukeen ennen uutta ostoa.",
  "el": "Οι υπάρχουσες πιστώσεις διατηρούν τους αρχικούς όρους τους. Αν ένα υπάρχον κλειδί δεν λειτουργεί, επικοινωνήστε με την υποστήριξη πριν από νέα αγορά.",
  "hu": "A meglévő kreditekre az eredeti feltételek vonatkoznak. Ha egy meglévő kulcs nem működik, új vásárlás előtt forduljon az ügyfélszolgálathoz.",
  "ga": "Coinníonn creidmheasanna atá ann cheana a gcoinníollacha bunaidh. Mura n-oibríonn eochair atá agat, déan teagmháil leis an bhfoireann tacaíochta sula gceannaíonn tú arís.",
  "it": "I crediti esistenti mantengono le condizioni originarie. Se una chiave esistente non funziona, contattare l’assistenza prima di effettuare un nuovo acquisto.",
  "lv": "Esošajiem kredītiem saglabājas sākotnējie nosacījumi. Ja esošā atslēga nedarbojas, pirms jauna pirkuma sazinieties ar atbalsta dienestu.",
  "lt": "Turimiems kreditams taikomos pradinės sąlygos. Jei turimas raktas neveikia, prieš pirkdami dar kartą susisiekite su pagalbos tarnyba.",
  "mt": "Il-krediti eżistenti jżommu l-kundizzjonijiet oriġinali tagħhom. Jekk ċavetta eżistenti ma taħdimx, ikkuntattja l-appoġġ qabel tixtri mill-ġdid.",
  "pl": "Dotychczasowe kredyty zachowują pierwotne warunki. Jeśli posiadany klucz nie działa, skontaktuj się z pomocą techniczną przed kolejnym zakupem.",
  "pt": "Os créditos existentes mantêm as condições originais. Se uma chave existente não funcionar, contacte o suporte antes de efetuar nova compra.",
  "ro": "Creditele existente își păstrează condițiile inițiale. Dacă o cheie existentă nu funcționează, contactați serviciul de asistență înainte de o nouă achiziție.",
  "sk": "Existujúce kredity si zachovávajú pôvodné podmienky. Ak existujúci kľúč nefunguje, pred ďalším nákupom kontaktujte podporu.",
  "sl": "Obstoječi krediti ohranijo prvotne pogoje. Če obstoječi ključ ne deluje, se pred ponovnim nakupom obrnite na podporo.",
  "es": "Los créditos existentes conservan sus condiciones originales. Si una clave existente no funciona, contacte con el servicio de asistencia antes de realizar otra compra.",
  "sv": "Befintliga krediter behåller sina ursprungliga villkor. Kontakta supporten innan du köper på nytt om en befintlig nyckel inte fungerar."
};
