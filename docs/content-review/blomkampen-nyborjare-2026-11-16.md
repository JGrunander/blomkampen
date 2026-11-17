# Blomkampen nybörjare – Bornholmslekens slutläge (2026-11-16)

## Användarens prioritet
Denna övning är **först i Bornholmslekens utvecklingskö** och **sist i övningsmenyn**. Ägs av timkörningen xx:46; xx:16 ändras inte.

- Användaren vill känna igen exakt den vanliga Blomkampen-vyn, inte en ny blå Bornholmslek-layout.
- Originalets alfabetiska ABC-tangentbord används med samma tangentpositioner. För ett tre-bokstävers ord syns endast **tre korrekta bokstäver + två felalternativ**, samtliga med identiskt utseende före gissning; alla övriga knappar är tomma/inaktiva. Vanlig Blomkampen-bokstavsgissning avslöjar en bokstav var den än finns i ordet.
- Ord med exakt tre bokstäver/skrivenheter och en individuell **superlätt ledtråd**. **50 egna granskade ord per språk** – inte varianter/omkastningar som räknas som nya. Första ordbank svenska. För kinesiska, japanska och koreanska: lokala tre-enhetslösningar och eget input-gränssnitt; inga konstlade västerländska bokstavskrav.
- Behåll blomman, ordluckor, ljud, lätt hint, fel och Nästa/Nytt ord så nära originalspel som möjligt.
- Sista steget efter andra Bornholmslek-övningar, före vanlig Blomkampen Lätt. Ingen automatisk åldersfråga utan separat beslut.

## Verkligt arbete denna tur
Isolerad GitHub-gren: `feat/bornholmslek-nyborjare-20261116`.
Draft pull request: #50.
Källor på grenen: `src/content/beginnerWords.ts` med 50 svenska tre-bokstavsord med olika tecken och lätt ledtråd per ord; `src/pages/BeginnerSoundPlay.tsx`; original-Keyboard med extra valfri `visibleLetters`-filtrering; mode-val sist i `SoundPlayModePicker`; conditional routing i `HangmanGame`; `src/test/beginnerWords.test.ts`.

Kontrollerade före sparning: 50 unika svenska ord; alla exakt tre olika bokstäver; ingen ledtråd innehåller facit som obruten delsträng; endast fem tillåtna ABC-knappar per fråga enligt källlogiken. Detta är käll- och datakontroll, **INTE** körda Vitest/TS/produktionsbyggen eller enhetstester.

## Öppet – måste göras före produktion
1. Kör på riktig kodbas: riktad Vitest, full TSC, lint och Vite/content build; granska/fixa endast faktiskt nya fel.
2. Provspela och visuellt jämför med original på mobil, iPad stående/liggande och dator; säkerställ fem alfabetiskt placerade tangenter, rätt/fel och ljud/replay.
3. Granska svenska 50 frågor pedagogiskt med lätt TTS och lägg eventuellt automatiskt stöd enligt senaste ljudbeslut.
4. Integrera som **sista steg i 'Öva stegvis'** utan att ändra andra lägen, samt säkra språkbyte/fallback.
5. Utöka med 50 individuellt korrekta nya tre-enhetsord plus ledtrådar PER språk, ett språk åt gången, utan maskinöversättning/kvotutfyllnad. Uppdatera meny endast när respektive bank är genomgången.
6. Inga osäkra skrivningar direkt till main. Säkerställ exklusivt ägarskap och färsk main/expected SHA före integration; inga force pushes och ingen dubbel Cloudflare-deploy. Håll PR #50 som arbetsutkast tills kvalitetssäkrat. Markera test, sparad main, build och verifierad publicering separat.

Övriga Bornholmslek-prioriteringar återupptas efter denna högst prioriterade uppgift.

## Uppföljning i isolerad PR – 2026-11-17
- Nybörjarläget spelar automatiskt upp varje ny ledtråd, med fortsatt Hör-knapp. Ljudavstängning och sena fel från tidigare uppläsningar hanteras separat, men faktisk svensk TTS har ännu inte provlyssnats.
- Ångra senaste gissning återställer ordlucka eller felmarkering utan att återställa hela frågan. Nästa/Nytt ord återställer historiken.
- I Öva stegvis leder Nästa efter sista övningen till Blomkampen nybörjare **endast** på språk som har en faktisk 50-ordsbank; övriga språk behåller sitt tidigare flöde.
- Riktad källgranskning har kontrollerat svenskans 50 uppgifter och de nya kodvägarna. Den gamla onåbara `mode === "listen"`-jämförelsen efter tidig return är borttagen för att avlägsna TS2367-risk.
- Endast draft-gren. Ingen full Vitest, tsc, lint, app-/innehållsbyggning, verklig TTS, webbläsare eller iPad kan ännu anges som godkänd. Samordning med GUI Version 4 och färsk main krävs före merge/publicering.

## English source draft – 2026-11-17, separate branch only

- Added `src/content/beginnerEnglishDraft.ts`: 50 different English three-letter words with 50 individually written, concrete starter clues. This source is **not imported into the playable `beginnerWords` registry**. All 50 remain **source drafts, zero new playable exercises**.
- Validated the authored rows before GitHub saving using 400 isolated JavaScript field/choice assertions: three different A–Z answer letters, no duplicate words or clues, no literal answer in the clue, and five-key (3+2) feasibility under four index rotations.
- Fetched the committed branch file back from GitHub and checked an additional 300 source field invariants. Both code steps completed without validation failures. These assertions are **not Vitest**, a full TypeScript build or linguistic/TTS acceptance.
- Added `src/test/beginnerEnglishDraft.test.ts` as an additional Vitest source test; **written but not executed**. The original Swedish 50-word bank remains the only enabled bank.
- New branch commits: `b2adf650619de29ab54e6f0edb834c5410e28ea5` (English draft data), `356b9e0bb130f65682f7b26658a543f15a4905dc` (test source).
- Source audit notes: the beginner page does not yet have the ordinary game's physical keyboard listener; the original Hangman listener deliberately ignores key presses while sound-play is active. The beginner hint shell also still needs real visual comparison with the ordinary game. Neither issue is certified by browser testing here.
- Next quality gate: run actual Vitest, application TypeScript/lint/content/Vite checks, then test native English pronunciation, the five visible keys, clue replay, blank slots, incorrect guesses, undo and course handoff in a real browser/mobile/iPad. Only after language/audio review may the English bank be enabled.
- The branch stays a Draft PR, not main, not Cloudflare production. No changes to :16, schedules, prior Swedish data, Version 4 or the Ukrainian drafts.

## Beginner physical keyboard follow-up – 2026-11-17

- The draft beginner page now handles the real computer keyboard. Its parent HangmanGame intentionally suppresses normal keydown input while Bornholmslek is active, so this was a missing keyboard route. Only the five **visible** answer/distractor keys may register; controls, dialogs, composing text and modifier shortcuts are excluded. Backspace undoes the latest guess without resetting the question.
- Kept `guess`/`undo` wrapped in `useCallback` with explicit hook dependencies to avoid introducing a stale closure or missing hook dependency. This affects only `src/pages/BeginnerSoundPlay.tsx` on the isolated branch, not the ordinary game.
- Added `src/test/beginnerKeyboardPhysical.test.tsx` (four tests authored for empty slots, correct/invisible physical keys, text/dialog focus and wrong-answer undo). **Vitest was not run**; these are test sources, not pass results.
- Source verification fetched both committed word files and the beginner page directly from the PR branch. Exactly 50 Swedish enabled words and 50 additional English **unactivated drafts** passed 700 source-level invariants (word length, unique letters/words/clues, no full answer inside the hint, and 3+2 five-key choice sets across four offsets). This is not native English TTS or child acceptance.
- Draft branch commits after previous handoff: `bfdc6accca403decb50ebc36846c1e70e2b6f01e` (hardware keys), `d05932943517749ed1dfa4519c903dee21879af7` (stable callbacks), `0f396e962f417cad4332e1a9b47c55f775aad161` (new regression test source).
- Main, Cloudflare and the existing Version 4/manual runtime remain unchanged. Full project Vitest/TypeScript/lint/content/Vite, real browser/mobil/iPad and actual TTS are **still outstanding**. Do not mark PR ready or merge based on this isolated source audit.

## EnAU46 – 2026-11-17, säkerhets- och språkbyteskontroll på Draft PR #50

- Arbetet gjordes endast på den befintliga isolerade grenen. Före varje ändring kontrollerades aktuell `main` och grenhuvudet. `main` var `4b1ddb7384947a1e558f8dfecfabd5c1176f5d46`; ingen main-merge eller Cloudflare-publicering utfördes. Inget OS-flock ansågs giltigt mot en overifierad gemensam värd.
- `beginnerChoices` avvisar nu ord om någon av de tre svarsenheterna inte finns på tangentbordet. Detta förhindrar att nya språkbanker av misstag aktiveras med osynliga/felaktiga svarsknappar. Kinesiska, japanska och koreanska kräver fortfarande ett separat, språkgranskat teckenenhetsgränssnitt; de är INTE aktiverade.
- En regression har lagts till för sådana icke-spelbara ord/symboler och för att nuvarande svenska alfabet fortsatt fungerar. Testet är **skrivet men inte kört genom projektets Vitest**.
- I `HangmanGame` återgår Bornholmslekens val till `all` vid språkbyte från nybörjare till ett språk utan godkänd 50-ordsbank. Barnet fastnar därför inte i en tom nybörjarvy. Det ordinarie huvudspelet och andra Bornholmslek-lägen ändras inte.
- Genomförd källaudit direkt från grenens senaste GitHub-filer: 50 svenska aktiverade ord + 50 engelska oaktiverade utkast, 503 fält- och implementeringskontroller utan avvikelser. Separat isolerad TypeScript 5.8.3-kompilering med 33 godkända kontrollfall för val/avvisning/fallback. **Dessa är inte fulla projekt-Vitest-, app-TS-, lint- eller innehålls-/Vite-byggtest.**
- Fortsatt öppet: hela riktiga testkedjan i projektmiljö, visuell jämförelse med originalvyn, fysisk tangentbords- och mobil-/iPad-kontroll, riktiga svenska/engelska röster, språkacceptans, särskilda asiatiska input-lösningar, säker integrationsgranskning mot GUI Version 4, och Cloudflare-kontroll efter eventuell framtida godkänd main-leverans. Ingen ny spelbar grunduppgift räknades i denna tur; engelska 50 står kvar som utkast.
- Befintliga 27 ukrainska utkast och de andra arbetsströmmarna lämnades orörda. Ukrainska ligger kvar sist i språkutbyggnaden, före slutgranskningen.

## EnAU47 – 2026-11-17, begränsad språkredaktion och källaudit

- Den **befintliga** engelska banken om 50 **oaktiverade** ord är genomgången för barnbegriplighet i ett första redaktionellt delblock. Fem mer svårbegripliga eller svåravgränsade ord (BUG, APE, FIN, LOG, JET) har bytts mot BUN, ARM, LEG, LID, DAY. Fyra andra engelska ledtrådar har förenklats eller tydliggjorts: HEN, BAT, CUP och VAN. Ingen automatisk översättning användes. Detta är inte modersmåls-/ljudacceptans.
- En konkret svensk språkrättning: KEX-ledtråden säger nu ”En liten knaprig kaka som du kan äta.” i stället för att grammatiskt låta själva kexet knapra. Svensk 50-ordsbank, ordens stavningar och spelbar status ändrades inte.
- Faktiskt körd isolerad V8-källkontroll från **modifierade** exakta GitHub-källtexter vid 2026-11-17T02:55:31.616Z: 1100 positiva kontrollpunkter. Per ord kontrollerades tre olika tecken, ABC-täckning, ledtrådslängd, ord-/ledtrådsunikhet, frånvaro av utskrivet facit samt fyra femvalskonfigurationer (tre rätta och två fel). 0 källfel. Detta är **inte** körd Vitest, fullständig TypeScript, lint, Vite/content build, verklig TTS, barnacceptans eller faktisk webbläsare/iPad.
- Fortfarande endast svensk 50-ordsbank aktiverad på Draft PR #50; engelskan 50 källutkast, **0 nya spelbara**. Inga tecken-/språklösningar för asiatiska språk eller nya ukrainska arbeten genomfördes. Main/Cloudflare lämnas oförändrade; överenskomna resterande tester och GUI-kollisionsskydd är fortfarande öppna.


## EnAU48 – 2026-11-17, femtangentsregeln i QWERTY-accentmenyer

- Följt upp samma öppna Draft PR #50 mot färsk \`main\` (bas \`4b1ddb7384947a1e558f8dfecfabd5c1176f5d46\`) och redan existerande gren. Ingen alternativ nybörjarkomponent eller ny publiceringsgren skapades.
- Upptäckt ett konkret framtida tangentbordsläckage: när användaren väljer QWERTY på språk med accenter kan en av fem synliga tangenter öppna en accentmeny med **ytterligare tecken** som inte hör till omgångens val. Det bryter kravet att endast tre rätta och två distraktorer ska vara tillgängliga.
- Isolerat ändrat \`Keyboard.tsx\`: \`alternatives(letter)\` filtrerar också accentvarianter genom \`visibleLetters\` när denna nybörjarbegränsning finns. Utan \`visibleLetters\` bevaras originalspelets alla accentalternativ. Det ändrar inte svenskans aktiva bank och aktiverar inte nya språk.
- Sex konkret körda isolerade JavaScript-fall i kodmiljön passerade: fransk och spansk QWERTY med tillåtna respektive otillåtna accentvarianter, alfabetiskt läge och ofiltrerat originaltangentbord. Dessa är **inte** GitHub-Vitest eller faktiska DOM/browserprov.
- Isolerad ändring sparad i branch-commit \`cd2a8b6990ebda34f08f099b37c3d258bce62a50\` via jämförd fil-SHA; denna efterföljande dokumentation är en separat checkpoint. Ingen main-merge, publicering, extra deployment eller OS-flock på oidentifierad delad värd.
- Fortfarande **50 svenska spelbara endast i Draft-grenen**, **50 engelska oaktiverade utkast**, **0 nya spelbara denna körning**. Verklig Vitest, fullständig TS/lint/content-/Vite-byggkedja, provlyssning, original-GUI-jämförelse, fysisk dator/mobil/iPad och språkgranskning återstår. De 27 ukrainska utkasten och GUI Version 4 förblir orörda.


## EnAU49 – 2026-11-17, diskret rättljud vid sista bokstaven

- Arbetet fortsatte på **befintliga Draft PR #50**, samma isolerade gren, med kontroll av PR-huvud, `main` och filernas aktuella Git-blob-SHA. `main` var vid avläsning `4b1ddb7384947a1e558f8dfecfabd5c1176f5d46`. Ingen huvudgrensskrivning, OS-flock på overifierad delad värd, force-uppdatering eller extra Cloudflare-deployment genomfördes.
- Identifierad konkret lucka: den nya `BeginnerSoundPlay`-komponenten visade en rättmarkering men saknade uppspelning av överenskommet **diskret positivt ljud** vid löst ord. Anslutning har gjorts till projektets befintliga `playBornholmslekSuccessTone`, inte en ny ljudfil eller hög applåd.
- Tonen begärs **synkront vid barnets sista korrekta tangenttryckning**, aldrig för enbart en tidigare korrekt bokstav eller ett felval. Befintlig tonhjälpare kontrollerar global ljudavstängning och throttle; nybörjarvyn förmedlar också sitt eget `muted`-värde. Pågående ton stoppas vid ny uppgift, ljudåteruppspelning, språkbyte/avmontering och tyst läge, utan att facit eller bokstavsregler ändras.
- Två riktade DOM-regressionstester har **skrivits men INTE körts** i `beginnerKeyboardPhysical.test.tsx`: ton endast på tredje korrekta bokstaven och mute-parametern till tonspärren. Existing mockade Flower/WordDisplay/Keyboard bevaras; dessa tester är inte verklig webbläsare, TTS eller fysisk ljudacceptans.
- Faktiska branch-commits: `908a79b487ee4c43a34b5c6613c4001bfd66985a` (runtime) och `dd4b4d240679c7ff82445c775fd0cf72cf0f25d6` (regressionstester). **Nya/korrigerade grunduppgifter 0**; svensk bank 50 endast på Draft-grenen, engelska 50 fortsatt oaktiverade källutkast.
- **Testläget**: inget nytt godkänt fullprojekt-Vitest, TSC, lint, content-/Vite-bygge, native ljudprov, browser, mobil eller iPad. Uppföljning kräver dessa verkliga tester, jämförelse med original-Blomkampen och korrekt samordning mot GUI Version 4 innan eventuell säker main-integration. Ukrainska 27 utkast och övriga scheman/arbetsströmmar orörda.

## EnAU50 – 2026-11-17, skydd vid avslutat stegvis flöde

- Inventerat samma Draft PR #50 mot aktuell `main` och källorna på den isolerade grenen. Fynd: `onCourseComplete` i `HangmanGame` gick alltid till `beginner`, även när aktuellt språk inte har en aktiverad 50-ordsbank. Direkt språkbyte hade redan ett separat skydd men täckte inte denna väg.
- Ändringen dirigerar nu till `beginner` endast vid exakt 50 aktiverade språkegna uppgifter; annars till befintligt blandläge `all`. Den ordinarie spelvyn och svenska kursavslut påverkas inte. Ingen engelsk/asiatisk bank aktiveras.
- Nytt Vitest-fall i `beginnerWords.test.ts` för svenska kontra samtliga 11 övriga registrerade språk: testkälla sparad, **inte fullprojekt-Vitest-körd**. Källkods- och logikkontroll måste skiljas från verklig GUI-/TTS-/mobilacceptans.
- Arbetsblock sparat enbart på isolerad gren med expected-head-CAS, inte på main eller Cloudflare. Ingen ändring i ljud-/språkinnehåll, statusöversikt, xx:16, Version 4 eller ukrainska 27 utkast. Fullständiga tester och publiceringskontroll kvarstår.


## EnAU51 – 2026-11-17, ljudväxling utan oavsiktlig reprisläsning

- Avgränsat nytt fynd i Draft PR #50: den automatiska uppspelnings-effekten berodde på `hear`, vars referens ändras när `muted` ändras. Enbart växling av tyst läge kunde därmed starta samma befintliga ledtråd på nytt, trots att frågan inte bytts.
- Rättat `src/pages/BeginnerSoundPlay.tsx` så automatisk uppläsning endast sker vid ny `current` (ny fråga). En aktuell referens till `hear` används, medan ljudväxling bara avbryter aktivt tal, ogiltigförklarar äldre TTS-resultat och stoppar rättljudet. Efter att ljud slagits på igen behöver barnet trycka **Hör** för omspelning; ny fråga har fortfarande direktuppläsning.
- Sparade isolerade grencommits: `7ab2ddc3f3de7efbeb5669cb0564d87e8d387ff1`, `db5682d110d507de1c8fb08e198fadfa1370954c`, `97e286b4c4e2ff7e2450ee275ad6b9c2536361de`, `d0e70a5f1e2ef5fa14857e4323abcd2cde13e902`. Regressionstest **skrivet, inte kört i Vitest**: första talet, mute-stop, unmute utan automatiskt tal, manuell Hör, ny fråga.
- Sju källbaserade GitHub-kontroller passerade efter commit. GitHub Actions-körning `44034608656` på `d0e70a5` är **completed/startup_failure med 0 jobb**: där kördes varken Vitest, full TSC, lint eller byggning. Orsaken till startfelet är ej verifierad; det får inte rapporteras som godkänd CI.
- `main` verifierad oförändrad på `4b1ddb7384947a1e558f8dfecfabd5c1176f5d46`; befintlig PR är fortsatt **Draft**, ingen main-merge/Cloudflare-publicering eller extra deployment. **0 nya spelbara ord**. Svensk 50-bank på arbetsgrenen, engelsk 50-källbank fortfarande oaktiverad. Ingen faktisk TTS-, språk-, barn-, browser-, mobil- eller iPad-acceptans i denna körning.
- Nästa: full projekt-Vitest/TSC/lint/content/Vite och verklig visuell/ljudmässig jämförelse med original-Blomkampen, därefter fortsatt individuell språkgranskning. Version4, xx:16 och de 27 ukrainska utkasten är orörda; ukrainska ligger sist i språkutbyggnaden före slutgranskning.
