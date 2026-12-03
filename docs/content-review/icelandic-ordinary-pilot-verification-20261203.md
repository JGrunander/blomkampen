# Isländsk ordpilot i Alla ord

Piloten omfattar tjugoen befintliga substantiv på Lätt enligt [beslutet i #118](https://github.com/JGrunander/blomkampen/issues/118#issuecomment-7373725191). Övriga källord och grammatik ligger kvar i källbanken. Samma ID räknas en gång över båda spelytorna. De tjugoen svenska motsvarigheterna finns sedan tidigare. De åtta senast tillagda orden återanvänder samma deterministiska import och båda spelvägarna som de tidigare tretton.

| Isländskt ID och facit | Svenskt ID och facit | Individuell kontroll av ledtrådarnas betydelse |
| --- | --- | --- |
| `is.ordinary.01.06` MÚS | `legacy.sv.0011` MUS | Litet gnagdjur och lång svans. Skåpet och gnagandet stödjer djuret framför datormusen. [Yrða](https://yrda.is/m%C3%BAs/no-kvk) |
| `is.ordinary.01.07` KIND | `legacy.sv.0007` FÅR | Tamdjur med ull. Bräkande och garn förtydligar den vaga ledtråden. [Yrða](https://yrda.is/kind/no-kvk) |
| `is.ordinary.01.11` EPLI | `legacy.sv.0087` ÄPPLE | Färg, träd och kärnhus avgränsar svaret. Varken det isländska facit eller dess stam står i den direkta ledtråden. [Yrða](https://yrda.is/epli/no-hk) |
| `is.ordinary.01.12` EGG | `legacy.sv.0095` ÄGG | Fågel, skal och unge i den direkta ledtråden. Den vaga har gula och genomskinlig vita. [Yrða](https://yrda.is/egg/no-hk) |
| `is.ordinary.01.13` BÓK | `legacy.sv.0183` BOK | Läsbara sidor och berättelse avgränsar den avsedda betydelsen från trädnamnet på svenska. [Yrða](https://yrda.is/b%C3%B3k/no-kvk) |
| `is.ordinary.01.15` SÓL | `legacy.sv.0142` SOL | Stjärnan ger jorden ljus och värme. Skuggor, moln och ritade strålar ger stöd utan ordet. [Yrða](https://yrda.is/stjarna/no-kvk) |
| `is.ordinary.02.02` HÁR | `legacy.sv.0233` HÅR | Hårstrån, kamning och klippning avgränsar det isländska substantivet från adjektivet med samma stavning. [Málið](https://malid.is/leit/h%C3%A1r) |
| `is.ordinary.02.05` NEF | `legacy.sv.0232` NÄSA | Ansiktsdel och luktsinne. Nysning och näsduk fungerar som indirekt stöd på isländska. [Yrða](https://yrda.is/nef/no-hk) |
| `is.ordinary.02.15` RÚM | `legacy.sv.0185` SÄNG | Konkret sovmöbel; ledtrådarna skiljer betydelsen från ”utrymme”. Grundform neutrum singular. |
| `is.ordinary.02.16` LAMPI | `legacy.sv.0188` LAMPA | Konkret ljuskälla; tändning och läsning ger barnnära avgränsning. Grundform maskulinum singular. |
| `is.ordinary.02.25` BANANI | `legacy.sv.0088` BANAN | Avlång böjd frukt, gult skal och skalning avgränsar svaret. Grundform maskulinum singular. |
| `is.ordinary.02.37` LEST | `legacy.sv.0195` TÅG | Sammankopplade vagnar, räls och perrong avgränsar tåg-betydelsen. Grundform femininum singular. |
| `is.ordinary.02.45` SÍMI | `legacy.sv.0209` TELEFON | Apparat för samtal på avstånd; ringsignal ger indirekt stöd. Grundform maskulinum singular. |
| `is.ordinary.06.01` ÍS | `legacy.sv.0153` IS | Fruset vatten; den kalla kuben som smälter i glaset ger indirekt stöd. Grundform maskulinum singular. |
| `is.ordinary.06.19` TÁ | `legacy.sv.0241` TÅ | En liten rörlig del längst fram på foten; strumphålet avgränsar kroppsdelen. Grundform femininum singular. |
| `is.ordinary.07.16` HÚFA | `legacy.sv.0494` MÖSSA | Mjuk värmande huvudbonad; snölek, hjässa och öron ger barnnära avgränsning. Grundform femininum singular. |
| `is.ordinary.09.03` KAKA | `legacy.sv.0100` KAKA | Sött bakverk som gräddas; födelsedag, ljus och skivor avgränsar betydelsen. Grundform femininum singular. |
| `is.ordinary.11.02` GEIT | `legacy.sv.0010` GET | Mindre klövdjur med horn och skägg; klättring och bladätande ger indirekt stöd. Grundform femininum singular. |
| `is.ordinary.11.10` API | `legacy.sv.0019` APA | Primat som griper och klättrar; händer, grenar och banan avgränsar betydelsen. Grundform maskulinum singular. |
| `is.ordinary.11.12` DÚFA | `legacy.sv.0021` DUVA | Kuttrande stadsfågel; torg, smulor och hemflygning ger indirekt stöd. Grundform femininum singular. |
| `is.ordinary.11.22` REFUR | `legacy.sv.0035` RÄV | Vilt däggdjur med spetsig nos och yvig svans; smygandet vid hönshuset ger indirekt stöd. Grundform maskulinum singular. |

AI-språkgranskning 3 december enligt användarens beslut: tjugoen facit och fyrtiotvå isländska ledtrådar bedömda för Lätt. Godkända efter förtydliganden i källan. Fysisk iPad och faktiskt uttal verifieras separat.

## Kör provet

- Kör `npm run build` för standardbygget. Den byggda pilotbanken härleds från det fasta ID-urvalet och samma importplan som används för torrkörning. Bygget kontrollerar att de svenska motsvarigheterna är aktiva och att alla svar och nivåbeslut stämmer.
- Kör `E2E_PRODUCTION=1 npx playwright test e2e/icelandic-ordinary-pilot.spec.ts`. Provet räknar unika ID via spelkön och täcker flagga, namn, Lätt, direkt/vag ledtråd, tangentbord, facit och Nästa. Röstspåret verifierar på anropet vilken språkvariant webbläsaren ska använda.
- Vid godkänd publicering, kör samma spelprov med `node scripts/verify-production.cjs <full SHA> e2e/icelandic-ordinary-pilot.spec.ts` från den byggda kandidatens checkout. Produktionskommandot kontrollerar SHA före och efter och rapporterar väntande om avsedd version dröjer.
