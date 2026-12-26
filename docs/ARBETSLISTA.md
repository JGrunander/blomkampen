# Blomkampen – navet

Senast uppdaterad: 26 december 2026, kl. 12.25. Claude håller listan aktuell. Den ersätter alla tidigare arbetslistor och körinstruktioner. Budget, licenser och integritet i #731 gäller fortfarande.

**Mål:** svenska och engelska blir helt klara först. Sedan får alla språk samma utbud, ett i taget.

## Vem gör vad

| Vem | Gör |
|---|---|
| **ChatGPT** | Tillverkar: texter, ord, övningar och bilder |
| **Claude** | Navet: håller listan, granskar, märker, bygger, testar och lägger in |
| **Joakim** | Godkänner innehåll och beslut |

ChatGPT slår inte ihop något, öppnar inga PR:er, ändrar inte kod, flöden eller hemligheter, och sätter aldrig `approved: true`.

## Mottaget och klart hos ChatGPT

Räkna inte de här som väntande. Gör inte om dem.

| Paket | Läge |
|---|---|
| 25 svenska omskrivna ledtrådar | Granskade av Claude. Väntar på Joakims ja |
| 12 engelska omskrivna ledtrådar | Granskade av Claude från förhandsvisningen. Väntar på Joakims ja |
| 100 engelska Nybörjarövningar (50 Medel, 50 Svår) | Hittade. Claude granskar och kopplar in dem från #750 och kandidatgrenen |
| 10 nya bilder | Väntar på Joakims ja |
| 111 stavelseord, Hastighet och Ångra-pil | Claudes arbete. Räknas aldrig mot ChatGPT:s gräns |

## ChatGPT tillverkar, i den här ordningen

| Nr | Vad | Antal | Körning |
|---:|---|---:|---|
| 1 | De 10 bilder som är kvar i BILDLISTA.md | 10 | :00 |
| 2 | Lista över svenska ord som saknas på engelska. Jämför betydelsen, inte bara id | räknas | :16 |
| 3 | Skriv de engelska orden, med direkt och vag ledtråd | högst 50 per paket | :16 |
| 4 | Engelska: Ta bort en del av ordet, från 18 mot 181 | högst 50 per paket | :46 |
| 5 | Engelska: Börjar annorlunda, från 16 mot 113 | högst 50 per paket | :46 |
| 6 | Engelska: Räkna ord och Räkna stavelser | högst 50 per paket | :46 |
| 7 | Vanliga uttryck: Hej och Hello, i båda riktningarna | 1 pilot | :46 |

Finns färdigt material i en äldre gren används det först. Spara det som ett nytt paket och ange källan.

Gör inte: sortera ledtrådsgrenar (klart), föreslå nytt till de 42 ledtrådar som behåller sin text, beställa ljud, eller arbeta med andra språk än svenska och engelska.

## Så lämnar ChatGPT

- **Text och övningar:** en gren per paket, `drafts/<sort>/<språk>/<paketnamn>`. En sort och ett språk, högst 50 ändringar.
- **Varje ändring har:** id, add/replace/remove, målfil, fält, exakt nuvarande text, ny text, källa, motivering och status.
- **Bilder:** översiktsbild till Joakim först. Efter hans ja en ZIP med WebP 384 x 384, genomskinlig bakgrund, bindestreck i namnen och manifest med sha256.
- Stämmer inte nuvarande text längre görs jämförelsen om. Senaste beslutet gäller.
- Ett godkänt paket ändras aldrig. Gör ett nytt och skriv vad det ersätter.
- **Status:** UTKAST → KONTROLLERAD → GODKÄND AV JOAKIM → I FLÖDET → I SPELET.

## Körningar i ChatGPT

| Körning | Tid |
|---|---|
| :16 huvudspelet | jämna timmar |
| :46 Språklekar | udda timmar |
| :00 bilder, högst fem per körning, bara från BILDLISTA.md | udda timmar |
| 07:55 dagsrapport, högst en skärmsida | varje dag |
| :30, :09, :25, :06 | pausade |

Varje körning läser den här listan, tar ett paket och gör klart det. Avsluta med: klart, kvar, behöver Joakims ja.

**Gräns:** högst tio egna paket som väntar på svar. Bara paket som ChatGPT själv har sparat i en `drafts`-gren räknas, inte Claudes arbete och inte det som står som mottaget här ovanför. Är du osäker på antalet, fortsätt arbeta och skriv det i rapporten. Stanna inte.

## Claude lägger in, i den här ordningen

| Nr | Vad | Läge |
|---:|---|---|
| 1 | 54 bättre bilder (#820) | I SPELET sedan 26/12 kl. 02.16 |
| 2 | Teckenspråkets nya ruta (#819) | I SPELET sedan 26/12 kl. 12.15 |
| 3 | 190 ledtrådar: 125 svenska, 65 engelska (#823) | Märkta, testas |
| 4 | Bildkvittot rättas (#822), sedan snabbare tester (#821) | Godkända av Joakim |
| 5 | Hastighet, Ångra-pil och 111 ord med stavelsefärger | Byggt, väntar på Joakims ja |
| 6 | Flödet: en ledtråd ska kunna bytas mer än en gång | Ska byggas. Stoppar 4 ledtrådar idag |
| 7 | Ljudkoppling mot det privata arkivet | Ska byggas |
| 8 | 10 bättre effektljud: bi, fågel, ko, anka, motor, häst, får, hund, katt, siren | Godkända |
| 9 | 45 nya effektljud som har bild, och 26 av bilderna till dem | Godkända utan lyssning, efter automatisk kontroll |
| 10 | 100 engelska Nybörjarövningar | Ska granskas och kopplas in |
| 11 | Mottagare för Språklekars övningar och för nya ord | Ska byggas |
| 12 | Mottagare för fler språk | Efter svenska och engelska |
| 13 | Resten av designlistan | Löpande |

## Joakim

- [ ] Säga ja eller nej till Hastighet, Ångra-pilen och de 111 stavelseorden
- [ ] Säga ja eller nej till de 37 omskrivna ledtrådarna
- [ ] Titta på de 10 första bilderna
- [ ] Azure: uppgradera till betala per användning och byt till S0, före nyår
- [ ] Lägga in en läsnyckel i Cloudflare för ljudarkivet, när Claude säger till

## Läget i siffror

| Del | Svenska | Engelska |
|---|---:|---:|
| Vanliga ord | 1 357 | 1 085 |
| Nybörjare | 150 | 50 |
| Börjar annorlunda | 113 | 16 |
| Ta bort en del av ordet | 181 | 18 |
| Räkna ord i meningen | 632 | 132 |
| Räkna stavelser | 635 | 140 |
| Rim | 1 089 | 1 024 |
| Slutljud | 1 146 | 1 096 |
| Vad är det som låter | 19 | 19 |
| Ord kopplade till egen bild | 194 | 146 |

Övningarna är spelbara rundor med varianter, räknade i version b55985d5.

## Ljud

- **ElevenLabs:** listan har 100 ljud. 19 finns i spelet, 64 är gjorda och 17 är kvar. De får användas enligt Starter-planen, men hämtas från det privata arkivet.
- **Azure:** de 458 svenska med Sofie, de 96 till Börjar annorlunda och brygga med Mattias gjordes på gratisnivån och läggs inte in. De görs om på S0 med samma texter. Först 5–10 prov, sedan resten efter Joakims ja.
- Inget annat nytt ljud görs.

## Efter svenska och engelska

Vanliga ord idag, mot svenskans 1 357: danska 1 310, serbiska 1 065, franska 1 047, finska 1 045, norska 1 041, tyska 1 024, spanska 999, japanska 363, koreanska 325, kinesiska 318. Isländska tas sist och har 18 utkast. Rim, ljud och stavelser översätts aldrig rakt av. Någon som kan språket granskar först.
