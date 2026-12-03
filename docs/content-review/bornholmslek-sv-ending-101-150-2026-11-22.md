# Bornholmslek – xx:46 – sv-SE Sista ljudet, källutkast 101–150
Datum: 2026-11-22. **Oaktiverat innehåll. Inte spelbart eller publicerat.**

## Faktiskt nytt innehåll
- 50 individuellt valda svenska hörord (ID 101–150), varav 50 skilda talade målord, 41 olika korrekta avbildade svar och en tydlig kontrast mellan rätt slutljud och två felaktiga slutljud per uppgift.
- Föreslagna slutljudsklasser: t (6), s (6), l (6), n (6), m (2), k (6), r (6), a (6), v (4), g (2). Synligt frågefält döljer målordet; författad uppläsningsfråga innehåller det.
- Inga nya bildmotivfiler, ljudklipp, inspelningar, UI-ändringar eller omkastningar räknas som nya grunduppgifter. Befintliga bilder refereras från den svenska källbanken.
- JSON: `src/content/soundPlay/sv-ending-101-150-20261122-draft.json`. Node-audit skriven: `scripts/qa-sv-ending-101-150-20261122.cjs`. Den här grenen innehåller ingen aktiverande import eller routing.
- **0 nya verifierat spelbara**. Samtliga rader: `playable:false`, `nativeSpeechApproved:false`, `childPictureApproved:false`, `audioClip:null`.

## Dubblettgräns och tidigare arbete
Den här banken är ett separat tillägg till tidigare 100 föreslagna svenska slutljudsuppgifter: 24 i main-källan, 26 i PR #57:s första utbyggnad och 50 oaktiverade källuppgifter på samma PR-gren. De 50 nya målordens stavningar jämfördes mot samtliga dessa 100: ingen direkt återanvändning. **150 är en källprojektion om blocken samordnas**, inte en produktionstotal. PR #57 innehåller äldre GUI-filer och får aldrig sammanslås helt.

## Faktiskt körda kontroller
- Före sparning: **558 V8-källassertioner utan fynd** mot 50 nya poster, 100 tidigare målord och bildposter från GitHub main. Kontrollerade ID, unika mål, uppgiftsstruktur, tre skilda svar, bildnycklar, slutljudskontrast, korrekt svarplats, avsaknad av synlig facitläcka samt oaktiverad release-status.
- Efter GitHub-återläsning: nio riktade V8-kontroller passerade över sparad JSON, inklusive 50 olika ID och målord, korrekt svar och bildordning, två felalternativ och release-spärr.
- Node-auditen är **skriven men inte exekverad** i komplett checkout. Isolerad Node-miljö fanns men direkt hämtning från raw.githubusercontent.com misslyckades med DNS, så ingen Node-körning tillskrivs detta block.
- **Inte körda/godkända:** projektets Vitest, TypeScript, full innehålls-/Vite-/Cloudflare-build, verklig sv-SE-TTS, barn-/modersmålsgranskning, webbläsare, mobil och iPad.

## Kvalitetsgrind och exakt nästa block
1. Samordna enbart denna käll-JSON med saknade källposter från PR #57 mot färsk main under giltigt verifierat ensamägarskap och expected-SHA. Inga gamla runtime-snapshots.
2. Gör verklig svensk fonetisk kontroll per uppgift, särskilt r i morfar/syster/papper/socker/vinter/hummer, g i väg/skog, och konsonantgrupper i tält/salt/mjölk/park. Provlyssna vald sv-SE-röst, granska alla tre avbildade alternativ och ersätt tvetydigheter.
3. Kör `node scripts/qa-sv-ending-101-150-20261122.cjs`, relevanta Vitest och TSC, content- och Vite-bygge. Kontrollera visning i stående telefon, iPad och dator, därefter säker aktivering av en kvalitetsgodkänd delmängd.
4. Fortsätt under tiden med andra självständiga Bornholmslek-övningar enligt etapperna 50→100→250→500, svenska referens först och ukrainska sist. Separat kvällsintegration hanterar samordningsskuld.

## Integrationsblockerare till 23 november
- **Känt hinder:** säker gemensam låsvärd och exklusivt skrivägarskap är inte verifierade. Påverkar enbart integration i main; inte isolerad innehållsproduktion. Nästa steg: verifiera gemensam värd, ta endast eget livstidsbundet flock, läs ny main/expected-SHA och kör samtliga tester innan skrivning. Eventuell åtkomst: repository-write och tillgänglig gemensam låsmiljö.
- **Kontrollhinder:** komplett installerad projekt- och enhetsmiljö/TTS saknas i denna körning. Nästa steg: QA i riktig checkout och ljud-/responsiv kontroll; inget UI kan godkännas enbart från denna källbank.
- Relaterad källa: [PR #57](https://github.com/JGrunander/blomkampen/pull/57), som måste jämföras selektivt, inte blindmergas.
