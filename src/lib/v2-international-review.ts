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
    "Безплатната симулация е достъпна на френски за обекти в континентална Франция (без Корсика и отвъдморските територии). Поръчки не са достъпни в тази предварителна версия.",
    "Безплатна симулация на френски",
    "Фиктивен PDF образец (на френски, 4 страници)",
    "Проверка на съществуващ документ",
    "Целева цена: 89 € за отчет; покупките са затворени."
  ],
  "hr": [
    "Pojednostavljeni ugljični bilans",
    "Potrošnja energije i emisije stakleničkih plinova opsega 1 i 2 prema dobrovoljnim europskim pokazateljima B3. Nije revizija, certifikat ni potpuni inventar.",
    "Besplatna simulacija dostupna je na francuskom za lokacije u kontinentalnoj Francuskoj (bez Korzike i prekomorskih područja). Naručivanje nije dostupno u ovoj pretpreglednoj verziji.",
    "Besplatna simulacija na francuskom",
    "Fiktivni PDF primjer (francuski, 4 stranice)",
    "Provjera postojećeg dokumenta",
    "Ciljana cijena: 89 € po izvještaju; kupnja nije dostupna."
  ],
  "cs": [
    "Zjednodušená uhlíková bilance",
    "Spotřeba energie a emise skleníkových plynů rozsahu 1 a 2 podle dobrovolných evropských ukazatelů B3. Nejde o audit, certifikaci ani úplnou inventuru emisí.",
    "Bezplatná simulace je dostupná ve francouzštině pro provozovny v kontinentální Francii (bez Korsiky a zámořských území). Objednávky nejsou v této náhledové verzi dostupné.",
    "Bezplatná simulace ve francouzštině",
    "Fiktivní vzor PDF (francouzsky, 4 strany)",
    "Ověření existujícího dokumentu",
    "Cílová cena: 89 € za zprávu; nákup není dostupný."
  ],
  "da": [
    "Forenklet klimaregnskab",
    "Energiforbrug og drivhusgasudledninger i scope 1 og 2 baseret på frivillige europæiske B3-indikatorer. Ikke en revision, certificering eller komplet emissionsopgørelse.",
    "Den gratis beregning er tilgængelig på fransk for lokaliteter på det franske fastland (uden Korsika og oversøiske områder). Bestilling er ikke mulig i denne forhåndsvisning.",
    "Gratis simulation på fransk",
    "Fiktivt PDF-eksempel (fransk, 4 sider)",
    "Kontrollér eksisterende dokument",
    "Målpris: 89 € pr. rapport; køb er lukket."
  ],
  "nl": [
    "Vereenvoudigde CO₂-balans",
    "Energieverbruik en broeikasgasemissies van scope 1 en 2 op basis van vrijwillige Europese B3-indicatoren. Geen audit, certificering of volledige emissie-inventaris.",
    "De gratis simulatie is beschikbaar in het Frans voor vestigingen op het Franse vasteland (met uitzondering van Corsica en overzeese gebieden). Bestellen is niet mogelijk in deze preview.",
    "Gratis simulatie in het Frans",
    "Fictief PDF-voorbeeld (Frans, 4 pagina’s)",
    "Bestaand document verifiëren",
    "Beoogde prijs: € 89 per rapport; aankoop gesloten."
  ],
  "et": [
    "Lihtsustatud süsinikuarvestus",
    "Energiatarbimine ning 1. ja 2. mõjuala kasvuhoonegaaside heide vabatahtlike Euroopa B3 näitajate alusel. Ei ole audit, sertifikaat ega täielik heiteinventuur.",
    "Tasuta simulatsioon on prantsuse keeles saadaval Mandri-Prantsusmaal asuvatele tegevuskohtadele (v.a Korsika ja ülemereterritooriumid). Selles eelvaates ei saa tellimusi esitada.",
    "Tasuta simulatsioon prantsuse keeles",
    "Fiktiivne PDF-näidis (prantsuse keeles, 4 lehekülge)",
    "Olemasoleva dokumendi kontroll",
    "Sihtväärtus: 89 € aruande kohta; ostmine suletud."
  ],
  "fi": [
    "Yksinkertaistettu hiililaskelma",
    "Energiankulutus ja scope 1- ja 2 -kasvihuonekaasupäästöt vapaaehtoisten eurooppalaisten B3-indikaattorien pohjalta. Ei auditointi, sertifiointi eikä kattava päästöinventaario.",
    "Maksuton laskenta on saatavilla ranskaksi Manner-Ranskassa sijaitseville toimipaikoille (ei Korsikalla eikä merentakaisilla alueilla). Tässä esikatseluversiossa ei voi tehdä tilauksia.",
    "Maksuton ranskankielinen simulaatio",
    "Kuvitteellinen PDF-malli (ranska, 4 sivua)",
    "Tarkista olemassa oleva asiakirja",
    "Tavoitehinta: 89 € raportilta; ostot suljettu."
  ],
  "el": [
    "Απλοποιημένος απολογισμός άνθρακα",
    "Κατανάλωση ενέργειας και εκπομπές αερίων του θερμοκηπίου πεδίων 1 και 2 βάσει των εθελοντικών ευρωπαϊκών δεικτών B3. Δεν αποτελεί έλεγχο, πιστοποίηση ή πλήρη απογραφή.",
    "Η δωρεάν προσομοίωση είναι διαθέσιμη στα γαλλικά για εγκαταστάσεις στην ηπειρωτική Γαλλία (εκτός Κορσικής και υπερπόντιων εδαφών). Δεν είναι δυνατή η παραγγελία σε αυτήν την έκδοση προεπισκόπησης.",
    "Δωρεάν προσομοίωση στα γαλλικά",
    "Εικονικό δείγμα PDF (γαλλικά, 4 σελίδες)",
    "Επαλήθευση υπάρχοντος εγγράφου",
    "Ενδεικτική τιμή: 89 € ανά έκθεση· οι αγορές είναι κλειστές."
  ],
  "hu": [
    "Egyszerűsített karbonmérleg",
    "Energiafogyasztás és az 1. és 2. hatókörű üvegházhatásúgáz-kibocsátás az önkéntes európai B3 mutatók alapján. Nem audit, tanúsítás vagy teljes kibocsátási leltár.",
    "Az ingyenes szimuláció francia nyelven érhető el a szárazföldi Franciaországban található telephelyek számára (Korzika és a tengerentúli területek kivételével). Ebben az előnézetben nem lehet rendelni.",
    "Ingyenes francia nyelvű szimuláció",
    "Fiktív PDF-minta (francia, 4 oldal)",
    "Meglévő dokumentum ellenőrzése",
    "Célár: 89 € jelentésenként; vásárlás nem elérhető."
  ],
  "ga": [
    "Measúnú carbóin simplithe",
    "Tomhaltas fuinnimh agus astaíochtaí gás ceaptha teasa raon 1 agus 2 bunaithe ar tháscairí deonacha Eorpacha B3. Ní iniúchadh, deimhniú ná fardal iomlán astaíochtaí é.",
    "Tá an t-insamhladh saor in aisce ar fáil i bhFraincis do láithreáin ar mhórthír na Fraince (seachas an Chorsaic agus críocha thar lear). Ní féidir ordú a dhéanamh sa réamhamharc seo.",
    "Insamhladh saor in aisce i bhFraincis",
    "Sampla PDF ficseanúil (Fraincis, 4 leathanach)",
    "Doiciméad atá ann cheana a fhíorú",
    "Praghas sprice: €89 in aghaidh na tuarascála; ceannach dúnta."
  ],
  "it": [
    "Bilancio del carbonio semplificato",
    "Consumi energetici ed emissioni di gas serra degli ambiti 1 e 2, sulla base degli indicatori europei volontari B3. Non è un audit, una certificazione o un inventario completo.",
    "La simulazione gratuita è disponibile in francese per i siti nella Francia continentale (esclusi la Corsica e i territori d’oltremare). Non è possibile effettuare ordini in questa anteprima.",
    "Simulazione gratuita in francese",
    "Esempio PDF fittizio (francese, 4 pagine)",
    "Verifica un documento esistente",
    "Prezzo previsto: 89 € per rapporto; acquisti chiusi."
  ],
  "lv": [
    "Vienkāršota oglekļa bilance",
    "Enerģijas patēriņš un 1. un 2. tvēruma siltumnīcefekta gāzu emisijas, pamatojoties uz brīvprātīgajiem Eiropas B3 rādītājiem. Nav audits, sertifikācija vai pilnīga emisiju uzskaite.",
    "Bezmaksas simulācija franču valodā ir pieejama objektiem Francijas kontinentālajā daļā (izņemot Korsiku un aizjūras teritorijas). Šajā priekšskatījumā pasūtījumus nevar veikt.",
    "Bezmaksas simulācija franču valodā",
    "Fiktīvs PDF paraugs (franču valodā, 4 lapas)",
    "Pārbaudīt esošu dokumentu",
    "Plānotā cena: 89 € par pārskatu; pirkumi slēgti."
  ],
  "lt": [
    "Supaprastinta anglies dioksido apskaita",
    "Energijos vartojimas ir 1 bei 2 apimties šiltnamio efektą sukeliančių dujų emisijos pagal savanoriškus Europos B3 rodiklius. Tai nėra auditas, sertifikavimas ar išsamus emisijų inventorius.",
    "Nemokama simuliacija prancūzų kalba skirta veiklos vietoms žemyninėje Prancūzijoje (išskyrus Korsiką ir užjūrio teritorijas). Šioje peržiūros versijoje užsakymų pateikti negalima.",
    "Nemokama simuliacija prancūzų kalba",
    "Fiktyvus PDF pavyzdys (prancūzų kalba, 4 puslapiai)",
    "Patikrinti esamą dokumentą",
    "Numatoma kaina: 89 € už ataskaitą; pirkimai uždaryti."
  ],
  "mt": [
    "Valutazzjoni simplifikata tal-karbonju",
    "Konsum tal-enerġija u emissjonijiet ta’ gassijiet serra tal-ambiti 1 u 2 skont l-indikaturi Ewropej volontarji B3. Mhijiex awditu, ċertifikazzjoni jew inventarju sħiħ.",
    "Is-simulazzjoni b’xejn hija disponibbli bil-Franċiż għal siti fi Franza kontinentali (minbarra Korsika u t-territorji extra-Ewropej). Ma jistgħux isiru ordnijiet f’din il-verżjoni ta’ previżjoni.",
    "Simulazzjoni b’xejn bil-Franċiż",
    "Kampjun PDF fittizju (bil-Franċiż, 4 paġni)",
    "Ivverifika dokument eżistenti",
    "Prezz ippjanat: 89 € għal kull rapport; xiri mhux disponibbli."
  ],
  "pl": [
    "Uproszczony bilans emisji",
    "Zużycie energii i emisje gazów cieplarnianych zakresu 1 i 2 w oparciu o dobrowolne europejskie wskaźniki B3. Nie jest to audyt, certyfikacja ani pełna inwentaryzacja emisji.",
    "Bezpłatna symulacja jest dostępna w języku francuskim dla obiektów we Francji kontynentalnej (z wyłączeniem Korsyki i terytoriów zamorskich). W tej wersji podglądowej nie można składać zamówień.",
    "Bezpłatna symulacja po francusku",
    "Fikcyjny wzór PDF (francuski, 4 strony)",
    "Sprawdź istniejący dokument",
    "Cena docelowa: 89 € za raport; zakup niedostępny."
  ],
  "pt": [
    "Balanço de carbono simplificado",
    "Consumo de energia e emissões de gases com efeito de estufa dos âmbitos 1 e 2, com base nos indicadores europeus voluntários B3. Não é uma auditoria, certificação ou inventário completo.",
    "A simulação gratuita está disponível em francês para instalações na França continental (excluindo a Córsega e os territórios ultramarinos). Não é possível efetuar encomendas nesta versão de pré-visualização.",
    "Simulação gratuita em francês",
    "Exemplo PDF fictício (francês, 4 páginas)",
    "Verificar documento existente",
    "Preço previsto: 89 € por relatório; compras encerradas."
  ],
  "ro": [
    "Bilanț de carbon simplificat",
    "Consumul de energie și emisiile de gaze cu efect de seră din domeniile 1 și 2, pe baza indicatorilor europeni voluntari B3. Nu reprezintă un audit, o certificare sau un inventar complet.",
    "Simularea gratuită este disponibilă în limba franceză pentru amplasamentele din Franța continentală (cu excepția Corsicii și a teritoriilor de peste mări). Comenzile nu sunt disponibile în această versiune de previzualizare.",
    "Simulare gratuită în franceză",
    "Model PDF fictiv (franceză, 4 pagini)",
    "Verifică un document existent",
    "Preț vizat: 89 € pe raport; cumpărarea este închisă."
  ],
  "sk": [
    "Zjednodušená uhlíková bilancia",
    "Spotreba energie a emisie skleníkových plynov rozsahu 1 a 2 podľa dobrovoľných európskych ukazovateľov B3. Nie je to audit, certifikácia ani úplný inventár emisií.",
    "Bezplatná simulácia je dostupná vo francúzštine pre prevádzky v kontinentálnom Francúzsku (okrem Korziky a zámorských území). V tejto náhľadovej verzii nie je možné objednávať.",
    "Bezplatná simulácia vo francúzštine",
    "Fiktívna vzorka PDF (francúzsky, 4 strany)",
    "Overiť existujúci dokument",
    "Cieľová cena: 89 € za správu; nákup nie je dostupný."
  ],
  "sl": [
    "Poenostavljena ogljična bilanca",
    "Poraba energije in emisije toplogrednih plinov obsegov 1 in 2 na podlagi prostovoljnih evropskih kazalnikov B3. Ni revizija, certificiranje ali celovit popis emisij.",
    "Brezplačna simulacija je na voljo v francoščini za lokacije v celinski Franciji (brez Korzike in čezmorskih ozemelj). V tej predogledni različici naročila niso mogoča.",
    "Brezplačna simulacija v francoščini",
    "Izmišljen vzorec PDF (francoščina, 4 strani)",
    "Preveri obstoječi dokument",
    "Ciljna cena: 89 € na poročilo; nakupi zaprti."
  ],
  "es": [
    "Balance de carbono simplificado",
    "Consumo de energía y emisiones de gases de efecto invernadero de los alcances 1 y 2, según los indicadores europeos voluntarios B3. No es una auditoría, certificación ni inventario completo.",
    "La simulación gratuita está disponible en francés para centros de actividad en la Francia continental (excluidas Córcega y los territorios de ultramar). No se pueden realizar pedidos en esta versión preliminar.",
    "Simulación gratuita en francés",
    "Ejemplo PDF ficticio (francés, 4 páginas)",
    "Verificar un documento existente",
    "Precio previsto: 89 € por informe; compras cerradas."
  ],
  "sv": [
    "Förenklad klimatberäkning",
    "Energiförbrukning och utsläpp av växthusgaser inom scope 1 och 2 enligt frivilliga europeiska B3-indikatorer. Ingen revision, certifiering eller fullständig utsläppsinventering.",
    "Den kostnadsfria beräkningen finns på franska för verksamhetsställen på det franska fastlandet (utom Korsika och utomeuropeiska territorier). Det går inte att beställa i denna förhandsversion.",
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
