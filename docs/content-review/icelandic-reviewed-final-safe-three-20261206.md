# Isländsk huvudspelsgranskning – två återstående säkra länkar

Datum: 2026-12-06  
Ägare: :16  
Bas: `34399f5b59f7f08c9caeab0916b2c4b17252fffc`

## Godkända poster

| Isländskt ID | Facit | Form | Svenskt mål | Nivå |
| --- | --- | --- | --- | --- |
| `is.ordinary.07.17` | **HANSKAR** | substantiv, maskulinum plural | `legacy.sv.0495` **VANTAR** | Svår |
| `is.ordinary.19.12` | **BINDI** | substantiv, neutrum singular | `legacy.sv.0507` **KRAVATT** | Lätt |

Varje post har exakt ett godkänt isländskt svar, en explicit individuell nivå, direkt och vag isländsk ledtråd samt motsvarande ledtrådspar för samtliga tolv stödspråk. Begrepps-ID, ordklass och numerus överensstämmer med respektive svensk målpost. De svenska målen är publicerade vocabulary-poster och saknar tidigare isländsk runtime-länk.

AI-granskningen godkänner för dessa två poster stavning, böjningskategori, avgränsad betydelse, direkt/vag ledtråd och åldersnivå. Källradernas befintliga stödbevis är `legacy.en.0495` **GLOVES** och `legacy.en.0507` **NECKTIE** på de dokumenterade bankbaserna. ISLEX och BÍN från Stofnun Árna Magnússonar används som auktoritativa lexikon-/böjningsreferenser: https://islex.arnastofnun.is/ och https://bin.arnastofnun.is/ .

## Dubblett- och formkontroll

De kombinerade aktiva listorna (242 pilot-ID + 196 granskade länkar) jämfördes före ändring. Ingen av de två isländska posterna var aktiv, och inget av de två svenska mål-ID:na hade en befintlig isländsk länk. Facitet förekommer inte ordagrant i den direkta eller vaga elevledtråden.

Tre andra källrader är avsiktligt parkerade och ingår inte i kandidaten:

- `is.ordinary.18.14` **SAMLOKA** avvisades i faktisk candidate content-build med `Explicit Swedish word link no longer matches the reviewed source and published target` för mål `legacy.sv.0125`. Jobb: Actions run `47646729106`, `word-bank-qa` job `146073291802`; samma första fel i riktad run `47646729127`, job `146073291594`. Återuppta efter kontroll av den transformerade publicerade målposten och dokumenterat likvärdigt produktkontrakt.
- `is.ordinary.18.13` **KJÖTBOLLA** är singular medan enda exakta svenska målposten **KÖTTBULLAR** är plural. Omvänd ledtrådsriktning skulle därför inte vara likvärdig utan en separat granskad formändring.
- `is.ordinary.19.18` **BAÐSLOPPUR** skulle använda samma svenska målpost **MORGONROCK** som redan länkas från aktiva `is.ordinary.334.08`. Den får inte skriva över eller skapa en dubbel översättningslänk.

## Förväntat netto

Kandidaten tillför **2 stabila vocabulary-ID** och inga grammatik-ID. Förväntad runtime är **507 isländska ID: 440 vokabulär och 67 grammatik**. Röst/akustisk kvalitet och fysisk iPad ligger kvar som separata slutprov.
