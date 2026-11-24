# Bornholmslek – xx:46 | svenska rim, isolerat utkast 2026-11-23

Källbas: `06fc544822c4979dde468b6ad294612c014c8d27`. Ny fil: `src/content/soundPlay/sv-rhyme-20261123-draft.json`.
50 separata målord, inga omkastningar, 50 källutkast och **0 nyaktiverade spelbara uppgifter**. Befintlig bildbank återanvänds: 0 nya bildmotiv, 0 nya ljudklipp. Alla tre svarsbilder har distinkta bildreferenser. Första omgången: instruktionen "Vad rimmar på?", sedan uppläsning av målordet utan att det visas. Dessa ljudspel är INTE aktiva.

Manuell redaktionell rimparskontroll genomförd på textnivå. Särskilt hög granskningsprioritet: `igelkott`, `sköldpadda`, `kokosnöt`, `vitlök`, `spagetti`, `elefant`, `papegoja`, `melon`, `manet`; några är sammansättningar eller kräver verifiering av betoning och regionalt uttal. Alla 50 kräver verklig svensk TTS-avlyssning, bild- och synonymkontroll, pedagogisk kontroll av samtliga felval, Vitest/TS/byggkedja och provspelning på stående mobil, iPad och dator innan import. Återinför inte tidigare tvåfelsfacit/UI från PR #69 och rör inte ordinarie :16.

För att upprepa strukturkontroll i en korrekt klon: `node scripts/check-sv-rhyme-20261123.cjs`. Den kontrollerar 50 separata mål, bildnycklar och kontrast, avsaknad av upprepade facit och frånvaro av kända live-rim-mål från `rhymePrompts`; den bevisar inte fonologisk eller ljudmässig riktighet.

Återhämtning: läs senaste main och AGENTS.md, kör kontrollfilen på utkastet mot färsk main och åtgärda eventuell ny kollision. Granska därefter ljud/bilder individuellt. Integrera endast saknade verifierade delposter med giltig ensam ägare, lås och expected-SHA; uppdatera då korrekt sound-play-historik och faktiska runtime-räknare. Ingen direkt merge av gammal GUI från draft-PR:er.
