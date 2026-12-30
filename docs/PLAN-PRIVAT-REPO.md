# Plan: repot blir privat i mitten av januari 2027

Joakims beställning 30 december 2026: källkoden ska inte vara offentlig när länken till spelet släpps, och utbyggnaden ska fortsätta. **Förslag, väntar på hans ja.**

## Fakta (30 december)

- Testerna är gratis i ett offentligt repo. I ett privat ingår 12 dollar i månaden (cirka 2 000 minuter) med GitHub Free och 18 dollar (cirka 3 000 minuter) med GitHub Pro. Därefter 0,006 dollar per minut. Utan betalkort stannar testerna när det är slut.
- 29 december: cirka 20 000 minuter, alltså ungefär 120 dollar på en dag (uppskattat ur ett urval av körningar). Blomkampen QA var 134 körningar på cirka 131 minuter. Klockan och ledtrådsmottagaren tog cirka 1 150 minuter per dag även utan ändringar.
- Repot har inga kopior (forks). Skyddet av main är en regel ("Skydda main") som kan kräva GitHub Pro i ett privat repo.

## Steg

- [ ] **1. Till 5 januari, halvera testtiden:** rätta e2e/french.spec.ts. Flödet kör alla webbläsartester en gång till på main så fort ett enda test faller, och de här faller varje gång.
- [ ] **2. Till 8 januari, kör bara det som behövs:** ändrat innehåll ger korta tester, kod ger hela provet, och hela provet körs en gång per natt. Inget test tas bort.
- [ ] **3. Till 8 januari, klockan:** kör när något händer i stället för var 15:e minut dygnet runt.
- [ ] **4. Mål:** högst 100 minuter per dag en vanlig dag. Mät i tre dagar. Nås det inte: egen dator som testmaskin, eller en budget som Joakim bestämmer.
- [ ] **5. Till 10 januari:** sök igenom hela historiken efter nycklar och privata uppgifter. Hittas en nyckel byts den, det räcker inte att dölja den.
- [ ] **6. 11 januari, Joakim:** GitHub Pro, budget med stopp, och kontroll att ChatGPT och Claude har tillgång till repot.
- [ ] **7. 12 januari, Joakim:** gör repot privat. Claude provar samma dag: bygget i Cloudflare, ett litet innehållspaket hela vägen, main-skyddet, rösterna och de schemalagda körningarna.
- [ ] **8. 13–14 januari:** marginal för fel.
- [ ] **9. 15 januari:** länken släpps, om spelets kontroller är gröna.
- [ ] **10. Efter släppet:** utbyggnad som förut, i små paket. Nytt samlas och går in högst ett par gånger per dag, så att testerna räcker.

**Backa:** fungerar något inte den 12 januari kan repot göras offentligt igen samma dag.
