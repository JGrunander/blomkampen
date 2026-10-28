# Första genomgången avslutad – 28 oktober 2026

Alla 6 446 publicerade poster har nu genomgått första redaktionella granskningen. De 323 opublicerade utkasten ingår inte. PR #46 omfattar totalt 1 066 ytterligare första granskningar utöver de 5 380 som fanns på main.

Sista omgången omfattar 629 poster:

| Del | Poster | Kontroll |
|---|---:|---|
| Stöduttryck och franska varianter | 167 | Ord/betydelse, lokal nivå, direkta och inferentiella ledtrådar |
| Tempusformer | 60 | Rätt språk/form, lokal nivå och handlingsspecifika ledtrådar på nio ledtrådsspråk |
| Grammatikluckor | 87 | Rätt svar, kongruens, kasus, tempus, uppgiftsnivå och åtta översatta instruktioner |
| Svenska ordtecken | 54 | Sex ord/bildkopplingar på nio ledtrådsspråk; svenskt svar kvarstår |
| Svenska handalfabetet | 261 | 29 bokstäver på nio ledtrådsspråk; bild, medie-ID och inmatning överensstämmer |

## Viktiga rättelser

Serbiskans klättrar anges som ПЕЊЕ СЕ, med den reflexiva partikeln. Franska headquarters anges som siège: siège social betyder mer specifikt företagets registrerade hemvist. Skolbegrepp beskrivs som lokala motsvarigheter med skilda åldersgränser, inte som exakt identiska utbildningsstadier.

Tempusformerna har bedömts separat på svenska, engelska och serbiska. Vaga ledtrådar som bara uppmanade spelaren att tänka på böjningen har ersatts med handlingsspecifika associationer. Språk och efterfrågad form finns kvar i båda ledtrådarna. Även de åtta översatta stödledtrådarna rättas genom en validerad, atomisk korrigeringsväg som bevarar övriga språk.

Grammatikluckorna behåller sina uttryckliga uppgifter. De är inte vanliga ordgåtor, och har därför inte gjorts om till fria associationer. Franska färgkongruenser har kontrollerats, inklusive roses, orange och bleu clair. Handalfabetets text hjälper spelaren att läsa bilden; den avslöjar inte svaret genom bokstavens alfabetiska plats.

De sex befintliga ordillustrationerna, hela referensbilden och 29 separata alfabetbilder matchar branchens Git-blobbar. Mediekopplingar, svenska svar, rörelsemarkeringar och bildfiler har inte ändrats. Det är en kontroll mot användarens befintliga material, inte en oberoende certifiering av teckenspråksbildernas alla handformer och rörelser.

## Slutkontroller

- Innehållsbygget passerar: 6 446 publicerade poster, 323 utkast.
- Redaktionella regressioner passerar: identitet, idempotens, språk-/översättningskopplingar, inmatning, genus och ledtrådsåtkomst.
- Nya tester för explicita ledtrådsöversättningar kontrollerar giltiga språk, obligatoriskt innehåll, bevarande av andra språk och att ogiltiga ändringar avvisas före mutation.
- Återbygge från exakt upstream-råkatalog (blob 9a9aaff032de563b58f12a6182243687413873a1) ger byte-identiskt publicerat innehåll.
- Alla 5 817 signaturer från före sista omgången och deras postinnehåll är bevarade.
- 54 387 vokabulär-/ledtrådsspråksuppslag fungerar. Inga saknade ledtrådar, upptäckta svarsläckor, identiska ledtrådspar eller olösta nivåkonflikter.
- Inga återstående generiska betydelse-/tempusplatshållare i egna eller explicita översatta ledtrådar.
- Fem aktiva nivåskillnader har dokumenterad betydelse-/övningsmotivering. Swimming behandlas som ing-böjningsövning respektive sport, på samma sätt som running.

Ingen full appbyggnad eller webbläsarbaserad visuell QA ingår i denna omgång. Tekniskt godkända kontroller ersätter inte den andra redaktionella kalibreringen.

## Nästa kontroll – innan nya kategorier

Andra genomgången är förberedd men ännu inte utförd. Varje ord ska på nytt kontrolleras i ordningen korrekt ord → språkets svårighetsnivå → enkel direkt ledtråd → vag men lösbar ledtråd. Gör även provlösning med ett fåtal bokstäver och kontroll av alternativa rimliga svar.

39 befintliga poster prioriteras för spelbarhet: 26 flaggas för svar som innehåller alternativa ord, 16 för längd över gränsen; tre har båda flaggorna. De är inte dolda eller automatiskt godkända av slutkontrollen. De kräver särskild bedömning av om en hel fras är rimlig att gissa, om alternativen ska accepteras var för sig och hur betydelsen bibehålls mellan språk. Detta är kvarstående arbete i nästa kontroll, inte 39 nya ogranskade poster. Samtliga finns i `ANDRA-GENOMGANG-PRIORITERING.json`.

Låt därefter hela katalogen genomgå ledtrådskalibreringen. Nya kategorier ska vänta tills detta är klart.

## Källor för särskilda språkfrågor

- https://www.larousse.fr/dictionnaires/francais/si%C3%A8ge/72647
- https://nos-langues.canada.ca/fr/cles-de-la-redaction/adjectifs-de-couleur
- https://dictionary.cambridge.org/dictionary/english-korean/throughout
- https://utbildningsguiden.skolverket.se/gymnasieskolan/om-gymnasieskolan
- https://teckensprakslexikon.su.se/ord/15805 (referens för rörelsebeskrivning; befintliga bilder är bevarade)
