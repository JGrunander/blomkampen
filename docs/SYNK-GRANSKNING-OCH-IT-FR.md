# Granskning av befintlig synkning

**Ny prioritet från användaren:** franska först. Franska är nu infört med 720 poster (673 ord/uttryck och 47 övningar); se [FRANSKA.md](FRANSKA.md). Nedanstående etappstatus beskriver granskningen före införandet. Aktuella antal finns i täckningsmatrisen och den maskinella kön.

Beslut 2026-10-25: färdigställ och granska befintlig synkning först; lägg därefter
till italienska och franska med samma spel, full begreppstäckning och egna språkregler.
Denna rapport är en full maskinell inventering och en riktad manuell granskning,
inte ett intyg om att varje befintlig översättning är språkligt korrekt.

## Verifierat nuläge

Källbas för denna etapp: dc864ac9efffd127fc74db93fd4ba3e8f3401592.
Aktuellt: 3 278 publicerade poster, 321 utkast/granskningsposter och
246 begrepp med exakt en publicerad motsvarighet i alla åtta språk.
De fem nyare språken har 251 poster vardera.

Djur (63), Kroppen (35), Handlingar (25), Känslor (20), Hemma (29),
Yrken (25) och Kläder (26) har gemensamma kopplingar. Hemma, Yrken och Kläder
har i denna etapp fått 80 gemensamma betydelser och direkta/indirekta ledtrådar.
Garage/garagedörr, entré/hall, altan/stenlagd uteplats/gård och manschetter/hängslen
är separata betydelser. Engelska busschaufför och serbiska flerordsuttryck har
preciserats. En identisk serbisk brandmansdubblett har bevarats som utkast.

Samtliga publicerade poster har nu explicit ordklass eller typ av språklig enhet.
En ordkontrollerad granskningsmanifest skyddar äldre klassningar mot oavsiktliga
ordbyten. Tempus och sammansättning är separata träningsmål; exempelvis kan
ICE-COLD ingå både i adjektivträning och sammansättningar med bindestreck.
Filtren och ledtrådskortet härleder inte publicerade ords klass från ämnet.
Detta är en AI-granskning av klassningen, inte sakkunnig certifiering av alla ledtrådar.

Alla 40 språkegna grammatikövningar har nu översatta instruktioner i alla åtta
stödspråk. Endast övningsmeningen och grundformen behålls på träningsspråket.

Mat, natur och saker är delvis synkade. Färger, skola, familj, högtider och sport
återstår, liksom geografi, kultur, äldre grammatik och specialövningar.
Den vanliga ämneskön innehåller fortfarande 814 poster; det är inte 814 unika ord.
Italienska/franska är inte införda eller klarmarkerade. Full matris finns i
ORDSYNKNING-TACKNING.md.

Verifierat: innehållsbygge; 84 djur-/kroppsbegrepp med 5 376 ledtrådspar;
djurens 4 032 par; de 80 nya betydelsernas 5 120 par inklusive indirekta ledtrådar;
40 grammatikövningar med 320 översatta instruktioner; faktiska runtimefilter;
CJK-svar och läckagekontroll; återimport utan ändrat innehåll.
Full appbyggnad, Vitest, browser-/mobiltest och driftsättning är inte verifierade
för denna etapp.

## Konkreta fynd och beslut

| Fynd | Bedömning | Åtgärd/status |
|---|---|---|
| Saknad explicit ordklass | Noll publicerade poster saknar klassning nu | Ordklass och enhetstyp finns per post; ledtrådsgranskningen är separat |
| 814 poster i vanliga ämneskategorier har kvar någon synk-/metadatafråga | Köposter är inte unika saknade betydelser; samma betydelse kan finnas under flera äldre ID:n | Genererad postkö i LANGUAGE-SYNC-AUDIT.json |
| Tidigare kategoribaserad ordklassreserv | Känslor behöver inte vara adjektiv; artiklar, partiklar och bokstäver är inte automatiskt substantiv | Ersatt för publicerade filter och ledtrådskort med explicit metadata |
| Tempus och sammansättningar ligger i samma menytyp som ordklasser | Blandar grammatiskt begrepp med träningsmål | Infört learningGoals för tempus och sammansättningar; mer grammatik återstår |
| Nya grammar-completion-verb har inte egna tempusmetadata | De kan hamna under Verb men missas av äldre Tempus-filter | Tempusmål införda och runtimefilter testade |
| Stödspråk för de 40 nya språkövningarna översätter ramen men behåller hela originalprompten | Användaren får inte alltid den grammatiska instruktionen helt på stödspråket | Genomfört för samtliga 40 övningar och åtta stödspråk |
| legacy.sv.0582 GARAGEDÖRR, en.0582 GARAGE, sr.0582 ГАРАЖА | Dörren och byggnaden är olika begrepp | Genomfört i alla åtta språk |
| legacy.sv.0163 ÄLV, en.0163 STREAM, sr.0163 ПОТОК | Olika storlek/betydelse hos vattendrag | Separera/precisera betydelser före gemensam koppling |
| legacy.sv.0585 ENTRÉ, en.0585 HALLWAY, sr.0585 ХОДНИК | Ingång och korridor/hall är inte samma betydelse | Betydelser och ledtrådar är nu separerade i åtta språk |
| legacy.sv.0487 VATTENPO | Avhuggen svensk stavning | Rätta till VATTENPOLO och testa återimport; ännu kvar i aktuell katalog |
| Kinesiska måttordsövningar kan ha flera språkligt möjliga svar | En generell mening kan tillåta exempelvis 个 eller 位 | Personövningen preciserar det allmänna måttordet och utesluter 位/名 |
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
