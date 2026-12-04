# Bornholmslek – xx:46 – en-AU oaktiverat innehållsblock, 23 november 2026

**Status: isolerat källutkast på GitHub-gren, inte införda eller spelbara uppgifter.**

## Levererat innehåll

Denna gren innehåller **60 självständiga Räkna orden-fraser** och **62 självständiga Klappa stavelser-mål**, totalt **122 nya en-AU-källkandidater**. Varje fras har explicit ordsekvens och facitantal. Varje klappmål har ett explicit förslag till skriven stavelseuppdelning, antal, ID och markerade öppna fonologi-/röstgrindar. Det finns inga svarsomkastningar eller extra kombinationer som räknas som nya grunduppgifter. **0 nya spelbara; 0 bilder; 0 ljudklipp; 0 aktiverade språkregister**.

Primär källa: `src/content/soundPlay/en-au-oral-20261123-draft.json`. Lokal reproducerbar granskning: `scripts/qa-en-au-oral-20261123.cjs`.

## Dubblettkontroll och föregående utkast

Jämförelsebas GitHub main `06fc544822c4979dde468b6ad294612c014c8d27`, `src/content/englishListeningPath.json` och `src/content/englishListeningExpansion20261112.ts`. Aktiva engelska meningar, stavelseord och de extra källposterna var spärrar mot identiska mål.

Dessutom jämfördes innehållet med **den tidigare, separat bevarade 14:00-källpaketfilen** `bornholmslek-enAU-20261123-1400-kallutkast.zip`, SHA-256 `c36ca15a96161f8043f2408d73aa9b798bcddd2e393c79d2de0bb07af7e084af`. Det föregående paketets 250 individuella fraser och 250 stavelseord jämfördes på exakta normaliserade målord. **0 fraskollisioner; 31 ursprungligen föreslagna stavelsemål som redan fanns ströks före slutleverans**, ersatta av andra naturliga kandidater. Stavelseskrivningarna *beachball* och *gumtree* togs också bort redaktionellt eftersom de ofta skrivs som två ord. Inga tidigare filer har ändrats eller överlagrats.

## Kontroller och accepterans

- Source-only V8/JavaScript-strukturkontroller kördes mot den färska JSON-källan: unika ID, avaktiverade flaggor, facitantal, rekonstruerad ord- och stavelseföljd samt dubblettspärrar. Senaste valideringsomgången: **550 assertions utan fel**.
- Ett körbart separat Node-test med **5 testfall** har skrivits och sparats. **Det har ännu inte körts i Node** för GitHub-grenens slutversion. Kör `node --test scripts/qa-en-au-oral-20261123.cjs` från projektroten i en riktig checkout.
- Ingen riktig en-AU TTS-avlyssning, modersmålsbedömning av stavelseindelningar, full Vitest, TS-/produktionsbygge, verklig browser, iPad eller barns bild-/språkacceptans har gjorts. Källans förslag får inte kallas fonetiskt godkända eller spelbara.

## Nästa åtgärder

1. Fortsätt med nästa oberoende en-AU-innehållsblock i **Sista ljudet och lyssningsminne**, med jämförelse mot föregående 14:00-pakets 1 400 olika ID. Prioritera tunnare moment mot 250 och därefter 500 per variant.
2. Separat kvällsintegration: verifiera ensam ägare och livstidsbundet gemensamt flock, läs aktuell main, kontrollera inga överlapp, gör expected-SHA/Fast-forward och kör hela relevanta tester. **Ingen blind merge av PR #69.**
3. Granska varje en-AU-uppgifts verkliga uppläsning och pedagogiska facit, följt av riktad React/Vitest, full byggkedja, mobil/iPad och först därefter aktivering, `overview-runs.json` och Cloudflare-verifiering.

## Kort blockerarlista för 23 november

| Fel/brist | Påverkat steg | Nästa säkra åtgärd | Eventuell tillgång |
|---|---|---|---|
| Gemensam flock-värd ej verifierad | Main-integration | Kvällsintegratören verifierar delad värd/ägare och tar eget lås; färsk SHA, inga force-skrivningar | Verifierad gemensam exekveringsmiljö |
| Riktiga en-AU röster och stavelser ej provlyssnade | Aktivering/facit | Lyssna med faktisk regionröst och lokalt sakkunnig; markera eller rätta varje avvikelse | en-AU röst och fonologisk acceptans |
| Full appmiljö/provspelning saknas | QA/publicering | Kör Node-test, projekt-Vitest/tsc/build och verklig mobil/iPad efter säker källintegration | Projektmiljö/enheter |
| PR #69 har överlapp med UI som redan införts | Säker selektiv integration | Jämför fil-/blob-diff mot färsk main och återanvänd endast saknad granskat innehåll | Repo-granskning; [PR #69](https://github.com/JGrunander/blomkampen/pull/69) |

**Scheman :16/:46/23:30, språkordning, användardata, main och Cloudflare lämnades orörda i detta arbetsblock.**


## Integrationsavstämning 24 november 2026, :46 (02:46)
Kandidat från main `8cd1a6bdc0f2c4bb701572e99b2458e792f45670`; historiska författarsiffror ovan avser ursprungs-PR. #109/#111/#112/#116: 413 råa rader, 55 dubbletter mot main eller tidigare val i gruppen avlägsnade endast i kandidat. 252 meningar + 106 klappmål = 358 behållna källrader, 0 nya i main, 0 nya spelbara. #112: 46/12; #116: 56/53. ID och individuella segment på bevarade uppgifter oförändrade. Ursprungliga grenar bevaras. Inga antal-konflikter i de 55 exakta träffarna. Lokal 1750-ZIP jämförd mot dessa 358: 3 menings- och 32 klappmålsträffar; bevara GitHub-ID en gång när ZIP integreras, jämför segment vid faktisk språkacceptans. Övriga en-AU-PR kvar för global jämförelse. Särskilt lunch box(es), sun hat, gum tree och sammansatta bildord pencilcase/schoolbag/gumtree/sunhat/spiderweb/pinecone behöver faktisk regional ordgräns-/benämningsgranskning. Inga runtime-/historikändringar, aktivering eller nya medier. Varken full app-QA eller en-AU-röst/barn-/enhetsacceptans är slutförd.
