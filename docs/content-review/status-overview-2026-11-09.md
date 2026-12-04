# Statusöversikt, 9 november 2026

Huvudtabellen använder nu den byggda spelbankens språkregister och poster, inte redigerarens äldre grundkatalog eller enhetens lokala utkast. Därmed visas även norska och danska. Lokalt redigeringsutkast är separat och bevaras.

`scripts/build-progress.cjs` projicerar `current-workstream.json` vid varje innehållsbygge. Översikten skiljer finsk färdigmarkering för överenskommen omfattning från norsk implementation med öppna slutkontroller, pågående danska, planerade språk/engelska varianter och efterföljande Babblarna-, knapp- och slutöversynsarbete. Antal ord/kategorier används aldrig som bevis för att ett språk är klart. Danska granskningsräknare hämtas från senaste registrerade körning och förklaras som avgränsat urval.

Byggdatum, arbetskontrollens datum, innehålls-/statusfingeravtryck och GitHub-SHA när byggmiljön anger den visas. En nätverkskontroll mot `/build-info.json` med `cache:no-store` upptäcker annan serverversion. Den bevisar inte att servern motsvarar senaste GitHub. Ingen automatisk omladdning eller radering av lokala utkast sker. Knappar erbjuder ny kontroll och manuell omladdning efter att eventuella ändringar sparats.

Nya planerade språk läses från arbetslistans ordning. Framtida färdigmarkeringar måste fortsatt vara uttryckliga och källbelagda i arbetslistan; om ett tidigare språk saknar slutmarkering visas att status behöver bekräftas. En ny språkacceptansstruktur bör kopplas till projektionen när den införs. Byggfilerna är genererade och ska inte handredigeras.

Befintlig språkordning och timuppgift ändras inte. Inga ord, nivåer, ledtrådar, lokala arbetskopior eller Cloudflare-konfigurationer ändras. GitHub-sparning är inte bevis på Cloudflare-publicering; faktisk produktionsversion behöver jämföras separat.


## Körningshistorik och rapporteringskontroll

Varje ordkörning redovisas i overview-runs.json med datum, språk, faktiskt nya publicerade poster, granskade par, språkets byggda total, resultat och nästa steg. Historiken börjar med verifierade danish75 (0 nya poster, 160 granskade par, 1170 danska poster); äldre historik är uttryckligen ofullständig. Inga osparade utkast räknas som införda. content:build stoppar när senaste current-workstream-kontrollpunkt saknar historikrad eller språkets faktiska publicerade total avviker. Hela historiken bevaras; 20 senaste rader visas. Versionskontrollen kontrollerar serverversion varje minut men laddar aldrig om automatiskt.

Timuppgiftens befintliga instruktioner har utökats med samma rapporteringskrav utan schema- eller omfattningsändring. 8 riktade tester och produktionsbygget passerar. Den tidigare fulla typkontrollen avslutades inte; den körningen avbröts efter resursproblem. Ingen webbläsar-/enhetsacceptans påstås.

Aktuell användarbild visar fortfarande gamla panelen. Separat publik webbläsarkontroll av https://blomkampen.joakimgrunander.workers.dev/oversikt visar 404. Cloudflare-dashboardåtkomst nekades av automatisk säkerhetsgranskning eftersom privat kontotillgång inte godkändes i den åtgärden. Ingen publicering eller fungerande produktionsversion påstås.
