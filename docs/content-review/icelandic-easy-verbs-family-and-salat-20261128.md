# Isländska startbanken · verb, släktskapsord och SALAT

Granskning 28 november 2026 mot [aktiveringskandidat #403](https://github.com/JGrunander/blomkampen/commit/455eaf3485f5e9078c02f2105f5c25563a8a7f70) och [tidigare Lätt-beslut i #388](https://github.com/JGrunander/blomkampen/commit/49741a68466bfa4f8d58bba33ecae17f9c8d6c12). De tre källblobbarna för `icelandic-03.json`, `icelandic-07.json` och `icelandic-18.json` är respektive `5eec387c137f39d08660d546f6af75918fa412b5`, `126604e3fd036286c3f9f82625187bdaaa8a5c41` och `4288dec1c0975938b701adcc6d58073ab8328e82`. Substantivens facit är obestämd nominativ singular och verbens facit infinitiv utan infinitivmärket *að*.

| Uppgifts-ID | Facit | Ordklass och avgränsad betydelse | Belägg |
| --- | --- | --- | --- |
| `is.ordinary.03.03` | SOFA | Verb. Sova. Kudden och väckarklockan anger sömn. | [Íslensk nútímamálsorðabók – sofa](https://yrda.is/sofa/so) |
| `is.ordinary.03.07` | DANSA | Verb. Dansa till musik. Fötternas rörelse följer låtens takt. | [Íslensk nútímamálsorðabók – dansa](https://yrda.is/dansa/so) |
| `is.ordinary.03.08` | HOPPA | Verb. Hoppa med ett avstamp. Pölen beskriver vad man tar sig över. | [Íslensk nútímamálsorðabók – hoppa](https://yrda.is/hoppa/so) |
| `is.ordinary.03.10` | LESA | Verb. Läsa skrift. Lappen på dörren förankrar textbetydelsen. | [Íslensk nútímamálsorðabók – lesa](https://yrda.is/lesa/so) |
| `is.ordinary.03.12` | BAKA | Verb. Baka i ugn. Plåten och bullarna skiljer uppgiften från ELDA. | [Íslensk nútímamálsorðabók – baka](https://yrda.is/baka/so) |
| `is.ordinary.03.13` | ELDA | Verb. Laga mat. Måltiden och grytan förankrar matlagning. | [Íslensk-ensk orðabók – elda](https://enska.arnastofnun.is/en/ord/9853/tungumal/EN) och [Íslensk nútímamálsorðabók – exemplet under baka](https://yrda.is/baka/so) |
| `is.ordinary.03.27` | TALA | Verb. Tala med någon. Den reparerade svenska vaga ledtråden visar att vännerna turas om att berätta. | [Íslensk nútímamálsorðabók – tala](https://yrda.is/tala/so) |
| `is.ordinary.03.32` | GEFA | Verb. Ge något. Den reparerade svenska vaga ledtråden visar att mottagaren får behålla paketet. | [Íslensk nútímamálsorðabók – gefa](https://yrda.is/gefa/so) |
| `is.ordinary.07.01` | MAMMA | Femininum. Vardagligt ord för mor. | [Lexia – mamma](https://lexia.arnastofnun.is/de/leit/mamma) och [BÍN – svaga feminina substantiv](https://bin.arnastofnun.is/fyrirspurnir) |
| `is.ordinary.07.02` | PABBI | Maskulinum. Vardagligt ord för far. | [Isländsk grammatik, substantiven](https://arnastofnun.is/sites/default/files/2025-09/Isl%20gramm%20VO%20-%20V.%205.1%20%28Opt.%29.pdf) |
| `is.ordinary.07.03` | AMMA | Femininum. Mormor eller farmor. Båda familjesidorna hör till det isländska uppslagsordet. | [Isländsk grammatik, släktskapsorden](https://arnastofnun.is/sites/default/files/2025-09/Isl%20gramm%20VO%20-%20V.%205.1%20%28Opt.%29.pdf) och [BÍN – svaga feminina substantiv](https://bin.arnastofnun.is/fyrirspurnir) |
| `is.ordinary.07.04` | AFI | Maskulinum. Morfar eller farfar. Båda familjesidorna hör till det isländska uppslagsordet. | [Íslensk nútímamálsorðabók – afi](https://yrda.is/afi/no-kk) |
| `is.ordinary.18.11` | SALAT | Neutrum. Sallat som växt, *Lactuca sativa*. Både den isländska och svenska ledtråden avgränsar bladgrönsaken. | [Íðorðabankinn – växtposten för salat](https://idord.arnastofnun.is/leit/salat/order/NOB) och [Lexia – salat, växt- och maträttsbetydelse](https://lexia.arnastofnun.is/de/leit/salatinu) |

#388:s öppna betydelsefråga för SALAT har därmed ett positivt källbelägg. Behåll `is.ordinary.18.11` ↔ `legacy.sv.0122` (SALLAD); de befintliga ledtrådarna gäller bladen och den lokalt byggda spelkön återgav rätt facit och par i båda riktningarna. TALA och GEFA behåller sina rättade svenska ledtrådar. Deras exakta isländska begrepps-ID har ingen svensk ordpost i den byggda katalogen, så beläggen ger inget nytt omvänt uppslag.

## Fyra släktledtrådar med svenskt facit

På kandidatens lokala byggda provbank har fyra omvända rundor breda isländska ledtrådar trots att den svenska bokstavsrundan visar ett enda facit. De fyra är samtliga svenska poster med flera godtagna svar bland de 382 normaliserade ord som valdes i det omvända provet. Ändra enbart ledtråden för svenska ord + isländska ledtrådar. De isländska orden AMMA, AFI, LANGAMMA och LANGAFI har sin fulla betydelse kvar i ordlistan och i befintliga isländska ledtrådar.

| Svenskt uppgifts-ID, isländsk källa | Exakt svenskt facit i bokstavsrundan | Förslag direkt | Förslag vag |
| --- | --- | --- | --- |
| `shared.extra.grandmother.sv`, `is.ordinary.07.03` | MORMOR | Móðir móður þinnar. | Hún á dóttur sem er mamma þín. |
| `shared.extra.grandfather.sv`, `is.ordinary.07.04` | MORFAR | Faðir móður þinnar. | Hann á dóttur sem er mamma þín. |
| `shared.extra.greatgrandmother.sv`, `is.ordinary.07.08` | EN FARFÖRÄLDERS MOR | Móðir ömmu eða afa í föðurætt þinni. | Pabbi þinn er barnabarn hennar. |
| `shared.extra.greatgrandfather.sv`, `is.ordinary.07.09` | EN FARFÖRÄLDERS FAR | Faðir ömmu eða afa í föðurætt þinni. | Pabbi þinn er barnabarn hans. |

I de två vaga förslagen med *dóttir* behöver släktleden framgå tydligt i nästa språkprov, eftersom en vardaglig familjeförklaring ska fungera för barn. I de två längre uppgifterna behöver både farfars och farmors gren få plats i betydelsen. Provet tillförde de fyra paren endast via `hintTranslations.is` på de svenska raderna i minnet. Den befintliga `exerciseHint` valde rätt riktat par. Medel- och Svår-kön behöll samma uppgifts-ID och samma facit per nivå. Alla provade omgivande spelriktningar förblev lika. Nästa kodsteg är att efter isländsk språkgranskning lägga de godkända paren i byggflödet för det omvända paret och ta med de levererade texterna i spelbankens digest. Kör samma facit- och nivåprov samt verkligt röst- och tangentbordsprov före aktivering.

**Netto.** 13 nya källbelägg utöver tidigare 26, utan ID-överlapp i de 80 redaktionellt screenade Lätt-posterna. Totalt 39/80 med denna typ av belägg, 41 återstår. Fyra riktade textpar provade för en senare inkoppling. Byggda källor och godkännandefiler har ingen ändring. Oberoende ledtråds-, röst- och enhetsacceptans återstår och noll nya ord är införda eller provspelade i produktion.
