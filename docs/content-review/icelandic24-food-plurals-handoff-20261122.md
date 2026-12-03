# Stora arbetslistan :16 – Icelandic24, 22 november 2026

**Isolerat källutkast – inte aktiverat och inte publicerat.** Innehåller 18 självständiga isländska pluralövningar inom mat, 54 individuellt formulerade direkta/vaga ledtrådspar på isländska, svenska och engelska. Två oförändrade pluralformer (EPLI/EPLI och VÍNBER/VÍNBER) övas tillsammans med omljud (GULRÓT/GULRÆTUR, KARTAFLA/KARTÖFLUR, GLAS/GLÖS) och suffixbyten. Individuella preliminära svårighetsnivåer och pluralförklaringar finns i källfilen.

## Källor och kvalitetsgräns
Fruktpar: https://www.youtube.com/watch?v=9BHprT4quME. Grönsakspar: https://www.youtube.com/watch?v=__-e5LFoPyQ. Glas: https://elon.io/learn-icelandic/lexicon/987337/eru-%C3%BEessi-gl%C3%B6s-hrein. Dessa sekundära exempelkällor stöder många pluralformer, men är **inte** officiell BÍN-granskning eller oberoende modersmålsacceptans. Innan införande krävs BÍN-verifiering per ord och kontroll av isländska formuleringar, 13-språksmålet, kategori-ID, ordbankens nivåmapping och semantisk dubblett mot tidigare isländska huvudspelsutkast inklusive återhämtningspaket v59.

## Faktiska körtidstester
524 V8-källassertioner genomfördes för unikhet, facit, form, nivå, textinnehåll, lokaler, läckage, registrering av väntande språk och status; 5/5 avsiktligt skadade kopior avvisades. Källfilen ska återläsas från GitHub och kontrolleras igen. Reproducerbart Node-test sparat: `node scripts/audit-icelandic24-food-plurals.test.cjs`, men **har inte körts i den kompletta projektmiljön**.

## Återhämtning/integrering
1. Utgå från denna isolerade PR och läs käll-JSON samt test. Jämför med senaste main, plan och återhämtningspaket (v59), för att undvika semantiska dubbletter.
2. Verifiera samtliga 18 former i BÍN och genomför pedagogisk individgranskning, verkliga isländska uppläsningsprov och resterande ledtrådsspråk. Inga påståenden om fullständig språkacceptans.
3. Mappa först efter godkännande till riktig katalog, `word-levels.json`, publicerbara formklasser och riktiga kategori-ID; kör källtestet, nivå-/ledtrådslookup, `npm run content:build`, riktade appprov och `npm run build` samt iPad/mobiltest.
4. Integrera bara med bevisat gemensamt livstidsbundet OS-lås, färsk main, expected-SHA och rätt ägarskap. Ingen force, blindmerge eller separat deploy. :46-bank och översikts-/historikfiler ändras inte i detta utkast.

**Kort blockerarlista till 23/11:** BÍN, modersmål och röstprov saknas (kräver käll- och enhetsgranskning); samordning mot v59, full projektmiljö och gemensamt lås saknas för main (kräver dubblettkontroll, byggen, skyddad checkpoint); befintligt GitHub Actions-startfel följs separat i issue #78. Ingen ny behörighet uppdagad.

## Förhandsimport av befintliga rader

Kör `npm run content:build` och sedan `node scripts/plan-icelandic-food-plurals.cjs`. Kommandot skriver en JSON-rapport till standardutmatningen med förslag (`before` och `after`), oförändrade rader och avvisningar per käll-ID. Lägg till `--against <fil>` för att jämföra mot en JSON-array med redan sparade grammatikrader. Kör sedan `node --test scripts/plan-icelandic-food-plurals.test.cjs`.

Referensuppgiften `is.grammar.05.01` använder `grammar-completion`, ett isländskt substantiv som grundord, ett explicit pluralfacit och en maskad mening. Förhandsimporten läser matpluralfilen, de tre språkfilerna, sparade BÍN-former och överlappsbeslut. Den föreslår en grammatikrad med det dokumenterade äldre ID:t och den matchande grundpostens kategori. Källbankens nivå bevaras. För oförändrad stavning används den redan maskade meningen. Befintliga källor och elevkatalogen läses utan skrivning.

Varje `recoveryPath` anger var den äldre raden ska kontrolleras innan ett förslag sparas i den dolda grammatikbanken. Bekräfta det äldre ID:t och kontexten i återhämtningsutkastet. Schema, facit och ledtrådsuppslag kontrolleras tekniskt. En aktiveringskandidat kräver fortfarande självständig isländsk språkgranskning och spelprov, inklusive röst och enheter.
