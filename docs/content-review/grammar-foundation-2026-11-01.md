# Ordklasser och pedagogisk grund – 2026-11-01

Utgångspunkt: `fde7b2a3601e6e8e8e80be8d99170a948775dac9`. Användaren har begärt granskning och tillämpade rättningar i det befintliga ordspelet på samtliga nio språk. Ingen Lovable-publicering ingår.

## Tillämpat

- 3 992 befintliga ordklassövningar skiljer nu uttryckligen mellan ordträning och att fylla en meningslucka. Ett ensamt `___` är inte ett prov i att identifiera ordklass eller böja ett ord. Skillnaden finns endast i granskningsmetadata; befintlig visning och hjälptext behålls enligt användarens avgränsning.
- 107 ordklassfält och 10 meningskontexter har rättats. Lexikal ordklass skiljs från satsfunktion och från ett helt uttryck. Japanska na-adjektiv har egen etikett; svenska subjunktioner och koreanska sammanbindande adverb behandlas språkvis. Tyska ord med flera lexikala analyser bedöms efter betydelse: exempelvis behåller tidsadverbet `gleich` och satsadverbet `offenbar` adverbetiketten.
- Pronomen och räkneord går att välja i alla nio språk. Konjunktioner visas där språkprofil och innehåll stödjer det. Svenska får dessutom subjunktioner. Koreanska får inte en påhittad konjunktionsklass. 90 nya, språkegna meningsövningar tillför sex pronomen och fyra sammanbindande ord per språk.
- Betydelseledtrådar skiljer sällskap/uppräkning från redskap, riktning från mål och mottagare från riktning. Både direkt och indirekt ledtråd använder samma korrigerade meningskontext. Generella ledtrådsändringar och kinesiska svarsläckerättningar har återställts; endast grammatiskt motiverade partikel-/prepositionsrättningar behålls.
- Befintlig generell kategorihantering, uppslagning och exempelvisning är återställda. Räkneord och övriga språkegna ordklasser behåller sina ordklassfilter.
- Redaktör och bygge använder samma explicita rättningslager. Det avvisar saknade ID:n, ändrade målsvar och dubbletter. Historiska råposter och granskningssignaturer bevaras, liksom alla 323 opublicerade poster. Lokala redaktörsutkast skrivs inte över.

Exakta rättningar och kapacitet finns i `grammar-foundation-2026-11-01.json`. Reproducerbart rättningsunderlag finns i `src/content/reviews/grammar-foundation.json`.

## Pedagogiska referensramar

Skolgrammatisk terminologi varierar mellan språk och mellan analysmodeller. Menyn är en pedagogisk gruppering, inte ett påstående att alla språk har identiska ordklasser. Kontextbundna pronomen i japanska och koreanska ska inte presenteras som en universell modell för artigt vardagstal.

- Svenska Akademiens grammatik: https://svenska.se/SAG.pdf
- Tyska IDS, skillnaden mellan adverb och adverbiellt använda adjektiv: https://grammis.ids-mannheim.de/progr%40mm/1575
- Duden, betydelseberoende klassificering: https://www.duden.de/rechtschreibung/ploetzlich och https://www.duden.de/rechtschreibung/offenbar_unzweifelhaft_augenfaellig samt https://www.duden.de/rechtschreibung/wahrscheinlich_vermutlich_mutmaszlich
- Japan Foundation, grammatisk läromedelsöversikt: https://www.kyozai.jpf.go.jp/kyozai/grammar/text/kanalist/ja/render.do
- Koreanska National Institute of Korean Language, exempelvis substantivet 나중: https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=62275
- Spanska INTEF, ordklasser i undervisning: https://descargas.intef.es/recursos_educativos/It_didac/Leng_Pri/6/06/01_Repaso_de_las_clases_de_palabras/las_clases_de_palabras.html

## Avgränsning och kvarvarande innehållsarbete

Detta är en genomgång av språkprofiler, övningsmodell, åtkomst och identifierade innehållsfel. Den är inte en oberoende modersmålsattestering av alla 12 130 publicerbara poster eller alla stödöversättningar. Automatiska kontroller av tillgänglighet och signaturer ersätter inte språkgranskning. Fullständig redaktionell kontroll per språk och elevnivå återstår, särskilt idiomatisk användning, artighet, alternativa grammatiska analyser och distraktorer/frågor med flera möjliga svar.

Målet om 100 ord/kontexter behålls. Efter korrigerad klassificering saknas 3 engelska determinerarkontexter, 8 tyska adverb, 7 japanska adverb och 3 franska adverb i de tidigare kapacitetsgrupperna. Nya pronomen-/konjunktionsgrupper är startmaterial, inte hundra kompletta övningar. `check-wordclass-capacity.cjs` kräver fortfarande målet som standard; `--report-only` redovisar faktiska antal och kör övriga kontroller utan att hävda att målet är uppfyllt.

Inga nya spelsätt har införts. Ordsvårighet, ledtrådssvårighet samt ord- och ledtrådsspråk förblir separata val.

## Avgränsning efter användarens förtydligande

Återställt i arbetskopian: extra övningsrubriker, ändrad typografi för ordklassetiketten, generell instruktion i ordklasshjälpen, menyexemplens formatering, generell kategorifiltrering/optimering samt 17 orelaterade ledtrådsöverskrivningar och en kinesisk meningsändring. Tidigare beställd interpunktion och stora begynnelsebokstäver lämnas orörda. GitHub main innehöll ännu inte denna arbetskopias ändringar.

## Fortsatt källkontroll

Tyska ziemlich behåller lexikal adjektivklass även när det används för att gradera ett annat adjektiv; sehr är intensitetspartikel enligt IDS-modellen. Serbiska kontrastövningen har komma före ali. Språkprofilerna är pedagogiska grupper och gör inte räkneord till en identisk huvudordklass i alla grammatiktraditioner.

Källor: https://grammis.ids-mannheim.de/systematische-grammatik/391 ; https://dictionary.cambridge.org/grammar/british-grammar/each ; https://srpskaenciklopedija.rs/books/slovo-v/page/vrste-reci ; https://www.kyozai.jpf.go.jp/kyozai/material/grammar/home/ja/render.do ; https://m.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&pageIndex=1&qna_seq=321598 ; https://descargas.intef.es/recursos_educativos/It_didac/Leng_Pri/5/10/Los_determinantes/los_determinantes_numerales.html ; https://www.edb.gov.hk/tc/curriculum-development/kla/chi-edu/second-lang/l-t.html .
