# Bornholmslek, :46 – svenska Ta bort en del, bildkorrigering + fjärde innehållsetapp

Datum: 2026-11-22. **Isolerat källutkast; inte elevspelbart, inte publicerat.**

## Faktisk rättning
I föräldrautkastet [PR #93](https://github.com/JGrunander/blomkampen/pull/93) hade 25 av 150 bildplaceringar i den tredje 50-etappen **fel bildidentitet** trots tidigare godkänd kontroll av tre *olika* bildsymboler. Exempel: sol visades med `mus`, katt med `hus` och bil med `får`. Detta test avslöjade att olika bildnycklar inte räcker som facitkontroll. Alla 25 bildkopplingar är korrigerade till projektets faktiska `soundPlayPictures`-källa på en **ny separat QA-gren**; PR #93:s egen gren ändras inte.

## Nytt innehåll
51 nya, var för sig författade svenska sammansättningar för "Ta bort en del" med separat borttagen del, återstående facit, två bilddistraktorer, uppläsningsprompt, facitförklaring och tydliga statusflaggor. Ordgruppen omfattar bland annat faktabok, linjebuss, innebandyboll, trähus, picknickkorg, halvmåne och cykelbro. Samtliga svar och bilddistraktorer motsvarar aktuella befintliga `soundPlayPictures`-värden.

Källkandidater för denna variant: tidigare uppgivet 150 + nya 51 = **201/500**, förutsatt att de tre tidigare blocken godkänns som oberoende. Detta är **inte** 201 nya spelbara uppgifter och det är **inte** 201 uppgifter i main. Nya bilder: 0. Nya ljudfiler: 0.

## Kontroller utförda
V8: 51 kandidater kontrollerade för exakta ortografiska delgränser, dubbletter jämfört med hela PR #56:s grund-/utbyggnadsbank samt PR #93, facit och tre skilda ord- och bildalternativ. Den korrigerade 50-etappen och de 51 nya raderna kontrollerades tillsammans: **101 källuppgifter, 303 bildkopplingar**, 0 maskinellt hittade strukturfel efter reparation. 25 felbildskopplingar upptäcktes före reparation.

Node-auditskript finns i `scripts/audit-sv-remove-part-picture-qa-and-next51d-20261122.cjs` men har **inte körts i en riktig GitHub-projektcheckout**. Vitest, TypeScript, hela projektbygget, svensk TTS-avlyssning, oberoende pedagogisk bildgranskning, mobil/iPad/dator och Cloudflare är inte verifierade. Varje rad har `playable:false`.

## Säker återhämtning
1. Detta är en staplad ändring ovanpå PR #93:s commit `a78d7727cd7db10399b1060287f5847adf464c03`. **Integrera inte som en blind helmerge**; kontrollera färsk main och använd PR #56/#93 som jämförelsekällor.
2. Kör `node scripts/audit-sv-remove-part-picture-qa-and-next51d-20261122.cjs` i komplett projektmiljö, därefter riktade projekt-, ljud-, bild-, mobil- och byggkontroller.
3. Godkänn varje nytt svenskt ord och dess talade delgräns individuellt; avvisa tvetydig bild eller felaktigt uttal.
4. Först därefter kan :46-ägaren/kvällsintegrationen göra selektiv integration med exklusivt gemensamt lås, expected-SHA och ordinarie GitHub→Cloudflare. Behåll facit-ersätter-blomman från main d5652f56. Merga inte PR #69 eller äldre UI-kod helt.
5. Ingen ändring av huvudspel :16, scheman eller 23:30-/08:00-kontroller.
