# Bornholmslek :46 – sv-SE Sista ljudet, isolerat block 151–200
2026-11-22. **Endast redaktionella källförslag. Ingen ny spelbar uppgift, ljudfil eller publicering.**

## Nya verkliga källrader
- 50 nya självständiga svenska hörord (ID 151–200), fem i varje ljudgrupp: t, s, l, n, m, k, r, v, g och a. Källordningen är varvad mellan ljudgrupperna för att inte lägga fem identiska bildsvar i rad. 34 olika rätta bildord; m och g har endast ett befintligt lättbegripligt svarmotiv vardera i detta utkast.
- Varje uppgift har ett individuellt hörord, föreslaget slutljud, svar med bildsymbol, två ljudmässigt skilda felalternativ, talad fråga, syntesrelevant granskningsnot och explicit oaktiverad status.
- Bilder och svarstexter återanvänder enbart observerade bildord/emoji från den föregående isolerade [PR #101](https://github.com/JGrunander/blomkampen/pull/101). Inga nya grafiska tillgångar.
- Källfil `src/content/soundPlay/sv-ending-151-200-20261122-draft.json`. Självständigt Node-test: `scripts/qa-sv-ending-151-200-20261122.cjs`.
- Dubblettjämförelse mot föregående 100 cues i PR #101:s QA samt de 50 cues i PR #101:s JSON: inga identiska mål. **200 är ett villkorligt samordnat källantal, inte faktisk runtime eller publicerat innehåll.**
- Fyra ljudgrupper innehåller uppgifter där talsyntes/dialekt eller konsonantsekvens behöver extra avlyssning: r, g, sammansatta slutkluster och bokstavsdubbling.

## Faktiskt körda kontroller vid utkastframställningen
- V8-test i innehållsarbetet: 804 positiva strukturassertioner för 50 genererade rader, facit, ordning, individuell ljudklass, exakt bildord och releasegrind.
- Sex manuellt inducerade mutationer (fel bild, fel slutljud, förskjuten svarplats, felaktigt aktiverad rad, överlappande mål, felaktigt distraktorljud) stoppades av validatorn.
- Källinnehållet kontrollerades mot exakt 150 tidigare hörord och 43 observerade bildord i PR #101.
- Node-testfilen är sparad för reproduktion men har INTE körts i fullständig projektcheckout. Vitest, TypeScript, Vite/Cloudflare-build, sv-SE-uppläsning, bildacceptans och verkligt spelprov är INTE genomförda.

## Återhämtning och nästa steg
1. I en riktig isolerad checkout: kör `node scripts/qa-sv-ending-151-200-20261122.cjs` och de riktade befintliga testerna.
2. Gör individuell faktisk svensk fonetisk lyssning per hörord (särskilt r-dialekt, g, `bank`/`folk` och `filt`), granska varje bilds begriplighet för 6-åringar. Ersätt tvetydiga exempel före runtimeaktivering.
3. Granska enda innehållsfilerna från PR #57, #101 och denna källa mot färsk main, utan gamla UI-snapshots. Håll separat livstidsbundet exklusivt OS-lås endast på verifierad gemensam värd; verifiera expected-SHA, riktade tester och build. Ändra inte `:16`-bank eller facit-UI i main.
4. Om integration är blockerad, behåll detta utkast och fortsätt nästa övningsvariant/språk; överför detta och återstående test- och låspunkter till kvällsintegrationen den 22–23 november.

## Blockerare för 23 november
- Shared-host OS-lås/expected-SHA och eventuell repo-write behöver verifieras före main-push. Påverkar endast integrering; nästa steg är verifierat lås och full QA.
- Verklig fonetik/TTS/bild/phone/iPad QA saknas. Påverkar aktivering; nästa steg är provlyssning och enhetstestning.
- GitHub Actions `startup_failure` enligt [issue #78](https://github.com/JGrunander/blomkampen/issues/78); kontobehörigheter/budget kan behöva kontoinnehavarens kontroll, men detta stoppar inte fler källblock.
