# Saker: 555 poster på nio språk

Bas: main `08b12093fcf6030a8ef04d7e47c130563cedbe7b`, efter godkänd merge av Sport i PR #44. Lovable har bekräftat samma commit. Offentlig publicering av sportomgången är inte verifierad: publiceringsfunktion saknas i kopplingen och webbläsaren svarade inte.

Denna omgång granskar **hela Saker: 555 poster**, 61 begrepp på nio språk plus sex äldre varianter. Betydelse, kategori, ordform, stavning/läsning/inmatning, ordsvårighet och båda ledtrådarna har bedömts. Det är redaktionell AI-granskning, inte oberoende modersmålsgranskning.

## Rättningar

Samtliga 555 indirekta ledtrådar får konkreta kännetecken. Bra direkta ledtrådar bevaras; vaga och missvisande definitioner rättas. Datorn är en apparat som bearbetar information och kör program, inte bara en skärm eller något som ger svar på allt. Flöjtens ljudbildning beskrivs utan krav på trä som material. Stolar behöver inte ha fyra ben, lastbilar behöver inte ha öppna flak, klockor behöver inte ticka och väskor behöver inte ha handtag. Kompassledtråden beskriver en magnetisk nål i stället för att lova att den alltid pekar norrut.

Svenska BÅTEN och TÅGET blir de obestämda uppslagsformerna **BÅT** och **TÅG**. Serbisk nalledefinition får korrekt formulering; nallen beskrivs tydligare som en mjuk björnleksak på flera språk. Pussel, sparkcykel, flygplan och flera musikinstrument får mer särskiljande direkta ledtrådar. LEGO anges som ett varumärke. Barnvagn kan användas av småbarn, inte bara spädbarn.

Befintliga lokala vardagsbenämningar och inmatningsformer bevaras. Saker är fortsatt en bred befintlig kategori som även rymmer anläggningar och platser; inga nya kategorier skapas. Sex äldre varianter behåller sina uttryckliga stödrelationer. Femton nivåval anpassas till motsvarande befintliga ord i andra kategorier eller övningar så att samma svar inte får en ny nivåkonflikt. Tidigare granskade poster ändras inte.

## Kontrollresultat

- `node scripts/build-content.cjs` och `node scripts/check-editorial-review.cjs` passerar: 6 446 publicerade poster och 323 utkast/granskningsposter.
- Nytt bygge från exakt råkatalog på GitHub (blob `9a9aaff032de563b58f12a6182243687413873a1`) ger byte-identisk publiceringsfil.
- Alla **4 240 tidigare signaturer och deras innehåll** är oförändrade. Alla **555 nya signaturer** stämmer.
- Totalt **4 795 av 6 446** har aktuell granskningssignatur; **1 651 återstår**.
- Inga saknade ledtrådsuppslag, hela svar avslöjade i ledtrådarna, identiska direkt/indirekt-par eller olösta nivåkonflikter enligt inventeringen. Fem tidigare betydelse-/övningsundantag består.
- Återanvända indirekta ledtrådar flaggas för **706** poster, jämfört med 1 027 före denna omgång. Katalogens 16 längdflaggor och 26 flaggor för utskrivna svarsalternativ kvarstår.

Fullappbygge och visuell kontroll ingår inte i denna innehållsomgång. Inga poster läggs till eller tas bort och inga utkast publiceras. Denna omgång sparas som PR-utkast och är inte mergad/publicerad.

## Källor för instrument och varumärke

- [Philharmonia: Flute](https://philharmonia.co.uk/resources/instruments/flute/): moderna flöjter är oftast av metall, trots tillhörigheten till träblåsfamiljen.
- [Philharmonia Baroque: Flute](https://philharmonia.org/learn-and-listen/baroque-instruments/flute/): den breda instrumentfamiljen och tvärflöjtens utveckling.
- [LEGO: Automatic Binding Bricks](https://www.lego.com/en-fr/history/articles/c-automatic-binding-bricks): företagets tidiga plastklossar och danska verksamhet.

## Nästa arbete

Fortsätt i hela kategorier på nio språk. Högtider omfattar 279 poster. Kvarstående high-school och x-ray omfattar nio poster vardera och kräver särskild betydelsekontroll. Kontrollera senaste main och bevara alla tidigare signaturer. Separat godkännande krävs enligt tidigare användarbeslut före nästa merge/publicering; fortsatta granskningar och PR-utkast är redan beställda.
