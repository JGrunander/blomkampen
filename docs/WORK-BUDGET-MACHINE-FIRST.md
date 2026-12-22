# Maskinellt arbete före AI

Målet är att använda Work till utveckling, innehåll och kvalificerad felsökning, inte till upprepad bevakning.

## Status och tester
Machine-only work queue snapshot skapar en JSON-artefakt när de angivna befintliga QA-jobben avslutas. Den kan även köras manuellt. Läs den senaste artefakten, kontrollera att main, PR-head och bas är aktuella. Ignorera statusjobbets egna checks som signal om speländringar. Använd befintliga individuella testresultat för exakt kandidat och bas; jämför med scripts/compare-vitest-reports.cjs när båda kompletta rapporterna finns. Saknad eller inaktuell evidens är inte godkännande. PR-checks kan ligga på en syntetisk merge-commit; när rapporten inte visar dem måste den exakta merge-kandidatens befintliga körning kontrolleras separat. Ingen ny testkörning enbart för att polla status.

## Bilder
Spraklekar image technical audit inventerar befintliga spraklekar-WebP i bildbanken för den utcheckade versionen. Rapporten innehåller fil-ID, SHA-256, format, dimensioner, opacitet och exakt vit ytterkant. Avvikelser listas utan att originalen ändras. Den är inte bevis för rent vit inre bakgrund, korrekt motiv, faktisk inkoppling eller visuell produktionsverifiering. Bearbetning av originalbilder införs separat först när en försiktig metod och visuella prov har verifierats. Kontrollera main och bildgrenarna var för sig; räkna inte samma ID flera gånger.

## Publicering
Ingen ny automatisk merge, inget ändrat grenskydd, inga ändrade obligatoriska checks. Samma befintliga schemaregler och företräde gäller. Kontrollera regression, layout, språk och produktion enligt nuvarande arbetslistor. Cloudflare publicerar efter ordinarie godkänd merge. Båda nya jobben är rådgivande och har endast läsbehörigheter i repot. De ska inte skriva till main. Befintliga innehållsvalideringar, ordsynk och regressionstester återanvänds.

## Införande
Verifiera workflow-syntax och provkörning på exakt kandidat före godkänd publicering. Statusjobbet aktiveras för workflow_run först när workflow-filen finns på default branch. Bildrapporten kan provas i PR. Automationsinstruktionerna ska använda rapporterna först efter att de finns och har verifierats. Detta är ett första infrastrukturellt steg, inte en komplett ersättning av AI-arbetet.
