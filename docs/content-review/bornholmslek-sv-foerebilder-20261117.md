# Bornholmslek – sv provblock 17 november

Utgångspunkt `39f30448311c0734c6f26153b588f83645dd0b53` (kontrollerad innan utkast). Existerande svenska övningskällor kontrollerades före komplettering. Nya oberoende grunduppgifter: **60** (räkna ord 28, stavelser 18, annorlunda första ljudet 14). Omsorteringar räknas separat: **0 nya grunduppgifter**.

## Konkreta förebilder med facit och distraktorer

- Räkna ord: ”Fågeln kvittrar” → 2 hörda ord; ”Barnen hittar en nyckel” → 4 ord; ”En liten flicka cyklar hem” → 5 ord. Antalsalternativen ska följa den befintliga räknevyn och aldrig härledas från bokstavsantal.
- Klappa stavelser: ”mamma” → mam|ma (2), ”matlåda” → mat|lå|da (3), ”vattenflaska” → vat|ten|flas|ka (4). Förväxla inte uttalsrytmen med bokstäver; delningar är redaktionella hypoteser tills rösten hörts.
- Annorlunda första ljud: ”fisk / fot / mus” → mus, eftersom de två första har /f/ och mus /m/; ”bil / buss / tåg” → tåg, eftersom de två första har /b/ och tåg /t/; ”löv / lampa / hatt” → hatt, eftersom de två första har /l/ och hatt /h/. Varje treval kräver separata bilder med tydlig semantik.
- Känn igen ljudet: aktiv dörruppgift är `knock` med 🚪, mål Dörr och felbilder Gitarr, Motorcykel. `knock.mp3` finns som aktiv källa och används också som felalternativ för piano och gitarr. Användaren vill BYTA trots att uppgiften fungerar. Föreslagen ersättare katt-jamande, källa https://commons.wikimedia.org/wiki/File:Meow_of_a_pleading_cat.oga (Heismark 2010, public domain), men den har **inte provlyssnats** i denna körning och ingen kattfil har importerats. Därför ligger door→cat kvar som blockerad innehållsrättning, inget påstående om nytt aktivt ljud eller 10 verifierade klipp.

## Verifiering

- Fristående källkontroll före skrivning: 226 individuella struktur-/räknings-/bildassertioner utan rapporterade fel, inklusive jämförelse mot befintliga äldre listor. Detta är **inte** projekt-Vitest/TypeScript/bygge och inte verklig TTS.
- Svenska nya ordantal 2–5 och stavelseantal 2–4; alla delningar återskapar originalord. Alla 14 trior har tre skilda bildreferenser och ett uttalat avvikande initialljud.
- Viktig begränsning: validering av faktiska talvarianter, fysiska enheter och hela spelrundan kan inte godkännas genom källkontroll. Ingen main-skrivning, inga ändrade Cloudflare-versioner och ingen schemaändring i detta utkast.

## Nästa block

1. Provlyssna och importera en verklig rättighetsklarerad kattinspelning, med kreditering, entydig kattbild och samtliga lokala benämningar; därefter byt aktiva `knock` och dess distraktor-referenser utan att radera återanvända filer.
2. Kör verklig Vitest, TypeScript, lint, content-build, upprepade rundor med fel/rätt/Nästa och jämför direkt på mobil och iPad.
3. Gör 3–5 källförenliga förebilder för de återstående kategorierna, följt av faktiskt provblock per kategori. Ukrainska sist och slutgranskning allra sist.

## Tredje svensk rimkällbatch, 22 november 2026 (isolerat utkast)

Tolv nya individuellt skrivna rimfrågor tillförs på denna befintliga utkastgren: bo → ko; rök → lök; krok → bok; nål → skål; sil → bil; fyra → myra; ratt → katt; kjol → sol; natt → hatt; gråt → båt; macka → jacka; planka → anka. Totalt **50 olika författade rimkällmål**, jämfört med 38 tidigare. Varje ny uppgift har tre val med skilda befintliga bildmotiv, och facit förekommer exakt en gång. Inga nya bild-/ljudfiler, inga omkastningar räknade som grundövningar.

**Verifiering:** isolerad källstruktur- och bildreferensgranskning av alla 50 rader och matchande testförväntningar. **0 nya verifierat spelbara/publicerade uppgifter.** Faktisk sv-SE-TTS, fonetisk modersmålsbedömning, visuella enhetstest, React/Vitest, full TypeScript och produktionsbygge saknas; ändra inte main eller Cloudflare direkt och integrera inte hela äldre branchens runtime-diff.
