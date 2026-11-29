# Bornholmslek xx:46 – en-AU muntligt innehåll (2026-11-22)

**Status: isolerat oaktiverat källutkast.** Utgått från verifierad GitHub main `d5652f566b2a6f861509e0f0b6055c247cbda8fb`. Ingen runtime-fil, arbetsstatus, nattavstämning eller :16-kod är ändrad. Ingen Cloudflare-deployment har begärts.

## Faktiskt författat innehåll

Källfil: `src/content/soundPlay/en-AU-oral-100-20261122-draft.json`.

| en-AU övning | Nya individuella källmål | Fördelning | Nytt spelbart | Media |
|---|---:|---|---:|---:|
| Räkna orden | 50 unika, naturliga fraser | 10 vardera med 2, 3, 4, 5, 6 uttryckliga ord | 0 | 0 |
| Klappa stavelser | 50 unika målord | 10×1, 20×2, 15×3, 5×4 föreslagna klappdelar | 0 | 0 |

Nya ord/meningar är författade för australiska engelska sammanhang (t.ex. wallaby, koala, bilby, gum tree, kookaburra, beach och lunchbox) snarare än kopierade svenska muntliga facit. Varje källa har unik ID, explicit svarsenhet/antal och `playable:false` samt `nativeSpeechApproved:false`. Inga permutationer räknas som nya grunduppgifter. Inga bilder eller klipp har tillkommit.

## Faktiskt utförd verifiering

- Efter sparning och en redaktionell förbättring återlästes källblob `49b097300e647830a4db146e4d50d78518c4213c` direkt från GitHub.
- **815 faktiskt exekverade V8-källassertioner, 0 fel:** exakt 100 utkast, unika ID/mål, sammanfogningsbara och antalsmässigt korrekta svarsenheter, korrekta fördelningar, två tydliga `false`-flaggor per rad samt inga exakta dubbletter mot mains `englishListeningPath.json` och `englishListeningExpansion20261112.ts`.
- Ett fristående körbart Node-skript är skrivet i `scripts/qa-en-au-oral-100-20261122.cjs`, men **har ännu inte körts med Node i en komplett checkout**. V8-kontrollen är inte ett ersättande projekt-, Vitest-, TypeScript- eller Vite-test.
- Redigering under körningen: `My hat blows` ersatt med den naturligare `My hat falls`; `platypus` som klappmål ersatt med `zookeeper`, vars skriftliga tre delar är tydligare. Platypus finns kvar som förståelig meningsreferens.

## Kvalitetsgrindar före aktivering

En infödd en-AU-talare eller granskare med pålitligt inspelat australiskt uttal måste kontrollera alla 50 klappord och 50 talade fraser. Särskilt *echidna, galah, quokka, boomerang, kookaburra, binoculars, community* och *zookeeper*: de författade delsträngarna är **visuella klappgränskandidater**, inte instruktion att TTS ska läsa varje textbit isolerat. Läs hela ordet med vald australiensisk röst, och granska ljudet när delarna presenteras. Ljudexempel får inte få extra vokaler eller bokstavsnamn.

Kontrollera frasernas naturlighet och ordgränser mot det som faktiskt hörs vid en-AU-TTS; gå igenom barnet/övningens ålder och eventuell bild där sådan tillkommer. Kör sedan Node-skriptet, riktade övnings-/slumptester i Vitest, TypeScript, innehållsbygge, webbläsarprov i smal mobil/dator och faktisk iPad. Integrera inte medan någon nödvändig acceptans är öppen. Ingen utkastpost ska sättas `playable:true` bara för att en källa går att parsa.

## Återhämtning/integrering utan att förlora arbete

1. Utgå från **färsk** main, `AGENTS.md`, `docs/content-review/current-workstream.json` och aktuell :46-plan. Jämför utkastets källmål mot nytillkomna huvudbanksmål och andra utkast. Behåll unika källidentiteter.
2. Utvärdera varje uttal och facit och dokumentera accepterad en-AU-röst och eventuella rättningar. Översätt inte från svenska; denna bank avser just en-AU.
3. Om faktisk integration är möjlig: anslut endast verifierade delblock till befintlig `sentence`/`syllables`-runtime, bygg nödvändig regressionstäckning och kör hela relevanta bygggrindar. Börja med liten aktiverbar etapp och skala kontrollerat. Skriv rätt verkligt `sound-play`-resultat till `overview-runs.json` först när säker sparning verkligen sker. Räkna inte 100 utkast som 100 spelbara.
4. För **main-skrivning** krävs verifierat eget livstidsbundet gemensamt lås, färsk main/fil-SHA och expected-SHA/fast-forward. Konkurrerande ägare eller mismatch betyder ingen main-ändring. Undvik force och blind-merge av denna eller äldre PR.
5. GitHub → Cloudflare är enda publiceringsvägen. Den separata kvällsintegrationen hanterar integrationsskuld och eventuella Cloudflare-kontroller. Ändra inte schema för :16/:46, 23:30 eller 08:00.

## Separat blockeraröverlämning inför 23 november

- **Lås/ägarskap över runtime och status**: gemensam OS-flock-värd var tidigare inte verifierad. Effekt: ingen säker main-integration. Åtgärd: bekräfta gemensam värd och eget lås, färsk SHA och expected-SHA. Ingen användaråtgärd krävs om ansluten miljö kan verifieras.
- **CI/bygg-/produktionsacceptans**: befintliga utkast har tidigare saknat godkänd full Vitest/TS/byggkedja och bevisad aktiv Cloudflare-SHA. Effekt: ej aktiverbart/publicerat. Åtgärd: kvällsintegrationen isolerar aktuella byggfynd, kör verifierbara prov och granskar produktionsversion; eventuell dashboardåtkomst kan krävas.
- **Språk-/enhetsacceptans**: fysisk en-AU-röstgranskning och iPad saknas i denna körning. Effekt: alla 100 är kvar som oaktiverade källkandidater. Åtgärd: kontrollera faktiskt ljud, spela på enheter och integrera små godkända block.

**Nästa oberoende innehållsblock:** fortsätt nästa tunna en-AU-övningsvariant med individuellt författade kontraster (första/sista språkljud eller naturliga sammansättningar) med australiskt uttal och separata käll-/QA-grindar. Ukrainska sist; full slutgranskning efter all utbyggnad.
