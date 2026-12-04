# Familj och Natur: två fullständiga redaktionella omgångar

Fortsättning på PR #37, bascommit `1440d38dadf0f470fb67ce2d44ab61e182ef0ec2`. Matgranskningen bevaras. Denna omgång omfattar ytterligare **662 publicerade poster**: Familj 252 (28 begrepp × nio språk) och Natur 410 (45 begrepp × nio språk samt fem äldre varianter). Alla poster i de två kategorierna är genomgångna avseende betydelse, kategori, substantivform, stavning/läsning/inmatning, språkets egen ordsvårighet och båda ledtrådarna. Bra befintliga ledtrådar behålls. Granskningen är redaktionell AI-granskning, inte oberoende modersmålsgranskning.

## Rättningar

Familj: generella instruktioner ersätts med konkreta släktrelationer. Påståenden om att föräldrar alltid är trygga, morföräldrar bakar, syskon delar rum eller tvillingar ser likadana ut tas bort. Syskonledtrådar tillåter en gemensam förälder och vuxna syskon. Maternal-specifika relationer skiljs från allmänna släktskapsord. Långa beskrivande uttryck klassas som svåra där det behövs.

Sju svar preciseras: engelska GREATGRANDMA/GREATGRANDPA blir GREAT-GRANDMOTHER/GREAT-GRANDFATHER; franska cousin blir cousin ou cousine för det könsövergripande begreppet. Koreanska 조카아들 blir 남자 조카, kollektivformen 부모 blir 아버지 또는 어머니 för en enskild förälder, och de två allmänna great-grandparent-begreppen får beskrivande uttryck som omfattar båda familjesidorna. Ordbokens 증조할머니 är snävare än det gemensamma begreppet. Koreanska läsningar och inmatningsenheter uppdateras tillsammans med svaren.

Natur: allmänna ledtrådar som ”tänk på naturen” ersätts med kännetecken. Glaciärer beskrivs som långsamt rörliga ismassor på land. Öknar definieras genom liten nederbörd, utan att alla måste vara varma, sandiga eller tomma på liv. Stenar behöver inte vara runda, moln inte vita, öar inte ligga ensamma i havet och källvatten beskrivs inte som garanterat rent. Serbisk vulkanledtråd korrigeras. Äldre STREAM/ПОТОК-varianter får småvattendragsledtrådar och bevarade stödrelationer. WATERFALL/ВОДОПАД-varianter behålls och får samma ordnivå som sina motsvarigheter.

## Teknisk kontroll

- De nio språkfilerna, granskningsbesluten och korrigeringsverktygen i utgångsläget matchar GitHub-utkastets blobbar.
- Innehållsbygget körs också från den exakta råkatalogen på GitHub (blob `9a9aaff032de563b58f12a6182243687413873a1`). Resultatet är byte-för-byte identiskt med den först testade publiceringsfilen.
- `node scripts/build-content.cjs` och `node scripts/check-editorial-review.cjs` passerar för 6 446 publicerade poster och 323 utkast/granskningsposter.
- Korrigeringsverktyget tillåter nu granskade koreanska fraser med enstaka mellanrum. Regressionstest täcker fullständiga Hangul-enheter, idempotens samt avvisning av inledande/avslutande/dubbla blanksteg och latinska tecken.
- Samtliga 3 261 tidigare granskningssignaturer är oförändrade. Alla 662 nya matchar sitt aktuella innehåll.
- Inga saknade ledtrådsuppslag, identiska lätta/svåra ledtrådspar eller hela svar avslöjade i ledtrådarna enligt inventeringen.
- Inga olösta ordnivåkonflikter. De fem tidigare dokumenterade betydelse-/övningsundantagen är bevarade.
- Totalt **3 923 / 6 446** poster har aktuell granskningssignatur; **2 523 återstår**. Återanvända indirekta ledtrådar flaggas nu för **1 212** poster (före: 1 571).

Källkoden för WordDisplay visar mellanrum separat och stöder radbrytning. Visuell kontroll på olika skärmar, fullappbygge och bredare app-testsvit ingår inte i denna omgång. Tidigare testavvikelser kvarstår som uppföljning. Tekniska längdflaggor (16) och fraser med utskrivna alternativ (26) kvarstår i hela katalogen; dessa markeringar är inte borttagna eller automatiskt godkända som visuellt kontrollerade. Inga poster läggs till eller tas bort. Inga utkast publiceras. Ändringarna ligger i PR-utkastet, inte på main eller den offentliga spelsidan.

## Källor för särskilda betydelser

- [ISOF: gammelmormor/gammelfarmor](https://frageladan.isof.se/faqs/24843): flera benämningsprinciper förekommer; spelets uttryckliga släktlinjer bevaras utan påstående om enda tillåtna språkbruk.
- [Cambridge: great-grandmother](https://dictionary.cambridge.org/us/dictionary/english/great-grandmother): den breda släktrelationen och vedertagen bindestrecksform.
- [National Institute of Korean Language: 증조할머니](https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=91648&nation=eng): den snävare ordboksbetydelsen.
- [National Institute of Korean Language: 삼촌](https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=61142&nation=eng): förälders manliga syskon.
- [NIKL språkpolitisk studie](https://korean.go.kr/common/download.do%3Bfront%3DBD6EC7C85E57975401F04F1F1C0F72F6?c_file_name=bab4ea90-12dc-4d24-a226-cdf593340e59_0.pdf&file_path=reportData&o_file_name=%EC%82%AC%ED%9A%8C%EC%A0%81+%EC%86%8C%ED%86%B5%EC%9D%84+%EC%9C%84%ED%95%9C+%EC%96%B8%EC%96%B4+%EC%A0%95%EC%B1%85+%EC%97%B0%EA%B5%AC.pdf), s. 292: 남자 조카 som tydligare manlig benämning.
- [USGS: Deserts](https://www.usgs.gov/programs/land-management-research-program/deserts): både kalla och varma öknar, liten nederbörd och biologisk mångfald.
- [NPS: How Glaciers Move](https://home.nps.gov/articles/howglaciersmove.htm): isrörelse och landskapspåverkan.
- [NOAA: Are corals animals or plants?](https://oceanservice.noaa.gov/facts/coral.html): djurens kalkskelett bygger rev över tid.

## Fortsatt arbete

Användarbeslut 2026-10-28: gör stora sammanhängande arbetsinsatser, hela kategorier på nio språk; fortsätt till nästa oberoende kategori utan att stanna för godkännande efter små delmängder. Kontrollera senaste kod och tidigare granskningar innan arbetet fortsätter. Spara testade delresultat när praktiska körningsgränser nås. Separat tidigare krav på godkännande före merge/publicering gäller fortfarande.

Nästa större ogranskade kategorier är Saker (555 poster), Sport (317) och Högtider (279). Skola och Kroppen har en kvarvarande begreppsgrupp vardera (nio poster): high-school och x-ray. Skolbegreppet kräver noggrann kontroll av landsspecifika utbildningsnivåer; lycée och high school ska inte utan vidare likställas med all sekundärutbildning. Dessa 18 poster har inte markerats som granskade i denna omgång. Återstående kategoriantal överlappar och ska inte summeras som unika poster.
