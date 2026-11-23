# Bornholmslek – svensk första-ljud-kontrast, isolerat utkast 23 november 2026

- **50 nya individuellt valda ordtrior** i `src/content/soundPlay/sv-odd-onset-third50-20261123-draft.json`, med två ord som delar samma säkra svenska initiala konsonantljud och ett avvikande ord. Frågan visar inte målordet. Barnet ska lyssna efter ett annat **språkljud**, inte ett bokstavsnamn. Målorden roterar mellan första, andra och tredje uppläsningspositionen.
- 50 skilda ordpar, 50 skilda ordningsoberoende trior, 50 individuella bild- och facitpar. Källpreflight jämförde mot **100 tidigare startljudstrior** i PR #56 (inklusive äldre rundor och grenens separata 50-bank); tre förslag med återanvända ordpar byttes ut före sparning.
- Bildnycklar återanvänds från `soundPlayWords` och `swedishListeningPictures.json` på main. 0 nya bildmotiv, 0 nya ljud/klipp. Detta är **50 källutkast, 0 nya verifierat spelbara**. Alla acceptance-/releaseflaggor är false.
- Körd **V8-källgranskning** före skrivning: 50/50 kontrollerade mot strukturella och kontrastkrav, 0 kvarvarande fynd. Detta är **inte** native/TTS-avlyssning eller projekt-Vitest. Ett reproducerbart Node-test finns i `scripts/audit-sv-odd-onset-third50-20261123.test.cjs` men har inte körts i projektcheckout.

## Återhämtning och integration

1. Jämför denna isolerade källa med färsk main och PR #56: https://github.com/JGrunander/blomkampen/pull/56. Bevara deras tidigare 100 ordtrior och undvik att blanda in deras gamla tangentbords- eller språkflaggkomponenter.
2. Kör `node --test scripts/audit-sv-odd-onset-third50-20261123.test.cjs`, projektets ordinarie riktade Vitest, TS, innehålls-/Vite-build och källhistorikkontroller efter säker sammanfogning i en riktig projektmiljö.
3. Granska var och en av de 50 ordtriorna med verklig sv-SE TTS och pedagogisk språk-/barnbedömning; kontrollera samtliga tre motiv och alternativen på mobil, iPad och dator. Justera tveksamma kontraster, inte kvoten.
4. Endast verifierad ensam ägare med gemensam giltig lock/expected-SHA får säkert föra in ett godkänt delblock till main. Inga obevakade PR-merges. Publicering sker enbart via ordinarie GitHub → Cloudflare och bekräftas separat.

**Ägarskap:** Endast :46 Bornholmslek, inte :16. Ingen ändring i runtime eller scheman från detta utkast.
