# Bornholmslek – svenska Lyssningsminnet: 250 källövningar (2026-11-22)

## Utbyggnad och verklig status

**Senaste isolerade branch:** `draft/bornholmslek-sv-memory-200-20261122-1447` från PR #59:s verifierade head `81a205227d64bb7563a7cb8bf244e39ac81faba0`. Detta är **inte** en main-merge och är **inte** en elevpublicering. Den tidigare 200-överlämningen på samma gren är en historisk delkontrollpunkt; **denna 250-status gäller därefter**.

- Två nya individuellt författade banker: `src/content/soundPlay/sv-memory-next50d-20261122-draft.json` (ID 151–200, commit `f311c0373b2c8479624685d3151c43aa7d6719bd`) och `src/content/soundPlay/sv-memory-next50e-20261122-draft.json` (ID 201–250, commit `6b1e5eeb0a0dcc779e479543c6eed5bbc8da0a08`).
- Varje ny bank: **20 Lätt** (två hörda ord), **20 Medel** (tre hörda ord), **10 Svår** (tre tematiskt närliggande ord). Totalt **100 nya självständigt valda källset**, **250 unika ordningsoberoende innehållsset** tillsammans med PR #59:s tidigare 150. Inga omkastningar räknade som grunduppgifter.
- 40 + 44 ytterligare tydligt namngivna motiv från den **befintliga** svenska bildatlasen togs in i respektive nya kandidatbank. Samtliga fem banker innehåller nu **143 olika ord-/bildetiketter**. **0 nya bildfiler, 0 nya ljudklipp och 0 nya ljudkällor.**
- Varje ny kandidat har separat `editorialFocus`, ett uttryckligt korrekt positionsfacit, 3 skilda bildsvar och två författade distraktormotiveringar. `visibleQuestion` röjer inte målordet. `spokenPrompt` innehåller den exakta källordningen.
- Ny verifierat spelbar uppgift: **0**. Alla nya har fortsatt `playable:false`, `audiblePronunciationAccepted:false` och `childPictureAccepted:false`; ingen ny adapter/import till aktiv runtime. **250 är källutkast, inte spelbara 250/500.**

## Kontroller som faktiskt utfördes

Efter GitHub-sparning/återläsning av **samtliga fem JSON** kördes **4 011 V8-källassertioner utan fynd**: olika ID, 250 unika innehållsset oberoende av ordning, två eller tre olika ord per fråga, korrekt positionsfacit, exakt tre skilda bildsvar, en träff, text/facit utan läcka, två granskningsförklaringar, konsekventa bildsymboler och fortsatt inaktiverade godkännandeflaggor.

En körbar Node-källgranskare `scripts/audit-sv-memory-250-20261122.cjs` har skrivits på grenen (commit `486f5cc14bbf4cbe00306bcb056d05bc303fdbe2`) men **inte exekverats** i en verklig Node-checkout. Tidigare 200-skript bevaras som delkontrollpunkt. Full Vitest, TypeScript, content-/Vite-bygge, verklig sv-SE TTS/uttal, barn- och bildgranskning, webbläsare, stående mobil, iPad och dator har **inte** godkänts.

## Återhämtning / integrationsskuld till genomgång 23 november

1. **Kodgren bygger på en öppen draft, inte main.** Jämför färsk main, PR #59 och denna branch. Välj enbart de två nya JSON och relevanta separata QA-skript; merga **inte hela grenen** mot main och återställ inte senare facit/UI-kod från main `d5652f566b2a6f861509e0f0b6055c247cbda8fb`. Ingen PR #69-fullmerge.
2. **Tester för aktivering återstår.** Kör `node scripts/audit-sv-memory-250-20261122.cjs` i komplett checkout. Testa sedan React/Vitest (tvåordsposition, första uppläsning, repetitionsknapp, nästa, fel/rätt, Alla lägen), TSC och full build. Genomför faktisk svensk röst-/fonologibedömning och visuell barn-/mobil-/iPadacceptans, särskilt tematiskt närliggande bilder.
3. **Säkert main-skrivskydd kvarstår.** Kräver verifierad ensam skrivägare, gemensamt livstidsbundet OS-flock, färsk main och expected-SHA/CAS. Separata integrationskörningen hanterar detta; inget hinder för fortsatt separat innehållsutbyggnad. GitHub→Cloudflare är enda publiceringsväg.
4. **Ingen ny status-/historikrad ännu.** `current-workstream.json` och `overview-runs.json` får bara uppdateras efter faktiskt säker, verifierad sparning av ett aktiverat arbetsblock med korrekta null-/räknare- och testfält. Markera inte en källfil som ett spelat eller publicerat moment.

**Nästa innehållsblock:** Hitta rim och övriga tunnare Bornholmslek-varianter för svensk 100/250-etapp enligt matrisen, därefter språk för språk enligt beslut med ukrainska sist. Ingen ytterligare felsökningsloop som bromsar innehållsarbetet. Varken :16, :46, kvällsintegrationen eller 23:30 ändras.
