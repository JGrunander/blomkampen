# Provordsutbyggnad, block 02 – 2026-11-02

## Faktiskt utfört

80 ytterligare ord, 10 på vart och ett av engelska, spanska, franska, tyska, serbiska, japanska, koreanska och förenklad kinesiska. Varje ord har en egen direkt och indirekt ledtråd. De 160 befintliga internationella orden och svenska innehållet har inte ändrats.

Källpaket: `content/source/exam-vocabulary-expansion-02-2026-11-02.json`. Alla nya poster har status `reviewed`, inte `published`. **Detta är ett förberett innehållsblock; inga av dessa 80 ord har ännu lagts till i spelkatalogen eller runtime.** Befintligt spel har fortfarande 20 ord per övrigt språk. Tillsammans finns 30 förberedda/befintliga ord per språk; det får inte rapporteras som 30 spelbara.

## Källkontroll

Tryckta former och PDF-sidor är registrerade per ord. Engelska kommer från officiellt SAT-övningsprov 5, spanska från Kataloniens PAU 2025, franska från franskprovet 2024, tyska från IQB:s uppgiftspool 2024, serbiska från Belgrads filologiska fakultets inträdesprov 2018, japanska från Kokugo 2025, koreanska från 2025 års 수능 (genomfört 2024), kinesiska från NEEA:s officiella anpassningsprov 2024. Serbiska sidor 7–8 (tryckta 19–20) och kinesisk bildsida 1 har granskats visuellt i originalen. Ord i text, svarsalternativ och förklarande exempel skiljs åt. Inga nya återkomster över flera provår påstås.

## Verifiering

Repositoryts `validatePackage` passerar för samtliga 240 internationella ord inklusive de 80 förberedda. Noll dubbla ID:n, noll dubbla svar inom respektive provspråk, noll exakta svarsläckor i direkta/indirekta ledtrådar. Sluttecken, språkens alfabet, kana/hangul/hanzi-konfiguration och sidgränser kontrollerade. Detta är AI-redaktionell granskning, inte extern modersmålsgranskning.

## Återstår

Importera blocket idempotent i befintliga källpaketet/katalogsharden, utöka hårdkodade 160/20-antaganden i provkontrollen, kör innehållsbygget så `published.json` och kinesiska pinyinregistret uppdateras, verifiera riktiga menyer/urval/delning, och fortsätt bygga betydligt större ordmängder. Full appbyggnad och visuell QA är inte utförda. Ingen Lovable-publicering.

Arbetsmiljön saknade GitHub-inloggning för lokal git clone. Connectorns läsning av det stora genererade `published.json` gav tomt innehåll/transportfel; filen har därför inte skrivits över eller återskapats delvis. Små GitHub-filer kan fortfarande läsas och detta förberedda block sparas separat i main.
