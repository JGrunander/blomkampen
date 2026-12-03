# Isländsk ordpilot i Alla ord

Piloten omfattar åtta befintliga substantiv på Lätt enligt [beslutet i #118](https://github.com/JGrunander/blomkampen/issues/118#issuecomment-7373725191). Övriga källord och grammatik ligger kvar i källbanken. Samma ID räknas en gång över båda spelytorna. De åtta svenska motsvarigheterna finns sedan tidigare.

| Isländskt ID och facit | Svenskt ID och facit | Individuell kontroll av ledtrådarnas betydelse |
| --- | --- | --- |
| `is.ordinary.01.06` MÚS | `legacy.sv.0011` MUS | Litet gnagdjur och lång svans. Skåpet och gnagandet stödjer djuret framför datormusen. [Yrða](https://yrda.is/m%C3%BAs/no-kvk) |
| `is.ordinary.01.07` KIND | `legacy.sv.0007` FÅR | Tamdjur med ull. Bräkande och garn förtydligar den vaga ledtråden. [Yrða](https://yrda.is/kind/no-kvk) |
| `is.ordinary.01.11` EPLI | `legacy.sv.0087` ÄPPLE | Färg, träd och kärnhus avgränsar svaret. Varken det isländska facit eller dess stam står i den direkta ledtråden. [Yrða](https://yrda.is/epli/no-hk) |
| `is.ordinary.01.12` EGG | `legacy.sv.0095` ÄGG | Fågel, skal och unge i den direkta ledtråden. Den vaga har gula och genomskinlig vita. [Yrða](https://yrda.is/egg/no-hk) |
| `is.ordinary.01.13` BÓK | `legacy.sv.0183` BOK | Läsbara sidor och berättelse avgränsar den avsedda betydelsen från trädnamnet på svenska. [Yrða](https://yrda.is/b%C3%B3k/no-kvk) |
| `is.ordinary.01.15` SÓL | `legacy.sv.0142` SOL | Stjärnan ger jorden ljus och värme. Skuggor, moln och ritade strålar ger stöd utan ordet. [Yrða](https://yrda.is/stjarna/no-kvk) |
| `is.ordinary.02.02` HÁR | `legacy.sv.0233` HÅR | Hårstrån, kamning och klippning avgränsar det isländska substantivet från adjektivet med samma stavning. [Málið](https://malid.is/leit/h%C3%A1r) |
| `is.ordinary.02.05` NEF | `legacy.sv.0232` NÄSA | Ansiktsdel och luktsinne. Nysning och näsduk fungerar som indirekt stöd på isländska. [Yrða](https://yrda.is/nef/no-hk) |

Tabellen dokumenterar uppslag och innehållsgranskning. För den oberoende isländska språkacceptansen behöver en isländskspråkig granskare bekräfta ordform, naturlig formulering och lämplighet för målgruppen. Kontroll av verkligt uttal och fysisk iPad förs separat.

## Kör provet

- Kör `BLOMKAMPEN_ICELANDIC_PILOT=1 npm run build` för den avgränsade förhandsversionen. Den byggda pilotbanken härleds från det fasta ID-urvalet och samma importplan som används för torrkörning. Bygget kontrollerar att de svenska motsvarigheterna är aktiva och att alla svar och nivåbeslut stämmer.
- Kör `BLOMKAMPEN_ICELANDIC_PILOT=1 E2E_PRODUCTION=1 npx playwright test e2e/icelandic-ordinary-pilot.spec.ts`. Provet räknar unika ID via spelkön och täcker flagga, namn, Lätt, direkt/vag ledtråd, tangentbord, facit och Nästa. Röstspåret verifierar på anropet vilken språkvariant webbläsaren ska använda.
- Vid godkänd publicering, kör samma spelprov med `node scripts/verify-production.cjs <full SHA> e2e/icelandic-ordinary-pilot.spec.ts` från den byggda kandidatens checkout. Produktionskommandot kontrollerar SHA före och efter och rapporterar väntande om avsedd version dröjer.
