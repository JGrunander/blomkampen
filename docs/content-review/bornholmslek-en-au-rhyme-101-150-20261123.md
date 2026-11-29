# Bornholmslek en-AU – Hitta rim 101–150, 23 november 2026

**Status:** isolerat redaktionellt källutkast. Det är inte anslutet till runtime, inte spelbart och inte publicerat. Basen är GitHub `main` `d5652f566b2a6f861509e0f0b6055c247cbda8fb`.

## Levererat innehåll

- 50 manuellt valda cue–facit-par för australisk engelska, numrerade 101–150.
- 50 olika ledord och 50 olika facitbilder. Ingen omkastning räknas som en ny grunduppgift.
- Varje post innehåller frågan som ska läsas, föreslagen bred en-AU-rimdel, tre bildalternativ, rätt svarsindex, lokal förklaring, individuell redaktionell bedömning och varför felalternativen inte rimmar.
- Svarspositionerna är balanserade 17/17/16.
- Alla aktiverings- och acceptansflaggor är `false`.

Kandidaterna har jämförts i båda riktningarna mot de 24 rimraderna i `main`-granskningen, 35 rimrader i PR #88 och 30 rimrader i PR #99. Ingen exakt eller omvänd cue–facit-kollision hittades. Det nyare lokala 1 300-paketet från den ordinarie :46-körningen var inte åtkomligt i denna körmiljö, så detta utkast får inte räknas in i en global en-AU-total innan kvällsintegrationen gör den fulla stabil-ID-/semantikjämförelsen.

## Faktiskt körda kontroller

Kommando i den isolerade arbetskatalogen:

```sh
SOUND_PLAY_IMAGE_FILE="$PWD/test-fixtures/englishSoundPlayPictures.fixture.json" node --test scripts/qa-en-au-rhyme-101-150-20261123.cjs
```

Resultat: **5/5 Node 22-testfall godkända**. Testerna kontrollerar 50 poster, löpande ID 101–150, unika ledord/facit/par, kända källpar i båda riktningarna, 17/17/16 svarslägen, tre olika befintliga bildsymboler, innehåll i de individuella bedömningarna och fortsatt inaktiva acceptansflaggor. Sex typer av avsiktliga felmutationer upptäcktes: fel facitindex, dubbelt ID, saknad bild, för tidig aktivering, känt par och saknad bedömning.

Den lokala bild-fixturen innehåller endast de 64 använda bildnycklarna och skapades genom återläsning av den pinnade `main`-blobben `658193b306c0b690234961d9b123e5994ac80183`. När skriptet körs i en riktig repokopia läser det som standard hela `src/content/englishSoundPlayPictures.json`.

## Inte verifierat

- Ingen en-AU-modersmålsgranskning eller faktisk TTS-provlyssning.
- Ingen barn-/bildacceptans, även om källnycklar och skilda symboler är strukturellt kontrollerade.
- Ingen runtimeadapter, Vitest, TypeScript, Vite/content-build, Playwright, mobil, dator eller fysisk iPad.
- Ingen samlad jämförelse mot det ordinarie :46-paketets nyaste 1 300 källutkast.
- Ingen `main`-commit eller produktion. En eventuell Cloudflare-preview av en utkastgren är inte spelbevis.

## Återhämtning och nästa säkra steg

1. Hämta JSON-banken, QA-skriptet och detta dokument från utkastgrenen.
2. Jämför stabila ID:n och normaliserade cue–facit-par mot den samlade en-AU-banken, särskilt senaste ordinarie :46-paketet. Avför dubbletter utan att flytta ID tyst.
3. Låt en australisk engelsktalare och den faktiska valda rösten granska varje rad, särskilt non-rhotic-paren och tvåstaviga ord. Markera radvis godkännande; byt tveksamma par i stället för att aktivera dem.
4. Kontrollera varje facitbild och båda felbilderna på stående mobil, iPad och dator.
5. Kör QA-skriptet mot den fulla bildbanken, därefter riktad Vitest, TypeScript, innehållsbygge, full build och Playwright i komplett projektmiljö.
6. Integrera endast ett godkänt delblock via ordinarie :46-/kvällsintegrationsflöde med verifierad gemensam låsvärd, färsk `main` och expected-SHA. Ingen blindmerge.

## Kort blockerarlista 23 november

| Konkret hinder | Påverkat steg | Exakt nästa åtgärd | Behörighet |
|---|---|---|---|
| Senaste ordinarie 1 300-paket saknas i denna miljö | Global dubblett- och totalräkning | Kvällsintegrationen hämtar paketet och jämför stabila ID:n samt normaliserade par | Åtkomst till sparat körpaket |
| En-AU-röst och språkacceptans saknas | Spelbar aktivering | Radvis provlyssning med vald en-AU-röst och australisk språkgranskare | Ingen GitHub-admin krävs |
| Komplett projektmiljö och gemensam låsvärd är inte verifierade | Full QA och `main`-integration | Kör ordinarie QA-kedja i komplett checkout och ta endast befintligt gemensamt livstidslås | Åtkomst till gemensam integrationsmiljö |
| GitHub Actions har känt `startup_failure` | Obligatoriska PR-/main-checkar | Läs exakt Actions-inställnings-/kontoorsak enligt issue #78; kringgå inte checken | Repo-/kontoägare om inställningssidan kräver det |

Nästa oberoende innehållsblock enligt den primära planen är ytterligare ett av de en-AU-lägen som fortfarande står på 100 källutkast, efter jämförelse så att samma block inte byggs två gånger.
