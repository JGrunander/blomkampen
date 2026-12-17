# Blomkampen: ändringstålig QA (tekniskt förslag under #731/#741)

Detta är en teknisk arbetsmodell, inte ett godkännande av nya publiceringsregler.
Befintliga obligatoriska checks samt P1/P2-spärrar och central mergeägare består.

## Testkontrakt
- Innehåll: använd riktiga stabila entryId/conceptId, aktuella katalogshards och manifest. Kontrollera referensintegritet, format, ljud/bildkopplingar, dubbletter och språk. Inga fasta totalsiffror för växande banker.
- UI: använd tillgängliga roller där rollen är själva kontraktet och stabila test-ID:n för entydiga domänobjekt; undvik CSS-klasser och position som identitet. Testa verklig funktion, inte bara att en knapp finns. Testa gemensamma flöden på huvudversionen och relevanta delningsversioner.
- Lagring: verifiera en bank som överstiger localStorage, save/reload/export, migration av äldre lokala utkast, revisionsvarning, explicit avstämning, fel utan överskrivning. IndexedDB-transaktionskvittot, inte renderad status ensam, styr sparbeskedet.
- Testdata: läs aktuell källa och testa invarianta egenskaper. Fasta pedagogiska krav (t.ex. svenska alfabetets 29 bokstäver) förblir fasta.
- Produktionspreview för browser-QA. Separera installation/bygge, testinsamling, faktisk testkörning och rapport. En startad körning är inte bevis på passerade tester.

## Regler för förändring
- Varje ändring med nytt/ändrat beteende ska komplettera eller uppdatera relevanta tester i samma PR. Ändra inte assertioner bara för att göra dem gröna. Testa negativa fall, borttagna/ogiltiga referenser och blockerande fel.
- Använd befintlig konservativ riskklassificering i #741: okänd eller gemensam förändring kräver bredare QA. Låg-risk-undantag först efter verifierad riskmodell och godkända obligatoriska kontroller.
- För baselinejämförelse: exakt app-SHA på båda sidor, identiska relevanta testdefinitioner och miljö. Teständringar som avsiktligt verifierar ett nytt kontrakt märks tydligt. Saknade rapporter, samlingsfel och oväntade skip får aldrig räknas som godkänt.
- Full browser-QA använder samma kandidatdefinitioner mot kandidatappen och exakt PR-basapp i varje shard. Båda kompletta Playwright-JSON-rapporterna och den maskinella P1–P4-jämförelsen sparas i samma körningsartefakt. Ny, ändrad eller saknad testidentitet/status/normaliserad diagnos är P2; endast exakt identiskt tidigare browserfel är P4. Körnings- eller rapportfel är P1.
- För varje testblock: bevara resultat per stabil identitet, diagnos, commit, matris och tidsåtgång. Följ upp befintliga P3/P4 i #756 utan att nedgradera nya eller verkliga produktfel.

## Verifieringsordning
1. Rätta och verifiera de sex kvarvarande fokuserade browserfelen från 49636956909.
2. Nästa riktade block: shared-game/startChoice/teacher, därefter övriga dokumenterade fel. Ingen blind timeoutförlängning.
3. Verifiera full regression och blockeringslogik (inklusive avsiktligt negativt kontrollfall).
4. Verifiera faktiskt uppladdat material: intake-trigger → manifest/ID → koppling → QA → central merge → liveproduktion. Inget automatiskt publiceringspåstående före faktiska körningsresultat.
