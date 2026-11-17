# Svenska – Sista ljudet, utökat källblock 2026-11-17

Färsk bas: 6a06278759a7d1b310e76472203bb1c0a565456e. **24 befintliga självständiga lyssningsord + 26 nya lyssningsord = 50 grunduppgifter i källbanken**. Befintlig generator lägger till 1 000 kombinationer av distraktorer, vilket är **0 nya grunduppgifter** och inte räknas mot 500-målet. Mål: 50/500 i källbank, **0 av de 26 nya bekräftat produktionsspelbara** tills en säker main-integration och runtime-test skett.

Nya ord varierar slutljud (/l/, /s/, /t/, /k/, /n/, /v/, /a/, /u/, /i/), med särskilda hörord, unika visningsbilder och två kontrasterande felval. Exempel: *bil* → *stol*, inte *hund* eller *mus*; *ost* → *häst*, inte *ko* eller *bil*; *räv* → *löv*, inte *ko* eller *gris*; *bi* → *kiwi*, inte *katt* eller *lamm*. Samtliga 26 nya källrader är kontrollerade mot explicit svensk slutljudsklass, tre existerande distinkta bilder och unik hörd referens. Omkastningar räknas inte som övningar.

Nya unika bilder: **0**, befintliga bildmotiv återanvänds. Nya ljudkällor/-klipp: **0**, orden kräver befintlig svensk TTS. Ingen ny ljudinspelning påstås ha provlyssnats. Den aktiva *knock/dörr* i separat ljudigenkänning är orörd; byte väntar på rättighetsklarerat och faktiskt verifierat ersättningsljud.

Käll-QA är inte Vitest, TSC, Vite, modersmålsbedömning, verklig TTS-avlyssning, mobil/iPad eller Cloudflare-acceptans. De två fokuserade testerna är **skrivna men inte körda i projektmiljön**. PR hålls i draft medan gemensam låsvärd och main-publiceringsskydd saknar verifiering. PR #56 är en separat, ej integrerad svensk 50-etapp för två andra muntliga lägen; dessa uppgifter dubbelräknas inte. Nästa: kör tester och byggkedja på komplett repo, pröva slutljud muntligt, säkra main-integration; därefter nästa tunnare svenska variant.

## Ljudigenkänning: dörrklippet – separat öppet källbeslut

Färsk main `src/content/objectSoundPlay.ts` innehåller `knock` som aktivt svar med 🚪 och svensk etikett `Dörr`; samma ljudidentitet förekommer även som felalternativ vid `piano` och `guitar`. Ett säkert byte måste därför ändra både mål och samtliga referenser samt kontrollera gemensamma språkval.

Ett möjligt **ännu inte provlyssnat** och ej nedladdat ersättningsljud är [`Meow of a pleading cat.oga` (Heismark, 2010)](https://commons.wikimedia.org/wiki/File:Meow_of_a_pleading_cat.oga), som upphovspersonen släppt i public domain. Speltid cirka 12 sekunder. Det är **inte** godkänt som tydligt barnljud, inte bearbetat till lämpligt klipp och inte inkopplat. Kräver kontroll av den faktiska signalen, ljudnivå, en entydig kattbild, lokala benämningar och förväxlingsbara felval. Behåll dörrklippets aktiva kod oförändrad tills hela ersättningen är verifierad; påstå inte att nuvarande dörrklipp är trasigt.
