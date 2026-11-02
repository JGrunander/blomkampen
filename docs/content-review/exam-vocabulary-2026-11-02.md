# Landsspecifik provordsträning – första spelbara versionen

## Omfattning

160 nya, självständigt valda ord/begrepp på åtta språk, 20 per språk, med 320 nyskrivna direkta/indirekta ledtrådar på ordets eget språk. De befintliga 299 svenska högskoleprovsorden bevaras. Totalt är 459 ord tillgängliga genom nio landsspecifika provval under Gymnasiet eller dess lokala motsvarighet.

Detta är ett avgränsat första innehållsurval, inte en uttömmande samling av alla historiska provord. Ledtrådarna är AI-redaktionellt granskade, inte externt modersmålsgranskade. Inga svenska provord har översatts för att fylla andra länders kategorier. Andra ledtrådsspråk erbjuds inte som påhittade motsvarigheter; befintlig information om saknad översättning gäller.

| Språk | Menynamn | Ord i versionen | Källtyp |
|---|---|---:|---|
| Svenska | Högskoleprovet (Sverige) | 299 befintliga | Tidigare svenska prov |
| Engelska | SAT (United States) | 20 nya | Officiella övningsprov 4 och 5, inklusive svarsalternativ |
| Spanska | PAU (España) | 20 nya | Kataloniens prov i Lengua Castellana y Literatura 2024/2025 |
| Franska | Bac de français (France) | 20 nya | Provtexter och litterära begrepp, Métropole 2024/2025 |
| Tyska | Abitur (Deutschland) | 20 nya | Officiella uppgiftspoolen 2024, två olika uppgifter |
| Serbiska | Пријемни испит (Србија) | 20 nya | Filologiska fakulteten i Belgrad, 2017/2018 |
| Kinesiska | 高考（中国） | 20 nya | 18 ur officiellt anpassnings-/övningsprov 2024, 2 idiom belagda i examinatorns beskrivning av 2023/2025 års prov |
| Japanska | 大学入学共通テスト（日本） | 20 nya | Kokugo 2025/2026; spelaren skriver svaren med hiragana |
| Koreanska | 수능 (대한민국) | 20 nya | Koreanskdelens prov för läsåret 2025, genomfört 2024-11-14 |

Ett ord i en provtext, en term i en uppgift eller ett distraktoralternativ är inte automatiskt det efterfrågade rätta svaret. Källposterna skiljer därför mellan vocabulary-target, answer-option, exam-text, exam-terminology och word-example. Kataloniens PAU-material representerar en regional variant inom Spanien. Belgrads prov är fakultetsspecifika och beskrivs inte som ett enda nationellt serbiskt högskoleprov. Frankrikes och Tysklands ordträning är byggd kring deras egna provtexter, utan påstående om en separat svensktypisk orddel.

## Återkomster som faktiskt belagts

11 av de nya orden/begreppen finns i minst två olika genomförda provår i detta kontrollerade urval:

| Prov | År | Ord/begrepp |
|---|---|---|
| Bac de français | 2024, 2025 | récit, critique, œuvre |
| Belgrads inträdesprov | 2017, 2018 | синонимија, метафора, метонимија, синегдоха |
| Japans gemensamma prov | 2025, 2026 | 把握, 痕跡, 変容, 暗黙 |

Detta är återkomster i materialet, inte elva återkommande svenska ORD-frågor. De franska/serbiska exemplen omfattar även litterära och språkliga begrepp; de japanska exemplen är ord belagda i text eller uppgifter. Övningsprov, facit och lärarbedömningar räknas inte som fler genomförda provår. Tyska uppgiftspooler markeras separat eftersom de inte visar exakt vilka uppgifter varje delstat använde. Inga procentsatser eller förutsägelser om framtida prov skapas av detta lilla urval.

## Spel och avgränsning

- Befintligt ordspel, tangentbord och blommans felräknare används.
- Ordets lätt/svårt-nivå är separat från direkt/indirekt ledtråd.
- Varje prov visas bara under sitt registrerade ordspråk och med landet i namnet.
- Alla ord och breda ordklass-/multifilter utesluter proven.
- Delningslänkar använder stabilt kategori-ID; ett prov från fel språk avvisas.
- Kinesisk pinyinregistrering har utökats för de nya skrivtecknen.
- Redigeringskatalogen laddar nu både den tidigare saknade svenska provsharden och den nya internationella sharden.
- Svensk provdata, befintliga 12 450 publicerade ordposter och 323 utkast bevaras.

## Källspårning och reproducerbarhet

`content/source/exam-vocabulary-2026-11-02.json` innehåller alla nya ord, egna ledtrådar och en post per ord med lemma, belagd tryckt form, providentitet, år, URL, PDF-sida eller exakt avsnitt och källtyp. Original-PDF:ernas hashvärden är sparade där det finns en nedladdad PDF. För den skannade serbiska samlingen och det kinesiska bildprovet har orden kontrollerats visuellt i originalet; OCR var bara ett sökhjälpmedel. Inga hela provtexter, facit eller provbilder har kopierats till spelet.

`scripts/import-exam-vocabulary.cjs` importerar källpaketet idempotent utan att flytta äldre ord mellan katalogsharderna. `scripts/check-exam-vocabulary.mjs` kontrollerar källgränser, schema, språk, tangentbord, verklig runtime, verklig meny, urval och delning.

## Verifiering

- Innehållsbygget passerar: 12 610 publicerade poster, 323 bevarade utkast.
- 160 nya poster, 320 olika direkt/indirekt-ledtrådar och 160 källposter kontrollerade.
- 81 kombinationer av prov och språk verifierade, även delning till fel språk.
- Befintliga 12 450 publicerade poster är exakt oförändrade; tidigare granskningssignaturer matchar.
- Full innehållsaudit: noll saknade obligatoriska ledtrådsöversättningar, noll olösta nivåkonflikter och noll svarsläckageflaggor. De 13 tidigare långa svaren kvarstår.
- 25 riktade Vitest-tester passerar: kategorimeny, provspråk, delning och gemensam spel-/tangentbordslogik.
- Högskoleprovs-, ordklasskapacitets-, grammatikurvals- och fransk språkkontroll passerar.
- Äldre kontrollantaganden har rättats: franska originalövningar räknas separat från senare grammatiktillägg; kompakta CJK-ledtrådar mäts inte med ett latinskt längdkrav; befintliga språkegna barnvisor kräver sina egna ledtrådar.
- Full produktionsbyggnad och visuell mobil/iPad/dator-QA är inte verifierade lokalt. Ingen publicering i Lovable har utförts.

