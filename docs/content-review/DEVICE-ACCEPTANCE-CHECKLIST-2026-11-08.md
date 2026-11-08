# Blomkampen – verklig enhetskontroll
Datum: 2026-11-08. Utgångspunkt: main 39f89b54bf619472a5f50a6b711cad81b4639853.

Detta är en förberedande checklista för det norska hindret och de enhetstester som senare ska ingå i slutöversynen. Den innebär inte att språken, Babblarna, knapparna eller slutöversynen är klara.

## Det som behövs nu för att låsa upp norskan

Använd en dator där norsk talsyntes fungerar och en förhandsvisning byggd från aktuell GitHub-main. Den offentliga Lovable-sidan har tidigare visat en äldre tangentbordsversion; den är inte automatiskt bevis för aktuell kod. Ingen Lovable-publicering behövs för ett lokalt test.

Om projektet inte redan finns lokalt: hämta JGrunander/blomkampen från GitHub och öppna terminalen i projektmappen. Med Node/npm installerat, kör:

```sh
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 8081
```

Öppna http://127.0.0.1:8081/?lang=nb i samma dator. Spara vilken main-commit som testades. Röstutbudet beror på operativsystem och webbläsare; kontrollera att en norsk nb/no-röst finns och fungerar. Installera vid behov en norsk talsyntesröst genom enhetens vanliga språk-/hjälpmedelsinställningar. Svensk eller engelsk uppläsning räknas inte som ett godkänt norskt ljudtest.

- Slå på ljudet. Välj Norsk bokmål för både ord och ledtråd. Läs upp en vanlig fråga. Kontrollera att kategorin hörs först och därefter rätt ledtråd, på norska.
- Kontrollera både direkt och vag ledtråd. Byt sedan bara ledtrådsspråk och kontrollera att svarsspråket fortfarande är norska. Slå av ljudet under uppspelning och kontrollera att det stannar.
- Kontrollera båda tangentbordslayouterna: norskan ska ha 35 bokstavstangenter inklusive É, Ö, Œ, Ă, Ș och Í utöver de 29 norska basbokstäverna. Kontrollera att knapparna går att nå och trycka. S och Ș, A och Ă samt I och Í ska vara skilda gissningar.
- Kontrollera också finska i båda layouterna: 35 tecken, inklusive Š, Ž, Ă, Ș, É och Í utöver A–Z/Å/Ä/Ö. Svenskan ska fortsatt ha 29 synliga tangenter, utan separat É.
- Anteckna enhet, operativsystem, webbläsare, testad commit, röstnamn/locale om det visas, samt godkänt/fel för kategori före ledtråd, båda ledtrådsvalen och båda tangentbordslayouterna. Vid fel: ange exakt fråga, valt ord-/ledtrådsspråk och vad som hördes eller syntes.

För att godkänna aktuell main i agentens testmiljö behövs dessutom en fungerande webbläsarmiljö som får starta Chromium och når bygget. Ett lyckat test i en annan dator ska dokumenteras som just det enhetstestet; det bevisar inte automatiskt andra enheter.

## Kvarvarande enhetstester inför den senare slutöversynen

| Område | Gör så här | Godkänt när |
|---|---|---|
| Uppläsning | Prova relevanta språk på dator och iPad, båda ledtrådsvalen, mute och upprepad uppspelning. | Rätt tillgänglig röst används, kategori föregår ledtråd och saknad röst meddelas ärligt. |
| Pekskärm | Tryck bokstäver, öppna/stäng menyer och hjälp med fingret. | Inga fastnade eller dubbla tryck; alla kontroller går att nå. |
| Rotation | Rotera mobil/iPad stående–liggande under en omgång och med en meny öppen. | Omgången bevaras och inga nödvändiga kontroller klipps bort. |
| Fullskärm | Gå in/ut med knappen och enhetens vanliga återgång. Testa även efter rotation. | Kontrollerna fungerar och layouten återställs utan att omgången tappas. |
| QR-kamera | Skapa lärardelning och skanna med en annan enhet efter tillåten kameraåtkomst. En lokal localhost-adress fungerar inte som mottagaradress på den andra enheten. | QR öppnar en nåbar avsedd delning med rätt lista och inställningar, utan onödig elevspårning. |
| Elevanvändning | Låt en vuxen handleda ett kort prov på skolans avsedda enheter, utan att lämna elevuppgifter här. | Eleverna hittar språk, tangentbord och hjälp; ord, ljud och svårighet fungerar begripligt. |

Markera varje rad godkänd, fel eller inte testad. Spara problem och vilken enhet de gäller. Ljud-/fullskärmsknapparnas beslutade 25-procentsändring ska testas efter att den senare genomförts: större på större skärmar, oförändrad på mobil stående. Den ändringen har inte påbörjats i denna kontroll.
