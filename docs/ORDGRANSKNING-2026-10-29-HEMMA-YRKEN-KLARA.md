# Hemma och Yrken: andra granskningen klar

Den här omgången omfattar alla 261 poster i Hemma (29 begrepp på nio språk) och alla 234 i Yrken (26 begrepp på nio språk). 493 granskningar är nya; två Hemma-poster hade redan en andra granskning och har ombedömts tillsammans med sina språkpar. Totalt är 3 690 av 6 043 vanliga ordpar andragranskade, med 2 353 kvar.

15 direkta och 183 vaga ledtrådar förbättras, och 26 ordnivåer ändras. De tidigare färdiga kategorierna och deras granskningar bevaras. Hemma och Yrken ansluter till Djur, Färger, Kläder, Kroppen, Natur, Mat, Skola, Handlingar och Känslor som fullständigt andragranskade kategorier.

## Innehåll

I Hemma ersätts definitionsliknande vaga ledtrådar för 15 begrepp på alla nio språk med situationer eller följder. Exempel: hissen som inte fungerar, regn som kan läcka in på vinden, samtalet efter middagen, gamla lådor under ett snedtak, klädkorgen som bärs till maskinen och ogräs mellan uteplatsens stenplattor.

Träaltan, stenlagd uteplats, gård, balkong och veranda förblir separata begrepp. Lokala betydelser och befintliga inmatningsformer bevaras. Vardagsrum förutsätter inte en viss familjesituation. De äldre svenska, engelska och serbiska definitionerna av fönster, tak och balkong förtydligas. Serbiska hänvisningar för fönster, skorsten och garageport rättas till rätt genus eller plural. Övriga användbara ledtrådar behålls efter granskning.

I Yrken fungerar de flesta konkreta verktygen och arbetsuppgifterna redan som användbara vaga ledtrådar. Fem begrepp får nya situationer på alla nio språk: busschaufför, brevbärare, bonde, journalist och programmerare. Det gäller bland annat vittnen med motstridiga uppgifter före en nyhetssändning, väderprognosen inför sådd och en appknapp som gör fel sak. De svenska, engelska och serbiska ledtrådarna för apotekare förtydligas. Bondens befintliga grödodlingsbetydelse och skillnaden mellan byggnadsmålare och konstnär behålls.

## Nivåer

Nivån bestäms per språk utifrån bekantskap, stavning och faktiskt accepterad inmatning. KÄLLARE, VIND i betydelsen utrymme under taket, ALTAN och FOTOGRAF blir lätta, liksom flera korta vanliga hushållsord på japanska, kinesiska och koreanska. Det gäller exempelvis コンロ, ちかしつ, 车库 och 차고. Serbiska НОВИНАР och БАШТОВАН samt spanska jardinero och koreanska 약사 blir också lätta.

Tyska Friseur och franska médecin och infirmier blir svåra med hänsyn till stavningsmönstren. Ingen generell regel tvingar samma begrepp till samma svårighetsnivå på alla språk. Övriga nivåer behålls efter bedömning.

## Verifiering

- Produktionsbygget och samtliga 213 tester i 39 testfiler passerar på slutversionen.
- scripts/check-home-jobs-second-review.cjs kontrollerar 495 egna språkpar och 4 455 faktiska uppslag med eget eller annat ledtrådsspråk.
- Skola, Handlingar och Känslor kontrolleras också i den samlade versionen, med alla tidigare andra-signaturer aktuella.
- Alla 6 446 första-signaturer, 3 690 andra-signaturer och 3 552 uttryckliga stödledtrådssignaturer är aktuella. Inga olösta nivåkonflikter eller nya svarsläckor enligt innehållskontrollerna.
- Redaktionsrättningarna återskapar katalogposterna exakt från GitHub-bas 6d39ce2cbe7fbe69e625e85f0334d05e7dca8f15. Upprepad applicering ändrar ingenting.
- Svar, accepterade former, kategorier, begrepp, ordklasser, läsningar och inmatningsenheter bevaras.

Detta är redaktionell AI-granskning, inte oberoende modersmålsintyg. Nya kategorier är fortsatt uppskjutna. Återstående ordpar, vidare stödledtrådsgranskning utanför kontrollerad omfattning, kulturkontexten för ДЕДА МРАЗ och visuell spelbarhet för 13 långa svar kvarstår.

## Samlad leverans

Blomkampen_Samlad_ordgranskning.patch inkluderar Skola, Handlingar, Känslor, Hemma och Yrken samt tillhörande kontroller, rapporter och det tidigare uppdaterade nivåtestet. Basen är samma Mat-commit som ovan. Patchen ersätter behovet av att applicera de tidigare separata patcharna; den ska appliceras en gång på rätt bas eller sammanföras med senare ändringar.

Ingen ny GitHub-uppladdning har försökts i denna omgång. Den tidigare automatiska blockeringen kräver uttryckligt godkännande för delning av granskningsfilerna till JGrunander/blomkampen. Ingen ny commit eller publicering i Lovable påstås.
