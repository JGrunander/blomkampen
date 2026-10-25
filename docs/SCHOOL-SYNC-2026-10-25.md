# Skolord – slutförd betydelsesynkning

Skolkategorins befintliga betydelser har nu 40 begrepp med exakt en publicerad
post på vart och ett av de nio språken. Totalt ökar täckningen från 298 till
313 gemensamma begrepp och från 4258 till 4348 publicerade poster.

15 begrepp färdigställda, 92 nya språkposter och två äldre dubblettposter
flyttade till granskad historik. Inga post-ID:n eller äldre rader har raderats.

- Passare ritar cirklar; gradskiva mäter vinklar. Engelska PROTRACTOR har fått
  rätt ledtråd och koppling till GRADSKIVA. DRAWING COMPASS har egen post.
- ANGLERULER och den extra franska rapporteur-posten är dubbletter. Deras ID:n
  finns kvar men de används inte i spelet; länkar pekar till den aktiva posten.
- Glosor, kortprov och skriftligt prov är tre skilda begrepp.
- Färgpennor och vaxkritor är skilda begrepp. Den otydliga svenska skolposten
  FÄRGER har preciserats till FÄRGPENNOR; färgkategorin påverkas inte.
- Räkneuppgift och matematik är skilda begrepp. Svenska skolposten TAL med
  uppgiftsledtråd är nu RÄKNEUPPGIFT; engelska MATH har kvar egen betydelse.
- Siffra och antal hålls isär. NUMBER/БРОЈ med mängdbetydelse kopplas till
  ANTAL, medan DIGIT/ЦИФРА kopplas till SIFFRA.
- Lektionens ledtrådar anger inte en universell längd på 45 minuter.

Alla nya poster har egna direkta ledtrådar, indirekta ledtrådar, ordklass
och kopplingar till de andra språkens ledtrådar. Kana, hanzi och hangul har
uttalsmetadata och inmatningsenheter. Granskningen är gjord av AI, inte en
extern modersmålscertifiering.

Betydelsekontroll för de engelska redskapen och ritmaterialen:
- https://dictionary.cambridge.org/dictionary/english/protractor
- https://dictionary.cambridge.org/dictionary/english/crayon

Återskapa: kör scripts/sync-school.py och scripts/complete-school-sync.py,
innehållsbygget, scripts/check-school-sync.cjs och vocabulary-coverage.py.
Kompletteringsskriptet är idempotent.

Kontroller: full katalogvalidering och publiceringsvalidering, 40 × 9
skolposter, språkvis unika begrepp, åtta matchande ledtrådsöversättningar per
post, översättningslänkar, separata betydelser samt oförändrade poster utanför
skolkategorin. Återstående ämneskategorier är fortfarande inte färdigsynkade.

## Sammanfogning med senare huvudversion

Fyra skolbegrepp hade redan synkats i main under granskningen. Deras nya ord,
ledtrådar och kanoniska ID:n bevaras. Kompletteringen tillför därför 72 poster
utöver denna huvudversion och tar bort två dubbletter från spelet. Slutresultatet
är fortfarande 40 gemensamma skolbegrepp och 313 totalt.
