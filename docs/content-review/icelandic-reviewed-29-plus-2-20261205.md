# Isländska – 29 grundord och två pluralövningar

Datum: 2026-12-05  
Bas: `564ab140c245490f5ef4dfb10ca53d4709b72fd9`  
Källor: PR #366, #369, #370, #371 och #372

## Avgränsning

Blocket återanvänder 29 redan författade substantiv med stabila ID:n och två redan
författade pluralövningar. Varje grundord har jämförts med den publicerade svenska
banken. Den svenska målposten är publicerad, har samma ordklass och samma konkreta
betydelse, saknar tidigare isländsk omvänd länk och används inte av någon av de 400
redan aktiva isländska grundposterna.

Äldre källfiler använder två tidigare schemavarianter. Den gemensamma adaptern
`scripts/icelandic-ordinary-source-adapter.cjs` kompletterar:

- elevinstruktion för obestämd nominativ singular på samtliga 13 ledtrådsspråk,
- de två pluralradernas äldre fält till dagens grammatikschema,
- grundform, luckmening, BÍN-formbevis och befintliga direkta/vaga ledtrådar.

Stabila ID:n, svar och källornas nivåbeslut ändras inte.

## Granskade kopplingar

| Isländskt ID | Svar | Svenskt mål-ID | Svenskt svar |
|---|---|---|---|
| is.ordinary.316.10 | MYNDARAMMI | beginner.sv.20261104.noun.50 | RAM |
| is.ordinary.321.01 | RÓT | beginner.sv.20261104.noun.33 | ROT |
| is.ordinary.321.02 | FRÆ | beginner.sv.20261104.noun.32 | FRÖ |
| is.ordinary.321.03 | GREIN | beginner.sv.20261104.noun.35 | GREN |
| is.ordinary.321.08 | MÖL | vocabulary.easy.20261104.10.sv.02 | GRUS |
| is.ordinary.322.04 | KÓNGULÓ | legacy.sv.0449 | SPINDEL |
| is.ordinary.322.07 | FLUGA | beginner.sv.20261104.noun.41 | FLUGA |
| is.ordinary.324.03 | SÁPA | beginner.sv.20261104.noun.03 | TVÅL |
| is.ordinary.324.06 | KARFA | beginner.sv.20261104.noun.16 | KORG |
| is.ordinary.324.09 | BOLLI | beginner.sv.20261104.noun.14 | KOPP |
| is.ordinary.325.02 | LÚÐUR | legacy.sv.0220 | TRUMPET |
| is.ordinary.327.08 | BAUN | beginner.sv.20261104.noun.52 | BÖNA |
| is.ordinary.327.09 | KÁL | vocabulary.easy.20261104.10.sv.05 | KÅL |
| is.ordinary.328.01 | SKÁL | beginner.sv.20261104.noun.06 | SKÅL |
| is.ordinary.328.09 | POKI | beginner.sv.20261104.noun.57 | PÅSE |
| is.ordinary.328.10 | TANNKREM | shared.expression.toothpaste.sv | TANDKRÄM |
| is.ordinary.329.08 | ULL | legacy.sv.0447 | ULL |
| is.ordinary.330.04 | SÓLSKIN | legacy.sv.0452 | SOLSKEN |
| is.ordinary.334.02 | NÁL | beginner.sv.20261104.noun.09 | NÅL |
| is.ordinary.334.03 | ÞRÁÐUR | beginner.sv.20261104.noun.10 | TRÅD |
| is.ordinary.336.03 | NAGLI | beginner.sv.20261104.noun.23 | SPIK |
| is.ordinary.336.10 | KERTI | legacy.sv.0319 | LJUS |
| is.ordinary.337.09 | GRAUTUR | beginner.sv.20261104.noun.51 | GRÖT |
| is.ordinary.339.03 | DÚKUR | beginner.sv.20261104.noun.05 | DUK |
| is.ordinary.339.04 | BORÐI | beginner.sv.20261104.noun.56 | BAND |
| is.ordinary.339.07 | KUBBUR | beginner.sv.20261104.noun.18 | KLOSS |
| is.ordinary.340.05 | REIPI | beginner.sv.20261104.noun.02 | REP |
| is.ordinary.340.06 | RÓLA | beginner.sv.20261104.noun.19 | GUNGA |
| is.ordinary.341.08 | GARÐUR | subject.home.yard.sv | GÅRD |

LÚÐUR avser här ett trumpet-/horninstrument, DÚKUR ett tygstycke som kan bredas
över ett bord och BORÐI ett smalt dekorationsband. Dessa tre kopplingar är därför
semantiskt förenliga med målposternas svenska ledtrådar.

## Grammatik

| ID | Grundform | Svar | Målform |
|---|---|---|---|
| is.ordinary.326.01 | RÓT | RÆTUR | obestämd nominativ plural |
| is.ordinary.332.01 | SKÁL | SKÁLAR | obestämd nominativ plural |

Båda formerna har BÍN-lemma, form, genus, ID och böjningstagg i källraden.
De aktiveras endast när respektive grundpost finns i samma testade runtimebank.

Förväntat produktionsnetto efter godkänd publicering: **31 stabila ID:n**
(29 vocabulary + 2 grammar-completion), från 464 till 495 isländska runtimeposter.
