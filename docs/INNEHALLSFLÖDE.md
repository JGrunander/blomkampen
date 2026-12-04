# Ord och språk utan Lovables bygg-AI

## Förbered i ChatGPT

Utgå från src/content/catalog.json eller panelens Importmall. Behåll schemaVersion, språkdefinitioner och kategorier. Lägg ord i entries med unika entryId och gemensamt conceptId för verkliga översättningar av samma begrepp. Håll isär exempelvis djuret turkey och landet Turkey.

Alla nya poster ska börja med reviewStatus: draft. categoryIds avser stabila kategori-ID:n. acceptedAnswers innehåller exakt godkända svar och bevarar språkets diakritiska tecken. Bilder kopplas med geoEntityId och requiredMediaId.

Mandarin kräver explicit pinyin-läsning och tecken- eller pinyinsvar. Japanska använder explicit kana-svar, inklusive små kana, långt vokaltecken och gemination. Koreanska svar använder hela moderna hangulblock, med läsning och svarsenheter. Det går att prova varje utkast med Prova i panelen.

## Använd kontrollpanelen

1. Importera JSON och kontrollera antalet nya/uppdaterade ID:n.
2. För in som lokalt utkast. Orelaterade poster ligger kvar.
3. Sök och granska ord, ledtråd, ordklass, svårighetsgrad och språkregler. Prova övningen.
4. Markera att innehållet granskats och välj Godkänn för publicering. Spara ordet. Ändras något efter godkännande återgår posten till utkast.
5. Exportera ordbanken. Utkastet ligger bara i enhetens webbläsare tills exporten förs in i GitHub. Vid en äldre lokal version visas en varning; exportera först innan återställning.
6. För in exporten som src/content/catalog.json, kör kontroller och granska diffen. Publicerade poster förs till elevspelet vid bygge. De fem nya språken finns under Fler språkövningar; utkast visas endast i verkstaden.

Nya kategorier får ett beständigt ID och separata namn för de åtta språken. När en publicerad post använder kategorin tas den med i spelets filter automatiskt. Samma kategori-ID används även om namnet ändras.

## Arbeta direkt i GitHub-koden

npm run content:import -- paket.json validerar och visar effekten utan att ändra något. Lägg till --apply för att införa importerade poster som utkast. Både importen och bygget stoppar felaktiga paket.

npm run content:build genererar src/content/published.json och src/content/category-index.json. Dessa filer ska aldrig redigeras för hand. npm run export:words genererar de tre publika Markdown-listorna. npm test, npm run lint och npm run build kontrollerar ändringen. npm run test:e2e kör webbläsartesterna när Playwright Chromium är installerat.

Designexporten ersätter src/content/design.json efter granskning. Färgvalen är små gemensamma tema-inställningar; de ändrar inte alla äldre specialritade speldekorationer.

## Återställning och ansvar

Återställ utkast läser den senast byggda GitHub-katalogen och raderar enhetens lokala ordutkast. Exportera först om ändringarna ska sparas. Tidigare publicerade katalogversioner kan återställas genom GitHub-historiken.

Ingen GitHub-token eller administrativ skrivnyckel ligger i webbappen. Panelen skickar inte ändringar till GitHub på egen hand. Att sidan kan användas offline efter inläsning ersätter inte den nätåtkomst som behövs första gången eller Jamfs tillåtelselista.
