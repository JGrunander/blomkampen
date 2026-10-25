# Granskning före italienska och franska

Beslut 2026-10-25: färdigställ och granska befintlig synkning först; lägg därefter
till italienska och franska med samma spel, full begreppstäckning och egna språkregler.
Denna rapport är en full maskinell inventering och en riktad manuell granskning,
inte ett intyg om att varje befintlig översättning är språkligt korrekt.

## Verifierat nuläge

Källbas före ändringen: e72a3af424cdbcddcc28ab830540202d1316a84e.
Efter denna etapp: 2 864 publicerade poster, 320 utkast/granskningsposter och
166 begrepp med exakt en publicerad motsvarighet i alla åtta språk.
Fem nya språk har 171 poster vardera. Antal poster inkluderar olika övningstyper.

Djur är nu synkat till 63 gemensamma begrepp i varje språk, med direkta och
indirekta ledtrådar. Fjäril, gräshoppa och trollslända omfattar även extraord som
saknades i svenska listan. Den gamla jordlevande MASK/WORM-posten har uttryckligen
preciserats till DAGGMASK/EARTHWORM; det är en dokumenterad betydelseprecisering,
inte en generell likställning av alla maskar och daggmaskar. 21 poster har tillkommit.

Kroppen har 35, Handlingar 25 och Känslor 20 gemensamma begrepp. Dessa antal
visar kopplingstäckning, inte att all språkgranskning är avslutad.
Mat, natur och saker har endast delvis gemensam täckning. Färger, skola, familj,
högtider, sport, kläder, yrken och hemma saknar fortfarande motsvarande paket i
de fem nya språken. Geografi, kultur och specialövningar behöver egna genomgångar.
Full matris finns i ORDSYNKNING-TACKNING.md.

## Konkreta fynd och beslut

| Fynd | Bedömning | Åtgärd/status |
|---|---|---|
| 1 410 publicerade poster saknar explicit partOfSpeech | Inte 1 410 bevisade språkfel; omfattar även tecken/bokstäver och äldre kategoribaserad klassning | Granska ordposter individuellt, markera andra övningar som annan typ |
| 1 040 poster i vanliga ämneskategorier har kvar någon synk-/metadatafråga | Köposter är inte unika saknade betydelser; samma betydelse kan finnas under flera äldre ID:n | Genererad postkö i LANGUAGE-SYNC-AUDIT.json |
| Ordklass kan fortfarande härledas från temat som reserv | Känslor behöver inte vara adjektiv; artiklar, partiklar och bokstäver är inte automatiskt substantiv | Ersätt reservvägen efter explicit granskning, inte massklassning |
| Tempus och sammansättningar ligger i samma menytyp som ordklasser | Blandar grammatiskt begrepp med träningsmål | Separera ordklass från mål och grammatiska drag |
| Nya grammar-completion-verb har inte egna tempusmetadata | De kan hamna under Verb men missas av äldre Tempus-filter | Inför explicita träningsmål/drag och testa filtret |
| Stödspråk för de 40 nya språkövningarna översätter ramen men behåller hela originalprompten | Användaren får inte alltid den grammatiska instruktionen helt på stödspråket | Separera instruktion från målspråksmening och grundform; översätt instruktionen på riktigt |
| legacy.sv.0582 GARAGEDÖRR, en.0582 GARAGE, sr.0582 ГАРАЖА | Dörren och byggnaden är olika begrepp | Bevara som olika betydelser och komplettera båda; matcha inte efter nummer |
| legacy.sv.0163 ÄLV, en.0163 STREAM, sr.0163 ПОТОК | Olika storlek/betydelse hos vattendrag | Separera/precisera betydelser före gemensam koppling |
| legacy.sv.0585 ENTRÉ, en.0585 HALLWAY, sr.0585 ХОДНИК | Ingång och korridor/hall är inte samma betydelse | Granska även ledtråden, som nu blandar dem |
| legacy.sv.0487 VATTENPO | Avhuggen svensk stavning | Rätta till VATTENPOLO och testa återimport; ännu kvar i aktuell katalog |
| Kinesiska måttordsövningar kan ha flera språkligt möjliga svar | En generell mening kan tillåta exempelvis 个 eller 位 | Precisera frågan eller stöd flera riktiga svar i aktuellt spelläge |
| Bokstavsspelet använder versaler | Kan användas för ordgissning men inte bevisa korrekt tysk/fransk normal ortografi | Skiftlägesövningar måste ha egen exakt rättning och visning |
| Svenskt teckenspråk | Gränssnittsspråk ändrar inte teckenspråk | Behåll svensk språkidentitet och befintliga bilder |

## Språkvis granskningsram

- Svenska: en/ett, bestämdhet, plural, verbformer, adjektivkongruens och sammansättningar.
- Engelska: artiklar, tredje person, oregelbundna former, progressiv aspekt och tre typer av sammansättningar.
- Serbiska: kasus, genus, numerus, verb/aspekt, reflexivpartiklar och konsekvent kyrilliska.
- Tyska: artikel/genus, kasus, plural, verbformer, omljud, ß/ẞ och skiftläge där det tränas.
- Spanska: genus/numerus, kongruens, verbperson och tempus; ñ och accenter får inte tas bort.
- Mandarin: måttord, aspekt, negation, ordföljd och eventuell pinyin; svensk tempusböjning ska inte kopieras.
- Japanska: i-/na-adjektiv, verbformer, partiklar, artighetsnivå, kana och långa vokaler.
- Koreanska: verb/adjektiv, slutljudsstyrda partiklar, artighetsnivå, hangul och mellanrum.

De befintliga 40 språkegna övningarna är en start. Fem övningar per språk är inte
fullständig grammatiktäckning. De äldre 80 grammar.*-utkasten måste granskas
mot svarsläge och överlapp med nya övningar före publicering.

## Arbetsordning och färdigkriterier

1. Slutför inventering och betydelsekoppling för unionen av befintliga språklistor.
   Räkna inte svenska listan som hela materialet; klassificera homonymer och dubbletter.
2. Rätta innehållsfynden och slutför direkta/indirekta ledtrådar per ämnesbegrepp.
   Färdig kategori kräver samma avsedda betydelser, inte bara samma antal ord.
3. Granska och implementera ordklass samt grammatiska drag per språk. Håll
   språkegna övningar skilda från översättningsbara ämnesord.
4. Slutför stödspråk, rättning, tangentbord, filter och uppläsning. Testa alla
   aktiverade riktningar samt mobil/iPad och språkbyte mitt i övning.
5. Först därefter: italienska och franska med hela den färdiga ämnesbanken,
   fulla ledtrådar och motsvarande språkegna träningsmål.

Maskinkontroll: `python scripts/audit-language-sync.py --require-ready`.
Den ska för närvarande misslyckas; det visar kvarvarande frågor. En grön kontroll
ersätter inte granskningen av grammatik, kultur, specialövningar eller elevflödet.
Ingen italiensk/fransk flagga eller femordspilot aktiveras för att ge sken av
fullständigt språkstöd medan förarbetet är ofärdigt.

## Italienska och franska – implementeringskrav efter befintlig synk

Gemensamt: utöka språkregister, typer, validator, katalog, etiketter, lokala flaggor,
menyer, tangentbord, normalisering, ljudspråk, export/import och tester från åtta till
tio språk. Svars- och ledtrådsspråk ska vara oberoende; tio språk innebär 90 riktade
språkpar. Allt ska använda befintliga spelkomponenter och lärarflöde.

Italienska: IT-flagga och it-IT för röstval; accenter, apostrofer/elision,
artiklar inklusive il/lo/la och i/gli/le, genus/numerus, adjektivkongruens,
verbformer och hjälpverb. è och e får inte likställas, och po’ ska inte ändras till pò.

Franska: FR-flagga och fr-FR för röstval; accenter även på versaler, ç, œ,
apostrofer/elision och bindestreck där de behövs. Genus/numerus, artiklar,
adjektivkongruens, verbformer, negation och sammandragningar får egna övningar.
Tillåt endast granskade stavningsvarianter; accentborttagning är inte en allmän rättningsregel.

Teknisk spärr att lösa: nuvarande alfabetvalidator godtar som extra skiljetecken
endast mellanslag och bindestreck. Apostrofer och ligaturer måste behandlas
uttryckligen i både validator, tangentbord, svarsrutor och rättning. Lägg inte
bara till två flaggor i språklistan.

## Språkligt underlag

- Spansk kongruens, RAE: https://www.rae.es/sites/default/files/sala_prensa_dosier_gramatica_2009.pdf
- Japanska adjektivtyper/partiklar, Japan Foundation: https://yg.jpf.go.jp/wp-content/uploads/2023/11/Sentence-Patterns-Minna-no-Nihongo-and-IRODORI.20211027.pdf
- Koreanska subjektspartiklar, National Institute of Korean Language: https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=&pageIndex=1&qna_seq=318500
- Franska versalaccenter, Académie française: https://www.academie-francaise.fr/questions-de-langue
- Italienska accenter/apostrofer, Accademia della Crusca: https://accademiadellacrusca.it/it/consulenza/guida-alluso-di-accenti-e-apostrofi-nellitaliano/100

Källorna stödjer språkreglerna, inte en extern granskning av alla spelposter.
