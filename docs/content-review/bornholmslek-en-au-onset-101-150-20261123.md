# Bornholmslek en-AU – Första ljudet 101–150, 23 november 2026

**Status:** isolerat redaktionellt källutkast. Inte anslutet till runtime, inte spelbart och inte publicerat. Bas: GitHub `main` `d5652f566b2a6f861509e0f0b6055c247cbda8fb`.

## Nytt innehåll

- 50 manuellt valda cue–facit-par för Första ljudet, ID 101–150.
- 50 olika ledord och 50 olika facitbilder. Första ljud betyder första fonem, inte första bokstav.
- Täckning av vokalstarter och konsonanterna `/b d f g h dʒ k l m n p r s θ ʃ tʃ t v w j z/`, inklusive tydliga kluster där barnet fortfarande lyssnar på första fonemet.
- Varje post har talad fråga, föreslaget första fonem, tre bildalternativ, rätt index, individuell bedömning och felalternativsmotivering.
- Svarspositioner 17/17/16. Alla acceptansflaggor är `false`.

## Jämförelse och tester

Källbanken jämfördes i båda riktningarna mot **328 kända onset-par**: 263 rader i `main`-granskningen `sound-play-en-02.json` och 65 rader i PR #88. Den första jämförelsen hittade den omvända kollisionen `moon → mango` mot en äldre `mango → moon`; den nya raden ändrades till `milk → mango`. Slutjämförelsen gav **0 exakta eller omvända par-kollisioner**, **0 saknade bildnycklar** och **0 svarsrader med dubblerad bildsymbol**.

Kört lokalt med Node 22:

```sh
SOUND_PLAY_IMAGE_FILE="$PWD/test-fixtures/englishSoundPlayPictures.fixture.json" node --test scripts/qa-en-au-onset-101-150-20261123.cjs
```

Resultat: **5/5 testfall godkända**. Testerna verifierar 50 poster, ID 101–150, unika ledord/facit/par, 17/17/16 facitpositioner, tre olika befintliga bildsymboler, att felbilderna börjar med andra fonem och att alla acceptansspärrar är kvar. Sex felmutationstyper upptäcktes: fel facitindex, dubbelt ID, saknad bild, felalternativ med samma onset, för tidig aktivering och saknad individuell bedömning.

Den separata källjämförelsen genomförde 300 radvisa kontroller mot den återlästa riktiga bildblobben `658193b306c0b690234961d9b123e5994ac80183` och de två pinnade jämförelsekällorna.

## Öppet före spelbarhet

- Ingen australisk modersmåls- eller faktisk TTS-granskning. Vokalstarter, `/r/`, `/j/` och kluster måste höras med den valda rösten.
- Ingen barn-/bildacceptans, Vitest, TypeScript, content-/Vite-build, Playwright, mobil, dator eller fysisk iPad.
- Ingen samlad jämförelse mot den ordinarie :46-körningens nyaste lokala 1 300-paket, som inte var åtkomligt här.
- Ingen `main`-commit eller produktion.

## Återhämtning och nästa steg

1. Hämta JSON, QA-skript och detta dokument från utkastgrenen.
2. Kvällsintegrationen jämför stabila ID:n, cue–facit i båda riktningarna och fonemsemantik mot det senaste 1 300-paketet. Räkna inte global total före denna kontroll.
3. Provlyssna och godkänn varje rad med vald en-AU-röst; ändra eller ta bort tveksamma rader radvis.
4. Kontrollera varje facitbild och båda felbilderna på stående mobil, iPad och dator.
5. Kör QA mot full bildbank samt riktad Vitest, TypeScript, content-build, full build och Playwright i komplett checkout.
6. Integrera bara ett godkänt delblock via ordinarie :46-/kvällsflöde med verifierad gemensam låsvärd, färsk main och expected-SHA. Ingen blindmerge eller separat deployment.

## Kort blockerarlista 23 november

| Konkret hinder | Påverkat steg | Exakt nästa åtgärd | Behörighet |
|---|---|---|---|
| Senaste 1 300-paketet saknas i miljön | Global dubblettkontroll och total | Hämta paketet i kvällsintegrationen och jämför stabila ID:n/par/fonem | Åtkomst till sparat körpaket |
| En-AU-röstacceptans saknas | Aktivering | Radvis provlyssning med vald röst och australisk språkgranskning | Ingen GitHub-admin krävs |
| Komplett projektmiljö/låsvärd saknas | Full QA och main | Kör ordinarie QA-kedja i komplett checkout och använd endast befintligt gemensamt livstidslås | Åtkomst till integrationsmiljön |
| Actions `startup_failure` är oförändrat | Obligatoriska PR-checkar | Följ issue #78 och läs konto-/repoorsaken; kringgå inte checken | Repo-/kontoägare vid behov |

Nästa självständiga :46-block är ett annat en-AU-läge som står kvar på 100 källutkast, efter kontroll mot senaste samlade paket så samma block inte byggs om.
