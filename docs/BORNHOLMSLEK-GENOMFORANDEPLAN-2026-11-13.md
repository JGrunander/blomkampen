# Bornholmslek – genomförandeplan 2026-11-13

## Gemensamma krav
Gäller alla nuvarande tolv språk samt senare godkända språk/regionvarianter. Naturljud tas bort ur ljudigenkänning, både mål och felalternativ. Regn och snöstorm exkluderas nu. Tickande klocka exkluderas; endast väckarklocka behålls. Naturord i andra språkövningar omfattas inte av detta borttagande.

## Prioriterad arbetslista
1. Verifiera publicering och byggkedja, inklusive spansk Es01. Skilj sparat, byggt, publicerat och faktiskt speltestat.
2. Sakljud: inventera varje kvarvarande klipp, lyssna på det, bedöm begriplighet för barn, kontrollera bild och samtliga felalternativ. Två rimliga svar innebär att uppgiften ändras eller utesluts. Ingen ord-TTS får ersätta ett sakljud. Ta bort naturljud även i äldre ingångar.
3. Föreslagna ersättningar: hundskall, kattjamande, sax som klipper, dragkedja. Dessa är förslag, inte införda ljud. Ta fram rättighetsklarerade klipp och tydliga bilder; verifiera en ljudkälla, entydigt facit och skilda felalternativ innan aktivering. Inga förväxlingsbara klockor/telefoner/sirener i samma uppgift.
4. Gemensamt spel: ingen automatisk uppspelning där användaren begärt knappstart, synlig replay, stabilt ljud/uppgift/bildplacering vid omförsök, grön rättmarkering, tydlig nästa-knapp som även kan hoppa över, inga avslöjande svar före lösning, rätt ljudvolym och felsvar utan falskt facit. Kontrollera tidigare beslut mot faktisk kod, inte enbart historiska rapporter.
5. Slutför språkvis ordantal, stavelser, rim, sammansättningar, första/sista ljud, ljudsyntes och separat lyssningsminne enligt stödda moment. Facit ska följa talat språk, inte mekaniskt tecken-/blankstegsantal. Källgranskning, riktade tester, vald TTS-röst och fysisk iPad redovisas separat.
6. Språkordning från färsk soundPlayContinuation: sv/en/fi/nb/da öppna QA-punkter bevaras; aktiv es fortsätter efter gemensam sakljudsrättning, sedan fr,de,sr,zh-Hans,ja,ko,is,it,en-US,en-CA,en-AU. Återskapa inga redan införda block. Regional engelska delar bas med egna granskade avvikelser.
7. Inventera osparade Bornholmslek-utkast mot färsk main; återför bara saknade, granskade ändringar. Följ upp felaktiga bilder, översättningar, räknare och saknade moment per språk.
8. Slutgranskning i faktisk spelgång: varje moment, språkbyte, omförsök, replay, saknad röst, ljud av/på, återbesök, mobil, iPad stående/liggande och dator. Kontrollera ord-/ledtrådsspråk där de används. Bevara vanlig ordkatalog, lärarläge och QR. Dokumentera täckning och manuella luckor; byggframgång är inte språk-/ljudacceptans.

## Arbetsmetod för automationen
Arbeta varje befintlig körning :46 i så stora sammanhängande, individuellt granskade block som praktiskt ryms. Ingen fast liten kvot och ingen utfyllnad för antal. Efter en säker checkpoint fortsätt nästa delblock om kapacitet finns. Reservera tid för riktade tester, innehålls-/produktionsbygge, atomisk GitHub-sparning och rapport. Använd färsk main, eget flock på gemensam värd och expected-SHA; stoppa skrivning vid konkurrerande main. Ingen överlappning med GUI-körningen :16. Ett oförändrat fysiskt miljöhinder blockerar bara den kontrollen, inte oberoende arbete.

Varje checkpoint anger verkliga ändrade/nya/borttagna grunduppgifter, varianter separat, språk, tester som körts, öppna ljud-/enhetsprov och konkret nästa steg. Synka current-workstream och overview-runs utan att skriva om historiska resultat.

## Första genomförda blocket
Gemensam generator filtrerar rain,snowstorm,ticking före både mål- och alternativval. Tolv språk × tio kvarvarande uppgifter: 120 körda JS-kontroller, tre distinkta alternativ, facit bland alternativen och inga exkluderade bildval. TypeScript-transpilering utan diagnostik. Ingen faktisk provlyssning, Vitest, full typkontroll, full produktionsbyggnad eller fysisk iPad i detta block.

## Separat ägarskap, leverans och slutbesked – användarbeslut 2026-11-13
- **Bornholmslek – xx:46** äger ENBART Bornholmslekens samlade språk-, ljud-, bild-, övnings-, spelgångs-, test- och regionvariantlista. Ordinarie ordspel, språk/grammatik och hela huvudlistan tillhör **xx:16**, som fortsätter oberoende även om Bornholmslek slutförs. Inga överlappande filskrivningar.
- Varje granskad och verifierad Bornholmslek-kontrollpunkt sparas direkt på säker GitHub main; befintlig GitHub→Cloudflare-integration utlöser bygge. Ingen manuell dubbelpublicering och ingen väntan till 23:30. Kvällskörningen 23:30 avstämmer båda listorna, är inte en andra innehållskörning.
- Ge separat slutbesked **först** när samtliga överenskomna språk/regionvarianter och moment fungerar och relevanta verkliga ljud-/röst-, webbläsar- och enhetsprov har godkänts. Ett källtest, kodkontroll eller grönt bygge är inte fullständig acceptans. Så länge sådana prov saknas fortsätter xx:46 med tydlig delstatus och öppna prov.
- Först efter verkligt slutgodkännande avaktiveras **endast** xx:46-automationen; xx:16 och 23:30 lämnas orörda. Inget påhittat slutdatum.

## Rapportkontrakt och isländsk säkerhetsgräns – Is02
- Alla `sound-play`-rader i `overview-runs.json` måste explicit ange `newEntries: 0` och `reviewedPairs: 0`. Detta kontrolleras även för äldre rader vid bygge/översiktsprojektion; ljudövningar räknas aldrig som vanliga katalogposter eller katalogledtrådar. `baseTasks` och `variants` är antal **spelbara** övningar; oaktiverade utkast räknas separat. `publishedEntries: null` betyder omätt katalogtotal och är inte bevis för noll.
- Is02: 36 fraser och 47 stavelseord i isländsk källbank har 460 självständiga JS-strukturassertioner utan fynd. **0 spelbara** tills säker ljudleksspecifik språkregistrering, ljud-/språkacceptans, integration och tester faktiskt gjorts. Inga nya ljud eller bilder aktiverades.
- Nya kontrollpunkter skrivs med verkligt ISO-8601-klockslag. Äldre datum som bara innehåller dag ändras inte retroaktivt utan tidskälla. Modersmåls-/TTS-, webbläsar-/iPad-, Vitest-/typ-/byggkontroller får aldrig härledas från käll-JS-assertioner.

## Is03 – isländska första ljudet (endast källutkast)
- 25 nya, individuellt namngivna första-ljud-uppgifter fördelade över fem enkla ljudfamiljer /m, h, f, s, p/ (fem per grupp). Varje facit har en annan ledtrådsbild i samma familj samt två felalternativ med andra initialljud och olika bildetiketter. Fonetisk källa och begränsningar finns i `src/content/soundPlay/is-onset-draft.json`.
- Undvik att automatiskt jämställa <hv/hj/hl/hn/hr> med /h/; isländska har kontextberoende h- och k-uttal. Denna källkod är fortfarande inte en isländsk språkregistrering och får inte räknas som aktiva ljudspel. Is01/02:s 83 källutkast + Is03:s 25 = 108 utkast, **0 spelbara**, inga nya ljudklipp.
- Körda kontroller: 313 fristående JavaScript-källassertioner mot uppgifternas struktur, unika bilder och entydiga alternativ. Vitest-test författat men inte exekverat. Isländsk TTS/modersmål, ljud-/bildacceptans, byggen, browser/iPad fortfarande öppna.

## Is04 – isländsk ljudsyntes (endast källutkast)
- 20 separat utvalda ljudsyntesord med uttryckliga stavelsedelar från Is01, 20 olika föreslagna bildetiketter och två semantiskt skilda felalternativ per uppgift. Inga genererade kopior eller uppspelade/införda ljudklipp. Författad källa: `src/content/soundPlay/is-blend-draft.json`.
- 308 fristående JS-källassertioner passerade. Ett riktat Vitest-test har skrivits men inte körts. Stavelseuttal måste godkännas av modersmålstalare och faktiskt provlyssnas innan dessa kan bli talade ljudsyntesövningar. Källans övningskandidater är uttryckligen markerade `audioApproved: false`.
- Isländska nu 36 fraser +47 stavelseord +25 första ljud +20 ljudsynteser =128 **källutkast**, fortfarande **0 spelbara**; inga nya bilder/ljudfiler och ingen ändring av vanliga ordspelets språkregistrering. Slutbeskedet är öppet.

## Is05 – isländska rim, fortfarande enbart källutkast
- 14 individuellt utvalda målord i fem föreslagna rimklasser (-ól 6, -ók 2, -ús 2, -aka 2, -iskur 2), med unik ledtråd per fråga och 28 uttryckligt valda, icke-rimmande felalternativ. Källa `src/content/soundPlay/is-rhyme-draft.json`, ej aktiverad adapter `src/content/icelandicRhymeDraft.ts`.
- Källkontroller: 173 faktiska fristående JavaScript-assertioner, noll strukturfel. `src/test/icelandicRhymeDraft.test.ts` är författad men **inte exekverad i Vitest**. Rimförslagen, särskilt -ús/-aka/-iskur, kräver modersmålsgranskning och faktisk is-IS TTS innan användning; bilderna är provisoriska, inga nya ljud aktiverades.
- Isländska nu 142 källutkast (36 ordantal,47 stavelser,25 första ljud,20 syntes,14 rim), fortfarande **0 spelbara**. Sista ljud, ljudrättigheter, sakljud, språkregistrering, TSC/bygge, browser och fysisk iPad är öppna. Vanlig ordkatalog och xx:16 orörda.


## Is06 – isländska sista ljudet (endast källutkast)
- 21 nya individuellt valda övningsfrågor för att känna igen sista **talade ljudet** med explicit ledtråd och 42 individuellt utsedda felalternativ. Fem försiktiga och preliminära ljudklasser (skriftslut l, s, k, a och r); exakt uttal är **inte godkänt**. Faktisk slutavtoning av /l/ och /r/ kan variera med paus och yttrandeposition, enligt källorna i `src/content/soundPlay/is-ending-draft.json`. Detta är en ljudklasshypotes, inte en generell regel att sista bokstaven = sista ljudet.
- 361 fristående JavaScript-strukturassertioner passerade utan fel; `src/test/icelandicEndingDraft.test.ts` författat men inte kört som Vitest. Alla 21 mål har unik bildnyckel, ett ledord inom sin föreslagna ljudklass och felbilder med skilda preliminära ljudklasser och semantiska kategorier. Bildnycklar är provisoriska och kräver barns förståelse/egen licens- och bildacceptans före aktivering.
- Isländska har nu **163 källutkast** (36 ordantal, 47 stavelser, 25 första ljud, 20 synteser, 14 rim, 21 sista ljud), fortfarande **0 spelbara**; inga nya ljud/bilder är aktiverade och inga språkregister eller vanliga spelposter har ändrats. Is-IS TTS, verklig avlyssning, native-speaker granskning, Vitest/typ/bygge, verklig browser och fysisk iPad är öppna. Koppla inte in källutkasten förrän ljud, bild, facit, språkregistrering och spelgång har kontrollerats.

## Is07 – gemensam isländsk bildsemantik och körbar källaudit (fortfarande inte spelbar)
- Vid tvärmomentgranskning av 54 olika bildsatta ord i onset, syntes, rim och slutljud återfanns två bildkonflikter över totalt 19 överlappande ord: **mamma** hade 👩 respektive 👩‍👧 och **matur** hade 🍱 respektive 🍽️. Tre källreferenser är harmoniserade: mamma → 👩‍👧 i onset och syntes samt matur → 🍽️ i syntes. Övriga bildkällor och alla 163 utkast bevaras.
- `scripts/audit-icelandic-source.cjs` gör ett oberoende, installationsfritt strukturellt källprov av alla sex övningsmoment, inklusive ordgränser, stavelsedelar, facit, distractor-ljudgrupper, bildtrior, dubbletter och en konsekvent bildnyckel per isländskt ord. Den genomfördes i JS på aktuella källobjekt med **1232 assertioner / 0 fel** och ett separat negativt regressionstest som fångade den gamla matur-konflikten. Körning i faktisk Node-projektcheckout och Vitest kvarstår; `src/test/icelandicDraftBankIntegrity.test.ts` är författad men ej körd.
- Isländska **163 enbart källutkast**, **0 spelbara** och `complete:false` är oförändrat. Varken rättigheter, bildacceptans för barn, riktig is-IS-uppläsning, modersmålstalare, fonetisk QA, browser eller fysisk iPad är godkända. Detta är bild- och kodstrukturarbete, inte språkregistrering.
- Båda arbetsströmmarna ska fortsatt vara separata; xx:16 och 23:30 berörs inte. Ingen dubbel Cloudflare-deployment.

## Is08 – bildentydighet mellan olika isländska ord
- 163 utkast, 0 spelbara. Trots Is07:s ord-för-ord-bildkonsekvens delade `matur` (mat) och `diskur` (tallrik) 🍽️; `saga` (berättelse) delade 📖 med `bók/bókin`. 4 preliminära referenser ändrade: `matur` → 🍱 i 3 moment och `saga` → 📜 i 1. Bilderna är INTE barn-, språk- eller licensgodkända.
- `hundur/hundurinn`, `fugl/fuglinn`, `bók/bókin` har gemensamt semantiskt bildsvar även om uttalat ord skiljer sig. Bevara aliasfamiljer; presentera ALDRIG medlemmarna som konkurrerande svarsikoner. Unika ikoner skulle inte i sig legitimera sådana felalternativ.
- Källrevision: 1334 faktiskt utförda V8-JS-assertioner och 3 negativa tester, 0 fel. Två Vitest-fall författade men EJ exekverade. 0 nya grunduppgifter, 0 ljud och 0 aktiverade bildfiler. Ingen Node-, TSC-, build-, TTS-, webbläsar- eller iPad-acceptans. Ingen Cloudflare-dubbelpublicering. xx:16 och 23:30 orörda.
