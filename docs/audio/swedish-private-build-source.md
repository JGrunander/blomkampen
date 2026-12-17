# Svenska effektljud: privat byggkälla och integrerad leverans (utkast)

Arbetskö: #708. Ingen ljudfil, API-nyckel eller privat manifest ingår i denna gren.

- Standardbygget utan `BLOMKAMPEN_APPROVED_SV_EFFECTS_FILE` använder alla original.
- En privat, åtkomstbegränsad byggmiljö kan sätta denna miljövariabel till en lokal JSON-fil utanför repot. Manifestet ska aldrig läggas i Git, public, dist, en publik Actions-artifact eller bygglogg. För lokal utveckling är *.local redan gitignorerat. Permanent privat lagring/Cloudflare-inmatning är ännu inte konfigurerad.
- Manifestet är ett objekt med ljud-ID som nyckel. Varje värde har `approved: true`, `commercialUseVerified: true`, `sha256` (64 gemena hextecken) och `mp3Base64` (kanonisk Base64). Flaggorna är ett uttryckligt releasebeslut, inte ett automatiskt licensbevis. Endast godkända och dokumenterat licensierade ljud ska ingå; hund är nu tillåten enligt senare användargodkännande; piano/gitarr och exkluderade ID:n förblir original. Samma godkända effekt används på alla 12 språk, endast i Lyssna på ljud.
- Vite bäddar in godkända ljud som data-URL i spelkoden, inte som separata MP3-assets. Det är ingen DRM och i sig inget slutligt juridiskt klartecken. Verifiera licensvillkor, faktisk distribution, innehållets akustiska QA, hash, bytegränser, offlinecache, uppspelning i Safari/iPad och produktionsbygget innan merge. Sätt inte variabeln i ett publikt PR-bygge.
- Fel i ett konfigurerat manifest stoppar bygget; utan manifest finns original-fallback. Återställ genom att ta bort en enskild override i det privata manifestet eller avkonfigurera manifestet och bygga om.
- Handklappning och nycklar behåller originalen. Byggvalideringen avvisar dessa ID i leveransmanifestet och spelkoden behåller originalet även om en sådan override ändå tillförs vid körning.
- Lokal validering utan API/anrop: `node --experimental-strip-types scripts/approved-swedish-effects.test.mjs`. Den testar endast manifestvalidering med syntetiska bytes, inte MP3-avkodning eller fullständig Vite-integration.

Ingen ny ElevenLabs-generering, ingen ändring av Azure, ordinarie workflows eller scheman. Hund, katt och ambulans ska återanvändas från bevarade prov när kommersiell rätt och privat byggkälla är verifierade.
