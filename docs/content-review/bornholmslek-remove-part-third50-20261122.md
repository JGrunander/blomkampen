# Bornholmslek – svensk Ta bort en del, tredje fristående 50-etapp (22 november 2026)

**Status: isolerat utkast.** Detta block innehåller 50 nya, individuellt författade sammansatta svenska ord med exakt angiven del att ta bort, återstående svar, två uttryckliga distraktorer och tre olika existerande bildnycklar. Ingen uppgift här har aktiverats i elevspelet. Ingen ny bild eller ljudfil har skapats.

Utgångs-SHA: `d5652f566b2a6f861509e0f0b6055c247cbda8fb`. PR #56 är jämförelsekälla för äldre utkast (50 tidigare unika sammansättningar och ytterligare ett 50-block). De 50 här upprepade ingen jämförd sammansättning. Etappen **150/500 avser endast unika källkandidater i de tre separata blocken**, inte spelbara uppgifter i main. Kontroll i denna körning: 50 distinkta ID och sammansättningar, exakt stränggräns för varje borttagen del, tre befintliga olika bildsymboler och exakt ett rätt alternativ; inga strukturavvikelser. Enkelheten är källredaktionellt bedömd men inte oberoende språkacceptans.

## Säker fortsättning
1. Kör `node scripts/audit-sv-remove-part-next50c-20261122.cjs` i riktig projektcheckout. Det nya scriptet är sparat men **har inte körts med Node i denna GitHub-branch**; samma kärnassertioner exekverades i separat V8-källkontroll.
2. Jämför med färsk main och PR #56:s innehåll. Ta endast saknade, granskade innehållsrader. **Återför inte PR #56:s gamla GUI-filer** och merga inte PR #69 helt: facitkortet finns i main sedan d5652f56.
3. Bedöm varje svensk sammansättning och faktisk talad segmentering. Prova talsyntes, svarsbilder och distraktorer, en omgång med omförsök, Alla lägen samt mobil/iPad/dator. Rätta eller avvisa tvetydiga uppgifter.
4. Vid integration: verifiera ensam ägare och delat livstidsbundet flock, läs färsk main, använd expected-SHA/CAS, kör riktad Vitest, TS och innehålls-/projektbygge samt historikgrindar innan status/räknare kan uppdateras.
5. Endast GitHub main utlöser Cloudflare automatiskt; inga manuella dubbeldeploys. :16, :46, 23:30 och den separata kvällsintegrationen lämnas orörda.

**Verifierat nu:** V8-källstruktur. **Inte verifierat:** Node-projektkörning, Vitest, TypeScript, build, verklig röst, barnbildsbedömning, webbläsare, mobil, fysisk iPad, Cloudflare och publicerad spelbarhet.