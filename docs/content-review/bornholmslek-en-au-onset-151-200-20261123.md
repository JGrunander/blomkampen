# Bornholmslek :46 – en-AU Första ljudet 151–200 (23 november 18:46)

**Utkast klart – väntar på synk.** 50 självständiga källhörord (5 per första-fonem /b p m s f d t k g h/) med tre explicita bildval, enbart befintliga emoji-nycklar, individuell fonemnot och två felmotiveringar. Första ljudet är ett *språkljud*, inte första bokstaven. Exempel: **scooter** /s/, **castle** /k/, **guinea pig** /g/, **tractor** /t/. Giraffe utesluts från /g/ eftersom det börjar med /dʒ/. Inga nya bild- eller ljudfiler och ingen runtimekoppling.

Jämfört direkt mot main `docs/content-review/sound-play-en-02.json` (263 onset-källrader), [PR #88](https://github.com/JGrunander/blomkampen/pull/88) (65) och [PR #108](https://github.com/JGrunander/blomkampen/pull/108) (50): **inga exakta överlappande hörord** med dessa referenser. Siffrorna är källrader, inte runtimeuppgifter. 553 V8-källassertioner utförda utan fynd. Det sparade Node-auditskriptet `scripts/qa-en-au-onset-151-200-20261123.cjs` **har inte körts**. Ingen fysisk en-AU TTS-/modersmåls-/barnbildsacceptans, ingen Vitest, typkontroll, full build, mobil, browser eller iPad har körts.

**Status: 0 spelbara / 0 nya i main / 0 publicerade.** Releaseflaggorna är alla false. Källfil: `src/content/soundPlay/en-au-onset-151-200-20261123-draft.json`.

**Nästa åtgärd:** selektiv jämförelse med färsk main och alla senare inkommen källor; Node-audit i full checkout; individuell uttals-/TTS- och bildgranskning, följt av riktade Vitest/typ-/byggtester och provspelning (rätt/fel, Nästa, Hör igen, ljud av/på, mobil/iPad/dator). Aktivera bara separata godkända rader genom expected-SHA/CAS utan blindmerge. B: integrations-/automatiska appkontroller. C: faktiska ljud-, bild- och enhetskontroller. Inga belagda A-hinder.
