# Bornholmslek :46 – en-AU Första ljudet 201–250

**23 november 2026, schemapass 19:46 Sverige. Utkast klart – väntar på synk, 0 spelbara.**

50 självständiga källhörord i 10 grupper /b p m s f d t k g h/. Varje post har en individuell uttalsmotivering, ett rätt bildord, två fonematiskt skilda felalternativ och kända emoji-/bildnycklar. Positioner 17/17/16 är bara fördelning av samma 50 uppgifter. Alla aktiveringsflaggor false. 0 nya bilder, 0 ljudklipp, 0 i main och 0 publicerade.

Dedup: läste main-rapport `docs/content-review/sound-play-en-02.json` (305 första-ljudsnycklar), verkliga källfiler för PR #88, #108 och #121. Deras union omfattar 446 olika hörord. **0** identiska ord i ny bank. Full mätning av faktisk runtime och semantiskt överlapp kvarstår.

**Utförda kontroller:** 603 fristående V8-källassertioner, 0 fel; unika ID/cues, krocktest, 3 bildnycklar, 1 korrekt fonem och 2 felaktiga, ingen synlig målordsläcka, negativa acceptansflaggor. Node-audit `scripts/qa-en-au-onset-201-250-20261123.cjs` är sparad men ännu inte körd i komplett checkout. Ingen riktig en-AU TTS, modersmålsgranskning, bild-/barnacceptans, Vitest, TS, bygg, browser eller iPad.

Vid synk: jämför denna bank och #121:s 10 kvarstående fonologinoter mot färsk main och prioriterade PR, kör Node-audit, språkgranska en-AU-röst och bilder, prova rätt/fel/replay/Nästa i verklig app; integrera bara godkända rader genom latest-main-baserad kandidat och expected-SHA/force=false. Ingen blindmerge. Nästa författningspass väljer tunnaste saknade lek efter #118; särskilt Hitta rim/andra otillräckliga övningar. Planerad ordning efter ukrainska: arabiska, dari, pashto, somaliska, tigrinja, sedan slutgranskning.
