# Svenska räknebanker – alternativ registerleverans, :46, 26 november 2026

**Ej godkända eller spelbara.** Status pending-review. Filerna ligger avsiktligt utanför approved-banks. Detta är samma 1 000 redan författade uppgifter som #373, inte 1 000 nya. Välj en väg; om #373 integreras, återinför inte dessa uppgifter via registret. #375 måste vara verifierad i main innan registervägen används. Inga runtimefiler ändrade.

Bas: `1d1ae674aea715ed3274577e439725d6cd81d87f`. #373: `86b45113f667a3e3ef6867cd01f03533b095abe6`. #375: `e302210ade6cc3b6efba863c0301e13b90780608` (README blob dddd09e6638816d8657b99bcc7fce273f1c1a9e6; registry blob 270b3be3abf1d2eb80938c13798571a55fbe8a71).

500 meningar + 500 klappord, bevarade ID och facitgränser. Ingen normaliserad kollision med de 132/138 tidigare unika frågorna i pinnade källor. Hypotetisk total 632/638, inte provspelad. Inga nya ljud/bilder/varianter. 7284 V8-källassertioner; 8 negativa mutationer avvisade, omkörda på återlästa banker och skript. Strukturell kontroll, inte uttalsgranskning.

Kör från rot: `node scripts/check-sv-count-registry-prep-20261126.cjs`. Efter omprövning på färsk bas, granska varje muntligt facit, verklig röst och spelbarhet. Vid aktivering testa `npx vitest run src/test/approvedSoundPlayBanks.test.ts src/test/swedishTapCompleteCoverage.test.ts` och lägg riktade prov för exakt ID-täckning, oförändrade äldre frågor, facit, blandat/stegvis och språkbyte. Först efter granskning ändras status och filerna flyttas till godkänd katalog. Node CLI, Vitest, fullbygge, TTS och enheter ej körda i detta pass. Ingen historik/statusfil ändrad; rapportering i #118.

## Beroenden (blob-SHA på basen)
- `src/content/soundPlay/sv-oral-20261119-111-draft.json`: `28d670a33e2f017870d3935f0d4e060ec432e80a`
- `src/content/soundPlay/sv-oral-sentences-next40-20261119-draft.json`: `f0da4685eb3e588cde480e96eb330f2f9c6fba43`
- `src/content/soundPlay/sv-oral-syllables-next49-20261119-draft.json`: `5753911f1d13176c5585e1127a313d75b7bf18b8`
- `src/content/soundPlay/sv-oral-next100-20261120-draft.json`: `a2cb8ff8e6620a50b1c07b241001c9e47bab57bd`
- `src/content/soundPlay/sv-oral-next100b-20261120-draft.json`: `06c57f3da4ed12bc0019885db982f2ee300066cf`
- `src/content/soundPlay/sv-oral-next100c-20261120-draft.json`: `667a22582fa993ba4b7efcf39db5fdafe3a93dd0`
- `src/content/soundPlay/sv-oral-next100d-20261120-draft.json`: `901a3beda111336cf9845186218740c422e2df12`
- `src/content/soundPlay/sv-oral-next100e-20261120-draft.json`: `16df7bfbda3e6e79a9738c785c306d3dc4340eb8`
- `src/content/soundPlay/sv-oral-next100f-20261120-draft.json`: `83274d9f6f4763f346a38a9676394b0257c1cc75`
- `src/content/swedishListeningPath.ts`: `1133c9ab3f78d26c2ca15e8d7d7c29a603934cbe`
- `src/content/swedishListeningExpansion20261112.ts`: `e745db130d84b8896dd065c7cda7e129377913d8`
