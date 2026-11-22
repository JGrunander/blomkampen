# Bornholmslek – svenska lyssningsminnet, innehållsblock 151–200

**Datum:** 2026-11-22. **Status:** isolerat källutkast, inte spelbart eller publicerat. **Arbetsägare:** xx:46.  
**Gren:** `draft/bornholmslek-sv-memory-200-20261122-1447`  
**Bas:** PR #59:s verifierade head `81a205227d64bb7563a7cb8bf244e39ac81faba0`, **inte** main.  
**Nya filer:** `src/content/soundPlay/sv-memory-next50d-20261122-draft.json`, `scripts/audit-sv-memory-200-20261122.cjs`.  
**Innehållscommit:** `f311c0373b2c8479624685d3151c43aa7d6719bd`. **Testscript-commit:** `9e88d142d2f5de5b373fa40723dc7e8aa2336b83`.

## Faktiskt författat

50 nya muntliga innehållsset, uppgifts-ID 151–200, som inte förekommer bland PR #59:s tidigare 150 ordningsoberoende set. Lätt: 20 individuella tvåordssekvenser. Medel: 20 treordssekvenser. Svår: 10 treordssekvenser med närliggande motiv. Varje fråga har författat frågeord, exakt platsfacit, 3 olika svarsmotiv och två skriftligt förklarade distraktorer. Alla 50 har egen kort `editorialFocus`. För den nya delbanken används 40 ytterligare **befintliga** atlasmotiv jämfört med de äldre minnesbankerna, inga nytillverkade bilder. Författade 50 grundkandidater, inga omkastningar räknade.

**Summa oaktiverade svenska lyssningsminneskällor i denna gren: 200 / 500.** Dessa 200 är inte en runtime-total eller pedagogiskt slutgodkända. Nya spelbara: **0**. Nyproducerade bildfiler: **0**. Nya ljudkällor och inspelningar: **0**. Samtliga nya poster har `playable:false`, `audiblePronunciationAccepted:false`, `childPictureAccepted:false`; `importedIntoRuntime:false`.

## Verkliga kontroller i detta block

- Efter GitHub-sparning och återläsning av fyra kandidat-JSON kördes **3 254 fristående V8-källassertioner utan fynd**: 200 olika ID, 200 olika innehållsset oberoende av ordning, bildmatchning och 3 olika bildsymboler, fråga utan läckt facit, exakt talad ordsekvens, rätt position, 2 redovisade distraktorer och inga för tidigt godkända statusflaggor.
- 50 nya kandidater: 20 easy, 20 medium och 10 hard. Facitpositioner: 20 först, 10 mitten, 20 sist. 99 unika bildord i de fyra källbankerna tillsammans.
- Ett separat, återkörbart **Node-auditskript har sparats men inte exekverats i installerad projektcheckout**. Även Vitest, TSC, innehållsbygge, Vite, faktisk sv-SE-röst, svenska modersmåls-/barnbedömning, browser, stående mobil, iPad och dator är öppna.
- Bildreferenserna kontrollerades mot källans första svenska atlasmappning; detta är inte en visuell granskning av verklig målbild på enhet.

## Kvalitetsgrind och återhämtning

1. Utgå från färsk main och nytt PR #59-head. Jämför PR #59 med denna gren och plocka **enbart** den nya `next50d`-filen och separat auditskript som behövs. Denna gren bygger på en gammal PR-bas: **merga inte hela grenen mot main** och återställ inte senare UI-kod.
2. I riktig repo-checkout: `node scripts/audit-sv-memory-200-20261122.cjs`. Fortsätt med relevanta Vitest, TSC, full innehålls-/appbyggnad och regressionskontroller av förstagångsuppläsning, replay, tvåordsposition samt Alla lägen och Nästa. Gör faktiskt svensk röst-/bild-/barnprov och provspela mobil/iPad/dator.
3. Endast kvalitetsgodkända poster kan markeras spelbara, ett granskat delblock i taget. Kräver verifierat gemensamt exklusivt skrivlås, färsk main, expected-SHA/CAS och befintlig GitHub→Cloudflare-väg. Uppdatera `current-workstream.json` och `overview-runs.json` först efter en verklig säker checkpoint med sanna mätetal. Ändra inte xx:16, xx:46 eller 23:30 scheman.

## Separat blockeraröverlämning till 23 november

- **Projekt-/ljudacceptans saknas.** Påverkar aktivering av dessa 50, inte fortsatt skrivning av oberoende källövningar. Nästa steg: Node/React/TypeScript/byggtester, verklig sv-SE-TTS och bild-/barnacceptans. Behörighet: fungerande lokal checkout/CI och åtkomst till verklig enhet/röst. Referens: denna gren.
- **Gemensam skrivlåsvärd ej verifierad.** Påverkar direktintegration till main. Nästa steg: kvällsintegrationen verifierar ensam ägare, gemensam OS-flock och expected-SHA. Ingen innehållsutbyggnad behöver stoppas under tiden.
- **PR #59 och denna separat skapade gren kan divergera.** Påverkar urval av filer vid integration. Nästa steg: jämför aktuella filer före cherry-pick, överför endast nytt data/testblock och bevara original-PR:ns innehåll, historik och nyare main.

**Nästa innehållsblock:** svenska lyssningsminnet 201–250, med nya självständiga innehållsset och större temabredd; därefter nästa tunt täckta befintliga Bornholmslek-variant. Låt kvällsintegrationen hantera CI/lås/push parallellt utan att markera utkasten färdiga.
