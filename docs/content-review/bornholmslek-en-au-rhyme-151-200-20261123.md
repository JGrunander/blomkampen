# Bornholmslek :46 — en-AU Hitta rim 151–200 (23 november 18:46)

**Utkast klart – väntar på synk.** Exakt 50 nya föreslagna källövningar med 50 skilda hörord, 17 uttalsbaserade rimfamiljer, tre bildalternativ och redaktionellt motiverade felalternativ. En fråga utgörs av en egen ljudcue och ett rimmande facit; omkastningar räknas inte. Alla flaggor för aktivering och verklig fonologi-/bild-/röst-/enhetskontroll är **false**. **0 nya verifierat spelbara, 0 nya bilder, 0 ljudklipp, 0 main-införanden.**

Filer: `src/content/soundPlay/en-au-rhyme-151-200-20261123-draft.json`, `scripts/qa-en-au-rhyme-151-200-20261123.cjs`. Försök inte aktivera direkt. Varje bildord har existerande emoji-nyckel, men verklig bildsemantik/facit är ännu inte godkänd.

### Kontroller som faktiskt utfördes
- 553 V8-källassertioner, inga fel: unika hörord/ID; dubblettjämförelse mot main [en-02](https://github.com/JGrunander/blomkampen/blob/main/docs/content-review/sound-play-en-02.json) (24 rimexempel), PR [#88](https://github.com/JGrunander/blomkampen/pull/88) (35), [#99](https://github.com/JGrunander/blomkampen/pull/99) (30), [#107](https://github.com/JGrunander/blomkampen/pull/107) (50). Inga exakta hörordskollisioner.
- 17 tydligt märkta australienengelska fonologiska rimklasser med separata felklasser. Märkta preliminär editorial phonology; **inte** verklig röst-/modersmålsacceptans.
- Node-filen är **skapad men ännu inte exekverad**. Ingen Vitest, TS, full build, faktisk TTS, browser, mobil, iPad eller barn-/bildgranskning.

### Exakt fortsättning
1. Sammanför selektivt med #88/#99/#107 på stabilt hörords-ID och semantik. Kör `node scripts/qa-en-au-rhyme-151-200-20261123.cjs` i komplett repo och verifiera att main-/PR-filer inte har förändrats sedan de refererade blobbarna.
2. Provlyssna varje en-AU-rimpar med vald röst, rätta osäkra uttal. Granska bildmotiven och varje felalternativ och spela verklig svarslogik på mobil/iPad/dator. Vissa valda ord (bland annat **nook**, **hog**, **wrote** och **bar**) behöver särskilt prövas för barnförståelse och lokal fonologi; **moat** valdes bort. Ingen aktivering före QA-godkännande.
3. Efter verifierade Node/Vitest/typ-/byggkontroller kan oberoende färdiga delmängder integreras med färsk main/expected-SHA utan blindmerge. Cloudflare-publicering och spelbarhet verifieras separat.

**B:** selektivt sammanförande/Node-/app-test och QA väntar. **C:** en-AU TTS/modersmål, bild-/barnacceptans och riktiga enheter. Ingen belagd användaråtgärd A. Nästa dagutbyggnad väljs efter ny prioriteringsavprickning; inga tidigare utkast skrivs om.
