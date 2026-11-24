# Isländsk naturplural – block 247

Stora arbetslistan – xx:16. Pass 23 november 2026 kl. 20:16 svensk tid. Köpunkt `is.nature.plural.247`. Sex nya övnings-ID:n. Grunden är sex av orden i block 246 i samma utkastgren. Varje rad har ett nytt egentligt lucksammanhang på isländska och 13 språkstödpar. Paren kombinerar de nya sammanhangen med befintliga böjningsinstruktioner och betydelsestöd från block 246. [Val i #118](https://github.com/JGrunander/blomkampen/issues/118#issuecomment-7111598002)

| Facit | Ledtråd till plural | Nivå |
|---|---|---|
| BRUM | Tvö + voru, två knoppar på en gren. | Medel |
| GRÝLUKERTI | Tvö + héngu, två istappar vid takrännan. | Svår |
| BURKNAR | Tveir + uxu, två ormbunkar i skuggan. | Medel |
| ÍSHELLUR | Tvær + mynduðust, två isytor där pölar frös. | Medel |
| DRULLUPOLLAR | Tveir + mynduðust, två lerpölar i hjulspår. | Svår |
| LÆKJARBAKKAR | Tveir + skemmdust, två bäckkanter som skadades vid översvämning. | Svår |

Sex obestämda nominativformer lästes av i BÍN under samma källuppslag som grundordens genus. Adress och hash följer varje post. BRUM och GRÝLUKERTI har oförändrad skrivform. De får betydelsebeskrivningen i den direkta ledtråden på alla 13 språk. De fyra andra får grundformen, medan den vaga ledtråden använder respektive betydelseankare. Facit visas inte i någon ledtrådstyp i källtestet.

Ingen exakt facit- eller kontextdubblett mot 662 tidigare pluralposter i återhämtningskedjan till och med 245 eller de 18 matfaciten i #100. #104, #106 och #122 kompletterar samma mat-ID:n. De två oförändrade formerna förekommer här som egna pluralövningar och i sina grundordsposter i block 246. De räknas bara en gång som nya vokabulärord.

## Kontroll och fortsättning

- `node --test --test-reporter spec scripts/icelandic-{246,247}.test.cjs`. 34 av 34 fristående fall passerade, varav 16 avsiktliga felmutationer.
- 18 riktade källkompilator- och ledtrådsadapterfall passerade på den isolerade testbanken efter provregistrering av käll-ID:n. För 247 användes evidensprofil `bin-noun-plural-cell-v1` och samma regel för oförändrad plural som för 245. Den första adapterkörningen visade att regelns lista måste omfatta 247, därefter gick alla fall igenom. 778 tidigare källregressioner passerade även efter provregistreringen. Kompilatorprovet ändrade inga runtime-filer i PR:n.
- Inför synk, verifiera färsk katalog och eventuella senare utkast. Kontrollera 246 som förutsättning före 247. Återskapa den lokala provregistreringen endast om aktuell kompilator kräver den. Kör fullt katalogbygge, aktuella speltester och därefter språk-, röst- och enhetsprov inför aktivering. Registrera faktisk arbetsstatus i /oversikt vid säker checkpointsparning.
- 0 nya i main, 0 spelbara, 0 publicerade. Full katalogkontroll och oberoende språkgranskning står öppna.
