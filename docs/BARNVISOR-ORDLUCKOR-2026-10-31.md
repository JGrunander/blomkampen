# Barnvisor – ord ur sångtexter i det vanliga spelet

**Gällande användarbeslut 2026-10-31:** De två tidigare Barnvisor-ingångarna ska ersättas med en enda kategori under Musik. Ingen egen sida, modal eller egen spelmotor. **Födelsedagssånger** har fortsatt sin separata, tidigare godkända spellogik.

## Exakt spelupplevelse

- Musik → 🎵 Barnvisor är **en vanlig kategori** i huvudordspelmenyn; den äldre fristående länken har tagits bort. Den gamla `/barnvisor`-adressen leder tillbaka till huvudspelvyn.
- Vid varje ord visas **endast den sångrad där ordet förekommer**, med svarsbokstäverna ersatta av `＿`. Titeln står ovanför som igenkänningsstöd. Om ett svar förekommer flera gånger i samma rad maskeras varje förekomst.
- Ordets vanliga bokstavs-/teckenrutor, blommans felräknare, hjälp med en bokstav, ordsvårighet, tydliga och vaga ledtrådar och "Nytt ord" fungerar precis som i huvudspelvyn. Det används ingen separat sånguppbyggnad och ingen drag-funktion.
- Eleverna kan blanda kategorin med andra vanliga teman. Den egna Barnvisor-kategorin filtrerar **endast** övningar med sångrad: gamla fristående Barnvisor-ord ligger kvar i historisk katalog men visas inte här. Liksom Babblarna/Skolan är Barnvisor ett uttryckligt val och ingår inte i "Alla ord".
- För varje språk finns fyra nya spelord hämtade ur två korta, lokala/egna visor: 36 övningar från 18 sånger på de nio befintliga språken. Varje ord har egen svårighetsgrad, direkt och vag ledtråd på samma språk som visan.
- Det normala separata valet av ledtrådsspråk finns kvar. För dessa lokala visor är **andra språk för ledtrådarna ännu inte separat redaktionellt översatta och intygade**; huvudspelet visar då sitt befintliga besked om saknad översättning. Detta återstår för full parallellitet med globala ord.
- De traditionella/historiska sångvarianterna behöver fortsatt kontroll av exakt text, rättigheter och språk. De åtta ursprungliga nyskrivna övningsvisorna på serbiska, kinesiska, japanska och koreanska är **inte** etablerade lokalvisor och behöver bytas mot lokalt igenkännbara, rättighetsklarerade visor när sådana kontrollerats.

## Teknik

- Sångtexternas bevarade underlag: `src/content/nursery/songs.json`.
- Nya publiceringsmarkerade ordposter, med `exerciseType:'nursery-lyric'`, `lyricPrompt`, `lyricSongTitle`: `content/source/nursery-main-game-2026-10-31.json`, katalogens sista shard, revision 85.
- `WordData` och `publishedWords` vidarebefordrar sångtexten till vanliga `HangmanGame`, där `HintCard` ritar sångraden. Inga andra speltyper ändras.
- `wordSelection.ts` begränsar kategorin till nya sångord. `GameCategorySelector.tsx` visar en enda Barnvisor-kategori. Den fristående sidan och dess hjälpkod har raderats.
- `src/test/nurseryRhymes.test.tsx` innehåller nu normalspelstester; `e2e/nurseryMainGame.spec.ts` testar mobilvy, kategori och gammal länk.
- Inventering efter ändring: **8 371 poster**, **8 048 markerade published** och **323 utkast**. Detta betyder katalogstatus, **inte** att ändringarna finns publicerade i Lovable.
- Källstruktur och nya spelposter är statiskt kontrollerade; full TypeScript-/Vitest-/Playwright-körning, visuell QA, modersmålsgranskning och Lovable-publicering återstår.
