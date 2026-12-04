# Handlingar och Känslor: andra granskningen klar

Den här sammanhängande omgången omfattar 432 tidigare återstående poster: alla 225 i Handlingar (25 begrepp på nio språk) och alla 207 i Känslor (23 begrepp på nio språk). Samtliga ord, lokala nivåer och ledtrådspar har bedömts. Korrekt innehåll behålls; granskat är inte samma sak som omskrivet.

28 direkta ledtrådar och 154 vaga ledtrådar förbättras. 21 ordnivåer ändras. Totalt finns nu 3 197 aktuella andra-granskningar av 6 043 vanliga ordpar; 2 846 återstår. Djur, Färger, Kläder, Kroppen, Natur, Mat, Skola, Handlingar och Känslor har nu full andra-granskning.

## Redaktionella ändringar

16 handlingsbegrepp får nya situationsbaserade vaga ledtrådar på alla nio språk: springa, sova, rita, sjunga, dansa, hoppa, simma, läsa, baka, laga mat, tänka, städa, gräva, flyga, vissla och måla. Exempel är bussen som snart går, födelsedagstårtan som får flera röster att följa samma melodi, pölen som passeras med torra skor, skylten på den stängda butiken, bullarnas doft och färg samt spelpjäsen som väntar medan man överväger nästa drag.

Ledtrådarna för äta, leka, skriva, skratta, dricka, klättra, bygga, drömma och kasta behålls efter bedömning. De har användbara föremål, sammanhang eller följder som skiljer dem från den tydliga förklaringen. Vaga ledtrådar får vara möjliga att tolka på mer än ett sätt innan bokstäver visas.

Klättra-ledtrådarna på fem språk omfattar nu träd, klippor och liknande underlag. Fransk läsa-definition omfattar även punktskrift. Lokalt överlappande ord för rita/måla och japanska とぶ för hoppa/flyga bevaras; det avsedda sammanhanget kommer från respektive begrepp och ledtråd.

De flesta känsloledtrådar behålls eftersom de redan ger användbara, försiktigt formulerade exempel. Definitioner för glad och ledsen blir tydligare på fem språk; ledsen likställs inte med att vilja gråta. Nervös och förvånad beskrivs med rätt grammatisk funktion där de tidigare definierades som substantivet känsla. Nervositet begränsas inte till prov. Tyska och spanska tacksam omfattar också uppskattning av annat gott än direkt hjälp. Självkänsla får ett konkret exempel om att ett dåligt matchresultat inte avgör ens värde. Den franska vaga arg-ledtråden använder samma bildliga tankeväg som flera andra språk i stället för att upprepa ilska.

Lokala betydelseskillnader bevaras, bland annat avund/beundran, nedstämdhet/irritation och förlorad kärlek/kärlekssorg. Kroppsliga reaktioner framställs fortsatt som möjliga exempel, inte som säkra känslodiagnoser.

## Ordens nivåer

Bedömningen gäller det egna språkets bekantskap, stavning och faktiska inmatning. DRÖMMA, СЛИКАТИ, САЊАТИ, ПЕЊАТИ СЕ, soñar, lanzar och grimper bedöms som lätta. Flera korta vardagsuttryck på japanska och koreanska blir också lätta. Tyska zeichnen och schreiben samt franska heureux och effrayé blir svåra på grund av stavningsmönstren. Franska avoir soif blir lätt, liksom den jämförbara befintliga vardagsfrasen avoir faim; mellanrummet är synligt och avgör inte ensamt ordnivån.

Det befintliga testet feelingCoreReview.test.ts behåller alla grammatik- och innehållskrav; endast förväntad nivå för avoir soif uppdateras till den nya bedömningen. Inga tester tas bort eller hoppas över.

## Verifiering

- Produktionsbygget passerar. Alla 213 tester i 39 testfiler passerar på slutversionen.
- 432 egna språkpar och 3 888 verkliga uppslag vid val av eget eller annat ledtrådsspråk kontrolleras av scripts/check-actions-feelings-second-review.cjs.
- Alla 6 446 första-signaturer, 3 197 andra-signaturer och 3 552 tidigare uttryckliga stödledtrådssignaturer är aktuella. Alla tidigare Skola-par kontrolleras också.
- Inga olösta nivåkonflikter eller nya svarsläckor enligt innehållskontrollerna.
- Rättningarna kan appliceras på föregående GitHub-bas och återskapa alla katalogposter exakt. Upprepad applicering ändrar ingenting.
- Svar, begrepp, ordklasser, kategorier, accepterade former, läsningar och inmatningsenheter bevaras. Nya kategorier är fortsatt uppskjutna.

Detta är redaktionell AI-granskning, inte oberoende modersmålsintyg. Vidare stödledtrådsgranskning utanför kontrollerad omfattning, kulturkontexten för ДЕДА МРАЗ och visuell spelbarhet för 13 långa svar kvarstår.

## Leveransläge

Den kumulativa patchen innehåller både den tidigare färdiga Skola-omgången och denna fortsättning, mot GitHub-bas 6d39ce2cbe7fbe69e625e85f0334d05e7dca8f15. Den tidigare automatiska blockeringen av delning till JGrunander/blomkampen kvarstår; ingen ny GitHub-uppladdning har försökts i den här omgången. Ingen ny commit eller publicering i Lovable påstås.
