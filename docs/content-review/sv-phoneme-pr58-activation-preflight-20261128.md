# Språklekar :46 – svensk ljudsyntes, 28 november 2026

Reservationer #118: 7235475983 och 7235493613. Endast isolerat utkast. Källa [#58](https://github.com/JGrunander/blomkampen/pull/58), commit 972f2ebaedb3bf49dddc4dd8d325924e9d401d2c, JSON-blob 85da10f1f317cad882e6036628ee1f67f71b745f. Projektprov på 2697b8d3d727452df662a140a70f2c45894ac31a (main 173dce405abe1fb08af519b2f4a4b58e3e2ef608). Ingen ny grundövning författad, ingen godkänd, ingen aktivering. Källan bevaras i originalgrenen; inga provbanker i approved-banks.

## Verifierade fynd och spärr

- På riktiga guidedRounds("phonemes") i swedishListeningPath.ts (1133c9ab3f78d26c2ca15e8d7d7c29a603934cbe), 1014 frågerader, 14 unika målord, 1000 varianter. De 14 clip-ID:n har filreferenser i kandidatens ljudkatalog (28 mp3/wav-filer totalt). Ingen faktisk avlyssning gjord.
- 36/36 olika kandidat-ID och målord, 0 överlapp mot de 14 befintliga målen, 108 befintliga bildreferenser och 36/36 distinkta bildkontrasttrior enligt faktisk soundPictureContrastKey. Alla 36 står kvar med recordingClip:null, recordingVerified:false, localPronunciationVerified:false, childPictureVerified:false och editableSourceOnly:true. Trumma har gammal objektljudskoppling drum, INTE en verifierad fonemuppläsning. Ingen av de 36 har ett registrerat fonemklipp.
- Samtliga 17 väntande bankpayloads i 2697b8d3 återlästa: 2065 olika ID, ingen phonemes-bank eller ID med prefix sv-phoneme-candidate-. De 36 i #58 är en separat spärrad källgrupp, inte tillägg till 2065 godkända (antal godkända: 0 i denna kontroll).
- Registerkod f3e9b74442e6be16b53038a3432e271bb0268233 accepterade samtliga 36 som text-only IPA om godkännande simulerades i minnet. SwedishSoundPlay.tsx f426424e4bca3bd2eef8ac439b391b2745fddc7c använder vid saknad activity.clip TTS-vägen, vilket inte garanterar fonemljuden. Samma status pending-review avvisades. En minimal rättning kräver clip även för mode phonemes. Detta ändrar inte befintliga guidedRounds eller uppspelning. Validering av klippförekomst kan inte verifiera innehållet i ett klipp.
- 2308/2308 isolerade V8-assertioner på pinnade källor inklusive verklig bildnyckel, guidedRounds, register och registrerad språk-/lägesrouting. Före: 36/36 text-only accepterade vid simulerat approved. Efter: 36/36 text-only och 36/36 påhittade saknade klipp avvisade; 14/14 befintliga riktiga clip-ID accepterade, metadata oförändrade, rätt routing phonemes/all/course, inga läckor i memory/rhyme/ending/compounds eller fi. Använda kompletterande källblobbar: swedishSoundPlayWords b31216361b01a14dbbacf4963c31972b38cca8d4; swedishListeningPictures 36c58dd516930873d8c4eb14421baa011ed57b80; swedishFinalSounds 6e5ffb6a72135ae7fa02539e0bff258060fa8dd5; swedishListeningExpansion20261112 e745db130d84b8896dd065c7cda7e129377913d8. Kända TS-annoteringar avlägsnade enligt befintligt sv-base-net-prov; inga andra språkberoenden nåddes i isolerat prov.
- Befintlig approvedSoundPlayBanks.test.ts kompletterad med regressionstest (inte körd i Vitest i detta pass). README förtydligad. Historiska pinnade provskript är kvar på sina gamla exakta SHA; omtesta på ny integrationsversion, inte retroaktivt godkännande.

## Redaktionell avprickning (inte fonetisk acceptans)

Samtliga ord har lämpliga, skilda svarsalternativ i kartan enligt tekniskt prov. Nedan preliminära kommentarer till föreslagna segment och bildsemantik före inspelning. Ingen rad är uttalsgodkänd. Kontrollera central standardsvensk röst, faktiska enskilda språkljud, kvantitet och sammanljudning; ingen bokstavsnamnsuppläsning.

| ID-slut | Mål | Redaktionell kontrollpunkt |
|---|---|---|
| 015 | bil | Enkel CVC, lång i-vokal; bilbild. |
| 016 | katt | Kort a, långt t; kattbild. |
| 017 | hatt | Kort a, långt t; hatten kan benämnas cylinderhatt. |
| 018 | hus | Långt svenskt u-ljud; kontrollera röstens vokalkvalitet. |
| 019 | sko | Inledande s+k ska höras separat; gympasko är alternativt bildnamn. |
| 020 | fisk | Slutkluster s+k; glödlampan som distraktor är inte exakt lampa. |
| 021 | hund | Ljudföljden n+d och d-reduktion behöver provlyssnas, ingen bokstavsbaserad gissning. |
| 022 | ko | Enkel CV; djur och fot skiljs. |
| 023 | gris | Inledande g+r; lång i-vokal. |
| 024 | räv | Lång ä-vokal; r-inledning, inte pre-r-vokal. |
| 025 | björn | Retroflex n och öppet ö före r, dialektvariant behöver beslut. |
| 026 | anka | Kontrollera segmentet ng+k, faktisk längd i kluster och and/anka som bildbenämning. |
| 027 | duva | Lång u-vokal; duvbild kan benämnas fågel. |
| 028 | orm | Kontrollera kort o-vokalens kvalitet och kvantitet i r+m-klustret. |
| 029 | groda | g+r, lång o-vokal, två stavelser. |
| 030 | bi | Enkel CV; bi/geting som alternativ bildbenämning. |
| 031 | haj | Kontrollera j-längd; föreslaget IPA saknar explicit längd. |
| 032 | myra | Lång y-vokal; två stavelser. |
| 033 | ägg | Kort ä och långt g; två ljud. |
| 034 | öra | Kontrollera öppnare ö före r (föreslaget øː är inte universell ytform). |
| 035 | bröd | b+r, lång ö-vokal; brödskiva är alternativt bildnamn. |
| 036 | boll | Kort å-ljud och långt l; fotboll är mer specifik bildbenämning. |
| 037 | buss | Kort u-ljud och långt s. |
| 038 | tåg | Långt å-ljud; tåg/pendeltåg är möjliga benämningar. |
| 039 | båt | Långt å-ljud; segelbåt är alternativt bildnamn. |
| 040 | bro | b+r, lång o-vokal; brobild. |
| 041 | bok | Långt o-ljud; bild av bok, inte trädarten. |
| 042 | sax | x motsvarar k+s; klustrets kvantitet behöver ljudprov. |
| 043 | penna | Kort ä-ljud och långt n; blyertspenna är alternativt bildnamn. |
| 044 | lampa | Kontrollera m+p-kvantitet. Byt eller verifiera bild (💡 kan vara glödlampa, inte lampa). |
| 045 | trumma | t+r, kort u, långt m; använd aldrig drum (instrumentljud) som fonemklipp. |
| 046 | fot | Lång o-vokal; fotbild. |
| 047 | näsa | Lång ä-vokal; näsbild. |
| 048 | hand | Kontrollera n+d och d-reduktion, bild kan benämnas handflata. |
| 049 | tand | Kontrollera n+d och d-reduktion; tandbild. |
| 050 | kaka | Lång a-vokal; småkaka/kex är alternativa benämningar. |

Nästa: efter ljudrättigheter och inspelning/avlyssning (36 saknade riktiga fonemklipp) registreras faktiskt godkända delblock med korrekt clip, språk, facit och stabilt ID. Kör befintliga regressioner, samlad obligatorisk Actions och Workers-preview på exakt slutlig integrations-SHA; därefter verklig meny–Hör–facit–Nästa i publicerad version. Inga nya medier, nya bank-ID, godkända uppgifter, main-poster eller verifierat spelbara i detta pass.
