# Små ändringspaket för ordgranskning

Ett ändringspaket är en liten JSON-fil med exakt post-ID, fält samt gammalt och nytt värde. Paketet kan skapas och granskas utan att ladda ner den stora katalogen. Kör sedan verktyget i en fullständig checkout med tillgång till `src/content/catalog.json`:

```sh
node scripts/apply-word-patch.cjs path/to/patch.json
npm run content:build
npm run content:test-sync
```

Exempel (ersätt värdena efter faktisk granskning):

```json
{"version":1,"changes":[{"entryId":"example.id","field":"hint","before":"Tidigare ledtråd","after":"Granskad ledtråd"}]}
```

Stödda fält är `hint`, `vagueHint`, `difficulty` och `hintTranslations`. Kontrollera varje relevant språk och alla beroende kopior av ledtråden. Verktyget skapar inte översättningar och bekräftar inte att texten är språkligt korrekt. Källfiler och andra kopior måste uppdateras i samma arbete när de är relevanta, och projektets kontroller måste köras. Verktyget vägrar hela paketet vid en konflikt, saknat post-ID eller dubbla fältändringar. Ett redan tillämpat paket är en oförändrad körning. Katalogens revision höjs en gång per paket med ändringar.

Verktyget löser inte i sig åtkomst till den stora filen: det behöver en fullständig checkout för att applicera paketet. Det installeras inte automatiskt i byggflödet; automatisering och en fungerande körmiljö måste verifieras innan det används för publicering. Skicka inte känslig information i paketfiler. Kör `node scripts/test-word-patch.cjs` för verktygets egna kontroller.
