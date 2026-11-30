# Bornholmslek en-AU – rim och första ljudet, 22 november 2026

**Status:** isolerad källbank, **inte** ansluten till runtime, **inte** spelbar, **inte** publicerad. Bas main `d5652f566b2a6f861509e0f0b6055c247cbda8fb`. Nytt material ligger i separat PR så att den ordinarie :46-körningen inte blockeras.

## Nytt material

- **35 individuellt författade rimfrågor**, med uttryckligt målord, ljudfamilj och två olika felalternativ per fråga.
- **65 första-ljudfrågor**, med uttalad ingångsterm, målbild och två fonetiskt annorlunda felalternativ. Australiska teman förekommer (t.ex. bilby, billabong, wombat, koala, pavlova och chook); en-AU-ljud och barnförståelse måste granskas med verklig röst innan spelaktivering.
- **100 källkandidater** totalt. Varje ID, cue–mållänk, facitposition och alla tre bildnycklar har strukturellt granskats; 5 föreslagna poster utan fullständig befintlig bildtäckning och 5 identisk engelskspråkig basparning exkluderades innan sparning.
- Bilder återanvänds enbart från `src/content/englishSoundPlayPictures.json` (blob `658193b306c0b690234961d9b123e5994ac80183`); **0 nya bildmotiv**, **0 nya ljudklipp** och **0 nya verifierat spelbara uppgifter**.

## Vad som verkligen testats

- Källinnehållet validerades med V8-JavaScript före GitHub-sparning: 100 uppgiftsvisa kontroller av ID/uniqueness, rätt svar, tre olika alternativ, faktisk separat emoji-bild, locale och inaktivitetsflaggor, plus gemensam dubblettkontroll. Bildbanken lästes från `main`.
- Reproducerbart Node-test i `scripts/qa-en-au-rhyme-onset-20261122-extra.cjs` innehåller tre testblock och fyra avsiktliga negativa mutationer. **Node-testet har skapats men inte körts i faktisk projektmiljö.** Inget Vitest, innehållsbygge, Vite-bygge eller riktiga en-AU TTS-/iPad-prov har genomförts i detta pass.

## Redaktionella spärrar och återhämtning

1. Individuell lokal en-AU-röstkontroll av rim/första ljudet (särskilt non-rhotic r, vokaler, reduktioner, regionala barnord), med radvisa godkännanden; gör om eller uteslut ljudmässigt tveksamma par.
2. Säkerställ att rätt tre bilder är pedagogiskt tydliga på liten skärm, och att prompts inte läcker facit. Jämför mot den tidigare en-AU-källbanken i PR #87 och övriga ljuddata innan slutliga antal räknas.
3. Kör `node --test scripts/qa-en-au-rhyme-onset-20261122-extra.cjs`, verkliga projekttester, innehållsbygge, TS/Vite-bygge och mobil-/iPad-prov; logga exakta resultat och fel.
4. Endast kvällsintegrationen eller säker :46-ägare får föra in verifierade delblock i rätt speladapter med färsk main, livstidsbundet lås på bevisligen gemensam värd och expected-SHA. Ingen blindmerge eller separat Cloudflare-deployment.

**23 nov blockerarlista:** GitHub Actions `startup_failure` ger 0 jobb (påverkar test/build; kontoägare kontrollerar Actions permissions/billing och GitHub Support vid behov, se issue #78). Inget säkert gemensamt OS-lås eller komplett appmiljö verifierat (påverkar main-integration; kör test och låskontroll i verklig integrationsmiljö). En-AU-ljud och fysiska enhetsprov saknas (påverkar slutacceptans; manuella/automatiska prov krävs). Dessa är **inte** hinder för fortsatt isolerad källutbyggnad.
