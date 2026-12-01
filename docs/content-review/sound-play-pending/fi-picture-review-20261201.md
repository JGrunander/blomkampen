# Språklekar :46 – finska bildlekar, 2026-12-01

Modellgranskning av #402/#412:s 75 befintliga finska ID:n (33 avvikande första ljudet, 42 Ta bort en del), inte bankgodkännande. Avgränsade källrättningar i fem befintliga ID; rätt svar och ljudklass kvar. Pending-status kvar för båda bankerna. Båda ytorna använder samma ID, aldrig dubbelräknade.

- fi-odd-onset-draft-20261122-013: takka → talo. Takka (öppen spis) visas som eld, inte en spis. Talo är ett tydligt husmotiv.
- fi-odd-onset-draft-20261122-019: peikko → peruna. Peikko (troll) har en ogre-/maskliknande bild. Peruna har tydlig potatisbild.
- fi-odd-onset-draft-20261122-024: lauta → leipä. Lauta (bräda) visas som vedstockar. Leipä har tydligt brödmotiv.
- fi-odd-onset-draft-20261122-030: valo → viulu. Valo (ljus) visas som glödlampa, som ofta kallas lamppu med annat första ljud. Viulu har fiolmotiv.
- fi-odd-onset-draft-20261122-031: veturi → vasara. Veturi (lokomotiv) kan benämnas juna av barn. Vasara är ett tydligt hammarmotiv.

Båda ursprungliga källblobbar 5aa2db564f24c37d69ac3f210f96e7a2a8c49887, 6d784d5e0c0bdc4a8b88c7dca6d17b0a9de2002a. Ny oddOnset-blob fb627e3d77445d79b792886b8873c396f3c068c5, removePart oförändrad. Källkontroll mot d78a45435c4bca3fc4c24d1349ba099d21f41a3d, de50b11043115f7d19a807928024fcb7a6499dad, d562e07aadb6042d3248166375d3e72dc747218a: {"odd":33,"removePart":42,"uniqueIds":75,"pictureWords":94,"baseOdd":16,"baseRemove":14,"overlap":0,"approval":false}. Samma auditfunktion körd på hämtade faktiska källor före sparning. Samtliga 42 sammansättningar har naturlig explicit borttagning vid ordgräns och korrekt kvarvarande ord; förklaringarna stämmer med facit. Inga nya innehålls-ID. Alla 33 första ljuden granskade för dessa enkla finska initiala konsonant-/vokalljud (inte generell stavningsregel). 

Fortsatt faktisk bild-/röstacceptans öppen: kello (klocka/armbandsur), rengas (däck/ring), rapu (kräftdjur/krabba), hanhi, hirvi och huilu (nyare emoji, enhetsstöd), suihku (dusch), laiva (fartyg/båt), taulu (tavla), och motsvarande lokala benämningar. Ingen faktisk TTS, enhets- eller webbläsarkontroll av den nya versionen. Ingen aktivering. Kör `node scripts/check-fi-picture-review-20261201.cjs` på kandidat, ersätt gamla oddOnset-pinnen i clean-probe med nya blobben först efter selektiv integration på färsk main. Samtesta med #391/#412:s faktiska registry, förklara rätt/fel och Nästa på / och /dela, full obligatorisk QA. 
