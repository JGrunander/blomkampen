# Sex isländska pluralövningar – block 251

`is.nature.plural.251`, 23 november 2026. Sex nya uppgifter med obestämd nominativ plural. Samtliga övningsrader har en ny isländsk luckmening. De 78 direkt/vagt-paren på 13 språk använder befintliga böjningsinstruktioner och betydelsestöd från de två nya ordblocken. [Köval i #118](https://github.com/JGrunander/blomkampen/issues/118#issuecomment-7113050865)

| ID | Facit | Grundord | Pluralstöd |
|---|---|---|---|
| .01 | SÓLGEISLAR | 249.05 | Tveir och féllu. Två strålar faller på bordet. |
| .02 | STRÁ | 250.01 | Tvö och stóðu. Två strån står upp ur snön. |
| .03 | STILKAR | 250.02 | Tveir och beygðust. Två stjälkar böjs i vasen. |
| .04 | BLÓMBLÖÐ | 250.03 | Tvö, losnuðu och lentu. Två kronblad lossnar från rosen. |
| .05 | FRJÓKORN | 250.04 | Tvö och sáust. Två pollenkorn syns i mikroskopet. |
| .06 | SÓLBLÓM | 250.05 | Tvö och blómstruðu. Två solrosor blommar vid staketet. |

STRÁ, FRJÓKORN och SÓLBLÓM har samma form i singular och plural. Båda ledtrådarna ger en innehållsledtråd med luckmeningen och lämnar facit dolt. För de tre ändrade formerna visas singular i den direkta ledtråden. Samtliga sex obestämda nominativceller, källadresser och hashvärden följer med raderna. Inget exakt överlapp med kontexterna eller faciten i de 668 tidigare obestämda pluralposterna genom 248 och matgruppen #100 (18 facit). #104, #106 och #122 länkar samma mat-ID:n.

## Kontroller och integration

- 15 fristående Node-fall för 251. Block 249–251 gav sammanlagt 45 fristående fall, varav 24 avsiktliga felmutationer, och tidigare 246–248 gav 49 regressionsfall på sina sparade källor. Totalt 94 godkända fall.
- Sju kompilator-/adapterfall för 251 med 249 och 250 som grund. Tillsammans godkändes 21 adapterfall för 249–251 på den isolerade testbanken. Provet lade in ID-prefixen 249 och 250 i källkompilatorn och lade 251 till BÍN-profilen för obestämd nominativ plural och dess facitkontroll för oförändrad plural. Provregistreringen sparades enbart lokalt under testet.
- Synka de berörda grundorden före respektive pluralövning. Jämför hela spelkatalogen på färsk main och kör fristående källtest, ordinarie byggen och relevanta spelprov. Oberoende språkgranskning, TTS och enhetsprov återstår. Inga nya införda, publicerade eller spelbara poster i det här utkastet.
