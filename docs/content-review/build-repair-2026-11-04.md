# Byggfel rättade via GitHub, 2026-11-04

Utgångspunkt: 8e24b7d3f1d0a4e620894e4f2c2529c6ea5a5e0d.

TypeScript-kontrollen reproducerade syntaxfel i src/content/word-levels.json: en bokstavlig markör för 82 654 utelämnade byte hade ersatt innehåll. Den saknade delen återställdes med oförändrade textdelar före och efter skadan; fyra bevarade, giltiga lokala källkopior gav samma återställning. De språkegna nivåbesluten bevaras, inklusive 400 unika spelbara Lätt-svar vardera på svenska och engelska.

Samma kontroll av JSON-filer fann avklippt innehåll i content/source/existing-review-decisions.json och den genererade src/content/published.json. Granskningssignaturernas saknade 539 466 byte återställdes från den bevarade källkopian med exakt byteantal och bibehållna omgivande textdelar. Spelbanken återskapades från nuvarande katalog genom det ordinarie innehållsbygget: 13 713 publicerade poster och 323 bevarade utkast.

Ett produktionsbygge med standardinställningar för Node misslyckades också med JavaScript heap out of memory vid cirka 2 GB. Vites json.stringify aktiverades för att undvika att de stora JSON-filerna expanderas till syntaxnoder för varje egenskap. Samma produktionsbygge passerade därefter utan höjd minnesgräns.

Verifiering:
- tsc --noEmit -p tsconfig.app.json: godkänd.
- tsc --noEmit -p tsconfig.node.json: godkänd.
- npm run build: godkänd, Vite-bygge 7,67 sekunder plus innehållsbygge/export/PWA.
- contentCatalog, swedishBeginner400, englishBeginner400 och newWordLevelPolicy: 19 tester godkända.
- Första granskningens 6 446 signaturer, andra granskningens 6 043 signaturer och 4 248 stödledtrådssignaturer: godkända.
- Samtliga JSON-källor i kontrollkopian kan läsas; tsconfig-filer tillåter JSONC och kontrollerades med TypeScript.
- GitHub-blobbarnas SHA verifieras mot de fullständiga lokala filerna, så ingen trunkerad verktygsutmatning kan sparas som ersättning.

Ingen Lovable-AI eller separat publicering användes. Lovables egen publiceringskontroll är inte verifierad från denna miljö.
