# Godkända banker för Språklekar

Lägg en språkgranskad och provspelad bank i den här katalogen när den ska aktiveras. En JSON-fil innehåller ett språk och ett spelläge från den befintliga menyn. Vite hittar filen automatiskt. Samma spelväg laddar den i det egna läget, i blandad och stegvis träning och, för minnesbanken, i den separata minnesleken.

```json
{
  "schemaVersion": 1,
  "status": "approved",
  "id": "sv-sentence-example",
  "language": "sv",
  "mode": "sentence",
  "tasks": [
    {
      "id": "sv-sentence-example-001",
      "spokenPrompt": "Räven springer fort.",
      "answer": 3,
      "answerUnits": ["Räven", "springer", "fort"]
    }
  ]
}
```

Exemplet visar formatet. Använd beständiga ID:n som är unika mellan bankerna. Räkne- och klappövningar behöver `spokenPrompt`, numeriskt `answer` och de granskade `answerUnits`. Enheten följer läget och språket, inklusive mora i japanska. Bildövningar behöver tre distinkta `options` med befintliga bilder, rätt `answer` och en uppläsningsbar `spokenPrompt` eller ett giltigt ljudklipp i de lägen som använder klipp. I `phonemes` (Ljuda ihop) är ett befintligt inspelat fonemklipp obligatoriskt; text, IPA eller ett uppläst helt ord får inte ersätta klippet. Filförekomst är inte i sig bevis på att inspelningen motsvarar målordet; kontrollera rättigheterna, segmenten och facit genom faktisk provlyssning före godkännande. Minnesövningar anger `sequence` med två eller tre olika ord och `position` som giltigt index (0–1 respektive 0–2). Tvåordsövningens index 1 betyder sist, aldrig mitten; treordsövningens index 1 betyder mitten. Båda har tre bildalternativ. Övningar med avvikande första ljud eller borttagen orddel behöver `answerExplanation`. Borttagning av orddel anger även `compoundWord` och `removedPart`.

Utkast ligger utanför katalogen. Format- och byggkontroller kompletterar språkgranskning, ljudprov och provspelning. Testa på kandidatens SHA och använd ordinarie synk till `main`. En ny bank till ett redan aktiverat språk och läge kräver bara den godkända JSON-filen. Ett nytt språk eller läge behöver först sin egen spelprofil med meny, instruktioner, ljud och eventuella språkregler. Blomkampen Nybörjare använder sin befintliga ordlista.

Kontrollera laddningen med `npx vitest run src/test/approvedSoundPlayBanks.test.ts` och med projektets vanliga bygge för integrationskandidaten.

En godkänd bank kan dessutom ange `category: { id, label }` för en separat lokal menyknapp under en redan befintlig övningsmekanik. Återanvänd samma ID och lokala etikett för fler banker i kategorin. Banker utan category fyller på det befintliga läget utan ny knapp. Provmärkningar får endast göras i en separat tillfällig test-worktree; lägg aldrig prov-JSON i denna katalog i Git.

För svenska och finska räkne- och klappbanker måste varje explicit `answerUnits`-del vara ett enskilt ord respektive en enskild stavelse utan blanksteg, även utan inledande eller avslutande blanksteg. Två ord får inte grupperas i samma del för att minska facitantalet. Detta är en strukturell spärr för dessa två språk, inte en automatisk språkgranskning av stavelsegränser eller uttal. Övriga språks särskilda muntliga enheter behåller sina regler.

Bank- och uppgifts-ID är beständiga, skiftlägeskänsliga identifierare i Unicode NFC utan blanksteg, kontroll- eller formattecken. Svenska accenttecken i befintliga ID bevaras. En alternativ osynlig eller dekomponerad stavning av ett ID avvisas, inte omtolkas till en ny övning. Inga godkännanden följer av denna kontroll.
