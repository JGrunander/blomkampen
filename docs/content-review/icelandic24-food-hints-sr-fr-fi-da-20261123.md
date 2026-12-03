# :16 – isländska pluralledtrådar på serbiska, franska, finska och danska

Isolerat källutkast 2026-11-23. **72 nya ledtrådspar (144 individuella formuleringar), 0 nya spelbara ord eller övningar, 0 publicerat.** Varje språk har 18 direkta + 18 vaga ledtrådar, exakt kopplade med `sourceEntryId` och `conceptId` till samma 18 pluraluppgifter i [PR #100](https://github.com/JGrunander/blomkampen/pull/100). Detta utkast kompletterar [PR #104](https://github.com/JGrunander/blomkampen/pull/104) för nb/de/es; de tre språkens filer ändras inte.

### Bevis / kontroller

- PR #100:s innehållsblob: `29800acaedc7f9f1e30165516947b3fdbcf5c06f` (låst); commit `d4106b8f687a10ba96147500be2beb7b1d140d0f`.
- PR #104:s innehållsblob: `43af29087bc293d7704b2307e4d55bc9781cee65` (låst); commit `970bf0f3e7b35cec3e3c1d2c8144d74cd80e0831`.
- Individuella koncept-/singular-/plural-/övningstypmatchningar mot båda källbankerna: 18 av 18. Separat V8-validering innan GitHub-sparning: 703 assertions, med kontroller för 144 unika formuleringar, inga exakta isländska pluralfacit i ledtrådar, antal och ägarskap.
- Node-test lagras i `scripts/audit-icelandic24-food-hints-sr-fr-fi-da-20261123.test.cjs`; det testet måste faktiskt köras i komplett projektmiljö. Den första V8-kontrollen är inte samma sak som Node-test.

### Kvarstående hinder – 23 november

1. **A – eventuell behörighet:** Ingen ny nekad rättighet verifierad för källgrenen. Om delad projektvärd kräver behörighet, ange vilken värd/behörighet efter konkret åtkomstförsök.
2. **B – integration:** 14 av 18 pluralmål i PR #100 rapporteras överlappa befintliga källor/main. Gör trevägs semantik-/nivå-/ledtrådsjämförelse av dem en gång innan införande. Håll PR #104 och detta paket som tillägg, inte nya pluralposter. Kör Node22/npm ci, riktade tester, content:build, TypeScript/Vitest, fullständigt projektbygge; kräv gemensamt OS-flock samt färsk main + expected-SHA före någon main-skrivning. Följ [Actions-issue #78](https://github.com/JGrunander/blomkampen/issues/78) utan blinda omstarter.
3. **C – slutacceptans:** Språkgranska sr/fr/fi/da individuellt; isländsk BÍN-/böjningsacceptans, TTS, pedagogisk ljud- och nivågranskning samt mobil/iPad-prov återstår. För identiska singular/pluralformer är det särskilt viktigt att prompten inte avslöjar facit.

### Återhämtning

Läs JSON-banken och dess `sourceEntryId` / `conceptId` mot exakt PR #100-blob; lägg till separat efter PR #104 utan att massaktivera eller skriva över äldre ledtrådar. De tre asiatiska ledtrådsspråken (zh-Hans, ja, ko) återstår. Om föräldra-SHA ändrats, pausa koppling, rapportera differensen och återgranska. Inga :46-filer, `main`, historikfiler, automationer eller deployment ska ändras.
