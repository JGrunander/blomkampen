# Bornholmslek – fi-FI, ordantal, isolerat innehållsblock 2026-11-22

80 **nya finska meningskandidater** (20 vardera med 2, 3, 4 och 5 hörbara ord) med egen fullständig fras, entydig numerisk lösning och explicit lagrade ordgränser. Alla 80 prövades strukturellt mot åtta befintliga finska källfiler: **0 exakta kollisioner**. Självständiga fraser räknas här som källkandidater, inte omkastningar, inte katalogord och **inte som elevspelbara**.

Kontroll körd i verktygets V8-miljö: **722 lyckade källassertioner** för mängd, fördelning, unika fraser, lokal teckenform, explicit ordlista, facit och kollisioner. Den medföljande Node-kontrollen är författad men **har inte körts** mot en riktig projektcheckout. Inga nya bildmotiv eller ljudklipp. Alla ordantal gäller tänkt normal uppläsning; riktig fi-FI-röst, modersmålsgranskning, variation i taltempo och barnpedagogisk kontroll återstår.

**Status:** isolerat GitHub-utkast, inte importerat i `finnishSentenceRounds`, inte `main`, inte Cloudflare. Nya verifierat spelbara grunduppgifter: **0**. Kumulativt runtimeantal mot 500 har **inte mätts** i denna körning. Behåll äldre ljud-/bild- och språkmått.

**Återhämtning och integration:** läs färsk `main`, jämför igen för dubletter, lyssna på fi-FI-TTS, språkgranska samtliga 80 uppgifter. Kör `node scripts/audit-fi-sentence-draft-20261122.cjs`, riktade Vitest- och content-/typ-/projektbyggen. Kontrollera att det vanliga ljudleksläget verkligen använder källa, facit, Nästa och färgvisat facit utan läckage före svar. Koppla in enbart granskade uppgifter via `finnishSentenceRounds` under verifierat eget delat lås och expected-SHA, utan att blanda in :16 eller #69. Skriv schemavaliderad `sound-play`-checkpoint och skilj GitHub/Cloudflare/browser/iPad.

**Nästa pedagogiska block:** fyll ett tunnare finskt läge (första/sista ljudet eller Ta bort en del) till 50 med granskade bildord och individuella distraktorer; därefter andra språk enligt kön. Kvällsintegration hanterar teknisk skuld separat.

## Integrationsavstämning 2026-11-24 01:46
Tre exakt lika fraser flyttas inte in två gånger: 007, 008, 014 i #96 representeras av 002, 005, 010 i #85. Denna kandidat innehåller 77 av de 80 raderna; 17/20/20/20 för 2–5 ord. Ursprungligt utkast och dess historiska 80 är bevarade på #96. Ingen ny författning, ingen aktivering.
