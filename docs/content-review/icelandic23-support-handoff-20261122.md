# Isländska skolteknikord – ledtrådsutbyggnad, extra :16, 2026-11-22

Status: **spårbart källutkast, inte införda eller spelbara ord**. Ägare: vanliga Blomkampen :16, inte Bornholmslek :46.

## Beroende och material

- Beroende: [PR #86](https://github.com/JGrunander/blomkampen/pull/86) innehåller 16 isländska skolteknikord i `content/source/icelandic-23.json`. Källfilen lästes på blob `92ab39f2d78be7baf4b79569890ed4750591825c`; använd **inte** position i katalog som länkning. Ledtrådar länkar genom `entryId`, `conceptId` och `displayWord`.
- Denna separat isolerade gren tillför **32 serbiska/tyska ledtrådspar** i `content/source/icelandic-23-support-sr-de-20261122.json` och **32 spanska/franska ledtrådspar** i `content/source/icelandic-23-support-es-fr-20261122.json`.
- 16 refererade ord × fyra kompletterande språk × två skilda ledtrådstyper = **64 nya ledtrådspar / 128 formuleringar**. Inga nya ord. Ingen runtime-fil, katalogshard, ordnivåbank eller appkod ändrad.
- De ursprungliga is/sv/en-ledtrådarna förblir i PR #86. Av de tio då återstående ledtrådsspråken är fyra preliminärt skrivna här. **Sex återstår:** zh-Hans, ja, ko, fi, nb, da.
- `publishedEntries: 0`, `newWordEntries: 0` och `stage: source-only-draft-not-runtime` är avsiktliga.

## Utfört och faktiskt verifierat

- Alla 64 direkta och vaga par skrevs för sitt specifika begrepp och granskades redaktionellt, med ordens skilda betydelser i åtanke (t.ex. fysisk datormus kontra djur; laddare kontra batteri; webbsida kontra webbplats; högtalare kontra en person).
- 163 lokala V8-assertioner kördes på serbiska/tyska paketet och 162 på spanska/franska paketet före sparning. Ytterligare **243 V8-assertioner** kördes på GitHub-återlästa filer jämförda med PR #86 (ID, koncept, exakt svar, ledtrådspar, läckage, käll-SHA) utan avvikelser. Detta är **inte** Node-/Vitest-/bygg-/enhetstest.
- `scripts/audit-icelandic23-support-sr-de.cjs` och `scripts/audit-icelandic23-support-es-fr.cjs` sparades som körbara Node-regressionstester, men **har inte exekverats** i denna körning. Testerna är fristående källkontroller och ger inte bevis för verklig appspelbarhet.

## Integrationsordning och säkert återupptagande

1. Bevara PR #86 och denna PR som separata utkast medan de sex återstående ledtrådsspråken och isländsk ordklass/genus/böjning granskas. Den aktuella ordbokskontrollen i #86 omfattar bara tre av 16 huvudord; behandla återstående tretton samt ljuduttal som öppna kvalitetsgrindar.
2. När alla språk är färdiga och modersmålsgodkända: läs färsk `main`, originalfilens aktuella `entryId`/`conceptId`, och verifiera käll-SHA/semantiska länkar. Kombinera dessa fyra kompletterande översättningspar för varje av de 16 posterna; **skriv inte över** andras senare ändringar och använd inte blindmerge. Utkastens separata JSON-filer är återhämtningskälla.
3. Med fullständig och säker projektmiljö: kör `node scripts/audit-icelandic23-support-sr-de.cjs`, `node scripts/audit-icelandic23-support-es-fr.cjs`, innehållsbygge, verkliga uppslag för alla ord-/ledtrådsspråk, nivågrind, Vitest, produktionsbygge samt ljud-/mobil-/iPad-acceptans. Inga obligatoriska tester får hoppas över.
4. Integrera enbart efter kollisionsskydd och projektets expected-SHA/låsregler; publicera endast via befintlig GitHub→Cloudflare-väg och verifiera aktiv produktion separat.

## Kort blockerarlista inför 2026-11-23

| Hinder | Påverkat steg | Nästa konkreta åtgärd | Krävd åtkomst |
|---|---|---|---|
| GitHub Actions `startup_failure` med noll jobb (se [issue #78](https://github.com/JGrunander/blomkampen/issues/78)) | Automatiserade QA-resultat saknas | Kontrollera GitHub Actions-inställningar och kontobudget, eskalera till GitHub Support vid fortsatt fel | Repoägare/administratör kan behövas |
| Isländsk lexikal och modersmålsgranskning saknas | Godkännande av svar, genus, böjning och ledtrådar | Granska ord för ord i #86 tillsammans med denna PR, därefter dokumentera godkännande | Behörig språkgranskare |
| Full projektmiljö saknas här | Node-/appbygge och ändringspublicering | Kör incheckade tester och hela appkvalitetskedjan i rätt arbetsmiljö | Miljö med kod + verktyg |
| Sex ledtrådsspråk återstår | Språktäckning före runtime | Fortsätt nästa oberoende innehållsblock i :16-kön | Ingen särskild skrivrätt till main behövs för isolerat utkast |

Ingen ändring i `main`, :46-banker, automationsschema, 23:30-kontroll eller 08:00-varning.
