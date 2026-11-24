# Isländska ord och plural för utelek

Delarna 253 och 254 omfattar fem nya substantiv (fyra Medel, en Svår) och fem nya uppgifter i obestämd nominativ plural. 65 nyskrivna vokabulärpar och 65 pluralpar med nya luckmeningar och återanvända instruktioner och betydelseledtrådar, på 13 språk. [Köval i #118](https://github.com/JGrunander/blomkampen/issues/118#issuecomment-7114284585)

| Ord | Plural | Särskiljande ledtråd |
|---|---|---|
| SNJÓBOLTI | SNJÓBOLTAR | Snö som pressas rund mellan händerna. SNJÓKARL i 252 är den färdiga figuren. |
| SIPPUBAND | SIPPUBÖND | Rep som rör sig över huvudet innan man hoppar. |
| BOLTAVÖLLUR | BOLTAVELLIR | Yta för flera sorters bollspel. Linjer, mål och korgar kan förekomma. |
| SANDMÓT | SANDMÓT | Ett ihåligt verktyg för sandfigurer. SANDKASSI i 252 är lekytan. |
| VETTLINGUR | VETTLINGAR | En tumme för sig och övriga fingrar tillsammans. |

BÍN belägger alla fem singular- och pluralceller. Tvö och lágu anger plural för den oförändrade formen SANDMÓT. Ingen ledtråd visar facit. Ingen exakt krock mot 1 875 rader i den sparade källkedjan, 80 färskt lästa isländska main-rader eller 16 ord i #86. Plural kontrollerades mot 674 tidigare pluralrader och 18 matfacit i #100. [Main](https://github.com/JGrunander/blomkampen/commit/8cd1a6bdc0f2c4bb701572e99b2458e792f45670) · [Ordlistan för VETTLINGUR](https://enska.arnastofnun.is/en/ord/45396)

`node --test --test-reporter spec scripts/icelandic-{253,254}.test.cjs` gav 28 godkända fristående fall efter att en testmutation korrigerats så att den verkligen byter ledtråd. Tidigare 246–252 gav 107 regressionsfall. Ytterligare tolv adapterfall passerade med provregistrering av 253 och 254 i den isolerade källmiljön. Före integration körs hela katalogkontrollen på färsk main. Synka 253 före 254. Spelprov, hela appbygget, typkontroll, oberoende språkgranskning, TTS och enhetsprov återstår. 0 införda, 0 spelbara och 0 publicerade.
