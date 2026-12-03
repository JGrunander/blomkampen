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

## Återförd, byggvaliderad grammatikkälla

`content/source/icelandic-food-plurals-grammar-20261203.json` bevarar tolv äldre övnings-ID:n och deras egna nivåer: fem Medel och sju Svår. Tio rader från förhandsimporten och den återfunna pluralen LAUKAR bevaras ordagrant från originalen. VÍNBER (`is.grammar.205.02`) behåller originalets mening, facit, grundpost och nivå. De tretton ledtrådsparen återbrukar det maskade underlaget så att den oförändrade pluralformen hålls dold före svar. `content/source/icelandic-food-plurals-parent-20261203.json` återför den redan författade grundposten LAUKUR (`is.ordinary.58.03`). Den delar betydelse med svenska LÖK (`vocabulary.easy.20261104.10.sv.04`).

| Arkiv | Källa under `content/source/` | Återförda ID:n |
| --- | --- | --- |
| Bas v83 | `icelandic-32.json` och `icelandic-33.json` | `is.grammar.32.24`, `is.grammar.33.06`, `is.grammar.33.16`, `is.grammar.33.17` |
| Bas v83 | `icelandic-58.json` | `is.ordinary.58.03` |
| Överlagring v61 | `icelandic-137.json` och `icelandic-188.json` | `is.grammar.137.07`, `is.grammar.188.02` |
| Överlagring v61 | `icelandic-189.json` och `icelandic-190.json` | `is.grammar.189.09`, `is.grammar.189.11`, `is.grammar.190.02` |
| Överlagring v61 | `icelandic-205.json` | `is.grammar.205.02`, `is.grammar.205.04`, `is.grammar.205.05` |

Kör `npm run content:build` och `node --test scripts/icelandic-food-plurals-source.test.cjs`. Bygget använder samma grammatikkontroll, explicit nivåtabell och ledtrådsuppslag som tidigare. Källraderna sparas utanför spelbanken. EPLI ligger kvar under sitt befintliga `is.grammar.10.04`. APPELSÍNA väntar på svensk ordmotsvarighet. PLÓMA, AGÚRKA, HVÍTLAUKUR och SVEPPUR väntar på motsvarande isländska grundposter. SVEPPUR har också två föreslagna facit att stämma av. Oberoende språkgranskning och aktiveringsprov med röst och enheter hör till #403.
