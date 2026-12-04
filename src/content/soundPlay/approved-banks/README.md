# Godkända Språkleksbanker – första adapteretapp (#375/#391)

Endast sv/fi och sentence/syllables stöds i denna avgränsade etapp. Befintliga explicita banker och spelvägar bevaras; inga nya uppgifter aktiveras av själva adapterändringen. Övriga mekaniker ligger kvar i #118/#391.

Återanvänder #391:s schemaVersion 1, status approved, bank-ID, language, mode, tasks (id, spokenPrompt, numeriskt answer, individuellt språkgranskade answerUnits). Valfri category har id och lokal label; utelämna category för material som bara fyller ett befintligt spelläge. Samma kategori-ID kan delas av flera banker i samma språk/läge med identisk etikett. Separata språk har egna etiketter.

answerUnits måste återge den faktiska frasen/ordet, inte gissas från stavning. De översätts till befintliga spokenSegments som facit; frågan läses naturligt i sin helhet. Dubbletter mot andra godkända banker och aktiv kö avvisas. Migrera inte redan aktiva ID en andra gång.

Lägg bara till faktiskt språkgranskade banker. Testbanker ligger endast i testets minne, aldrig i denna katalog. Kör approvedSoundPlayBanks.test.tsx och befintlig QA. En framtida verklig innehållsleverans behöver dessutom SHA-bundet produktionsprov av faktiska nya ID.
