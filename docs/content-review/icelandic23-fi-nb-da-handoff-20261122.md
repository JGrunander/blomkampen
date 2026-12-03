# :16 – isländska skolteknikord, finska/norska/danska ledtrådar, 22 november 2026

**Status: isolerat källutkast, inte runtime och inte publicerat.**

## Innehåll och beroenden

- Denna gren innehåller `content/source/icelandic-23-support-fi-nb-da-20261122.json` med **16 exakt länkade skolteknikord × 3 ledtrådsspråk × 2 typer = 48 nya ledtrådspar, 96 texter**.
- Språk: finska `fi`, norska bokmål `nb`, danska `da`. Direkta och vaga ledtrådar bedömdes för vart och ett av begreppen: tangentbord, skärm, skrivare, hörlurar, surfplatta, smarttelefon, laddare, batteri, datormus, webbkamera, router, USB-minne, högtalare, program, webbsida och pekskärm.
- Källan refererar **PR #86** (`content/source/icelandic-23.json`, Git-blob `92ab39f2d78be7baf4b79569890ed4750591825c`) med `entryId`/`conceptId`/`displayWord` i stället för katalogposition. Tidigare kompletterande fyra språk (serbiska/tyska/spanska/franska) ligger i **PR #89**.
- Efter detta är preliminärt alla 16 begrepp täckta med is, sv, en, sr, de, es, fr, fi, nb och da. **Tre planerade kompletterande ledtrådsspråk återstår:** förenklad kinesiska (`zh-Hans`), japanska (`ja`), koreanska (`ko`).
- Isländsk lexikal acceptans saknas för 13 av 16 ord, numerus/böjning behöver granskas på alla, och `HEYRNARTÓL` kräver uttrycklig numeruskontroll. Ingen översättning är godkänd av en oberoende modersmålsgranskare.

## Tester och omfattning

- **338 faktiska V8-assertioner kördes före första GitHub-sparningen**: 16 exakta ID-/begrepps-/svarsreferenser, unika identifierare och 48 separata direkta/vaga ledtrådspar kontrollerades för längd, textskillnad, meningsavslut och att det isländska svaret inte läcker ordagrant.
- Incheckat reproducerbart Node-test: `node --test scripts/audit-icelandic23-support-fi-nb-da.cjs`. Det kontrollerar 16 hårt frysta semantiska länkar och alla 48 par. **Node-testet är ännu inte körd i fullständig projektmiljö.** Om den ursprungliga PR #86-filen laddats ned: `ICELANDIC23_BASE_FILE=/path/to/icelandic-23.json node --test scripts/audit-icelandic23-support-fi-nb-da.cjs` verifierar dessutom dess exakta Git-blob och semantiska länkar; utan den filen markeras just det deltestet som överhoppat.
- Inga app-/Vitest-/TS-/bygg-/TTS-/mobil-/iPad-prov utförda. En strukturellt korrekt källa **är inte** ett spelbart språkblock.

## Integrationsordning

1. Behåll denna PR och PR #86/#89 som spårbara **separata utkast**; gör ingen blindmerge. Fortsätt inom :16 med zh-Hans, ja och ko och individuell språk-/begreppsgranskning.
2. Verifiera aktuell PR #86-käll-SHA, språkvarianter, individuella ordnivåer och begreppskopplingar. Slå samman ledtrådsinnehåll **selektivt**, aldrig med position eller genom att skriva över senare main.
3. Kör sparade Node-tester (inklusive PR #86/#89), innehållsbygge, verkliga språkval och ledtrådsuppslag, ordnivåpolicy, Vitest och produktionsbygge. Låt native-/TTS-/mobil-/iPadacceptans vara öppen tills den är genomförd.
4. Använd enbart befintlig GitHub→Cloudflare-publicering efter säker verifierad main-integration med färsk expected-SHA och bevisat tillämpligt lås. Kontrollera aktiv publicering separat.

## Kort separat blockerarlista till 23 november

| Konkret hinder | Påverkat steg | Nästa åtgärd | Åtkomst |
|---|---|---|---|
| [GitHub Actions startup_failure, issue #78](https://github.com/JGrunander/blomkampen/issues/78) | Automatiska projektprov före main | Kontoägaren kontrollerar Actions permissions/billing och GitHub-support vid kvarstående 0-jobbsstartfel | Repoägare eller GitHub-support |
| Isländska källord och fi/nb/da utan modersmålsgodkännande | Innehållets acceptans | Ordbok/böjningsgranskning per ord och oberoende språkgranskning | Behörig språkgranskare |
| Full projektmiljö/runner saknas | Node-/Vitest-/bygg-/TTS-/enhetstest | Kör de incheckade testen i projektmiljön | Fungerande utvecklingsmiljö |
| Tre asiatiska ledtrådsspråk återstår | Fullständig täckning | Nästa självständiga :16-innehållsblock | Ingen särskild main-åtkomst |

**Inget** i `main`, :46/Bornholmslek, 23:30-/08:00-kontrollerna eller automationsscheman ändrades.
