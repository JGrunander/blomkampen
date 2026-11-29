# Bornholmslek :46 – en-AU, Sista ljudet 101–150 (23 nov kl 18:46)

**Status: källutkast klart – väntar på synk, inte spelbart.** Nytt isolerat delblock med **50 självständiga hörord**, fem i var och en av tio föreslagna slutljudsklasser: /t p k g n m s l f d/. Unika käll-ID 101–150 i `src/content/soundPlay/en-au-ending-101-150-20261123-draft.json`. Rätt svar och två ljudmässigt felaktiga bildord anges individuellt med bildnycklar hämtade från befintlig engelska emoji-tabell. Ingen ny bild eller ljudfil har tillförts; 50 varierade valpositioner 17/17/16 är **samma 50**, inte 50 extra övningar.

**Deduplicering:** jämfört direkt mot main `06fc544822c4979dde468b6ad294612c014c8d27` (96 engelska ending-par i `src/content/englishListeningPath.json`) och mot samtliga hörord i [PR #91](https://github.com/JGrunander/blomkampen/pull/91) (51 kandidater) och [PR #105](https://github.com/JGrunander/blomkampen/pull/105) (50 kandidater), inklusive deras senaste källfilers blob-SHA. **0 identiska hörord i dessa tre källor** efter utbyte av kandidater; 0 aktivt införda. De tidigare två utkasten kan överlappa *varandra* och räknas inte okritiskt som 101 unika.

**Verifiering vid författande:** 554 utförda V8-källassertioner, 0 fel. Testskript `scripts/qa-en-au-ending-101-150-20261123.cjs` har sparats men **har inte körts i Node**. De 50 valda uttalsanknytningarna är preliminärt redaktionellt bedömda, ingen faktisk australiensisk modersmål-/TTS- eller visuell barnbildsacceptans. Emoji-nyckel finns, men varje `pictureApproved:false` tills faktisk bild bedömts. Inget React/Vitest, TypeScript, innehålls-/produktionsbygge, webbläsare, mobil eller fysisk iPad kördes. Inga arbetsscheman/statushistorikfiler eller runtimeimporter ändrades.

## Nästa säkra steg

1. Kvälls-/nattintegrationen läser färsk main och alla tre banker, sammanför utan överlapp och kör `node scripts/qa-en-au-ending-101-150-20261123.cjs` i riktig checkout. Rätta enskilda fonem/bildfel och prova verklig en-AU-röst; avvisa allt som ger tvetydigt muntligt facit.
2. Kör riktade Vitest/TypeScript/content-build och spela både rätt och fel med riktiga svarsbilder på mobil/iPad/dator, även omförsök, Tyst, Hör igen och Nästa. Endast därefter selektiv runtimekoppling, säker expected-SHA/CAS, GitHub→Cloudflare samt bevisad aktiv produktion.
3. Fortsätt ordinarie dagutbyggnad av en-AU:s ännu tunna övningar till 250/500 med kontroll mot redan författade PR:er. För närvarande **0 nya verifierat spelbara** i detta block.

**Blockerare (B/C, ingen belagd användaråtgärd A):** B: ingen full Node/app-test eller säkert importerad adapter, nästa åtgärd kör QA i full checkout och jämför GitHub-överlapp. C: verklig en-AU TTS/modersmål och bild-/enhetsacceptans saknas; nästa åtgärd individuell avlyssning och bild-/spelprov. Ingen force och ingen blindmerge.
