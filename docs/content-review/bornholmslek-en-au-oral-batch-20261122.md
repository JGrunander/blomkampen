# Bornholmslek – en-AU: självständiga muntliga källutkast (22 november 2026)

**Status:** isolerad källbank, INTE spelbar, INTE del av main, ingen publicering. 
Baserad på GitHub main `d5652f566b2a6f861509e0f0b6055c247cbda8fb`.

## Innehåll och pedagogik

- **73 nya fraskandidater** till Räkna orden: 18 med två uttalade ord, 18 med tre, 19 med fyra, 18 med fem. Varje fras har eget ID, fullständig fras, ordlista i talordning och ett explicit antal. Exemplen täcker australiska djur, lek, skola, strand, väder, rörelse och vardag. Undviker sammandragningar och bindestreck som skulle göra ordantalet svårbedömt.
- **34 nya kandidater** till Klappa stavelser: varje målord har explicit föreslagen muntlig uppdelning och facitantal. Innehåller lokala ord som `wombat`, `quokka`, `echidna`, `billabong` och `kookaburra` samt allmänna barnord. Lokala vokaler/stavelsegränser ska kontrolleras med verklig australisk röst innan en enda uppgift får aktiveras.
- **107 separata mål**, 0 omkastningar bokförda som grunduppgift, 0 nya bildmotiv, 0 ljudklipp, 0 verifierat spelbara.
- Språk är **en-AU**. De tidigare 34 regionanpassade oddOnset/removePart-källutkasten och deras 204 öppna evidenskrav förblir separata och orörda.

## Faktiskt utförd källkontroll

V8-JavaScript på dataförfattandet 2026-11-22: 107 radvisa strukturkontroller av ID, språk, facitenheter, sammanfogning och inaktivitetsflagga; global kontroll av unikhet; 3 negativa felmutationer fångades. Jämförelse mot `englishListeningPath.json` och `englishListeningExpansion20261112.ts` tog bort **fyra överlappande stavelseord** före sparning: bucket, seagull, kangaroo och pelican. Inga exakta överlappande fraser påträffades.

Riktigt körbar Node-testfil: `scripts/qa-en-au-oral-batch-20261122.cjs` med kommandot `node --test scripts/qa-en-au-oral-batch-20261122.cjs`. **Den är författad men inte körd i projektets Node-miljö** i denna körning; status ska förbli öppen tills logg finns.

## Öppna acceptanser och nästa säkra block

1. Kontrollera särskilt `boomerang`, `emu`, `echidna`, `lorikeet`, `barbecue` och andra föreslagna klappdelningar i riktig en-AU TTS, helst med oberoende australiskt språk-/pedagogikprov. Spara uppgiftsvis resultat, inte ett massgodkännande.
2. Kontrollera eventuella nära semantiska repetitioner mot alla senare English/en-AU-källutkast (den maskinella spärren jämförde de två aktiva engelska källfilerna).
3. Kör Node-test ovan, berörda React/Vitest-funktionstester, TypeScript-/innehålls-/Vite-bygge och faktiskt spel på stående mobil, iPad och dator **före** aktivering. Tillåt inga synliga facit före svar.
4. Vid integrering: verifiera färsk main och separat :46-ägarskap, giltigt gemensamt lås, expected-SHA/CAS och exakta diffar. Kopiera bara granskade kandidater in i rätt existerande speladapter; återanvänd inte ett gammalt UI-snapshot. Ingen direkt merge av detta utkast och ingen manuell Cloudflare-deployment.
5. Registrera en verklig `sound-play`-checkpoint i `overview-runs.json` endast efter säker verifierad sparning/integration. `newEntries:0` och `reviewedPairs:0` gäller vanliga katalogen, inte dessa muntliga källutkast. Kvarvarande runtime-totaler ska lämnas omätta vid osäkerhet.

Integration/Cloudflare och gemensamma låshinder överlämnas till separat kvällslista inför **23 november** utan att stoppa fortsatt fristående Bornholmslek-innehåll.

**Återhämtning:** jämför denna branches datafil och script mot färsk main, kör testet, granska segmenten uppgiftsvis och ta in enbart verifierade rader under :46:s gällande ägarskap.
