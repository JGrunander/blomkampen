# Beginner silhouettes, block 22 — 2026-11-05

Four new transparent black assets, generated individually with the built-in image generator and reviewed at approximately 300 px and 76 px. These supersede earlier unintegrated trials only; no existing repository asset is replaced.

| Asset | Meaning | Reviewed word languages |
|---|---|---|
| s421 | Animal claw, close-up of a single curved claw and toe | sv KLO; sr КАНЏА; fr griffe; ja つめ (animal-specific clue) |
| s422 | Tail, hindquarters for context and arrow to tail | sv SVANS; sr РЕП; fr queue (animal-specific clue); ja しっぽ |
| s423 | Conifer needles, small pine twig with paired needles | sv BARR |
| s424 | Threading bead, visible hole and string | sv PÄRLA |

Ten explicit concept links; all ten source entries are published Easy vocabulary. The Swedish, Serbian, French and Japanese source entries and their actual clues were read individually. No lookup by translated spelling and no assumption that numbered concepts match across languages. No new vocabulary, difficulty changes or clue changes.

Validation: actual silhouette resolver executed with Node TypeScript support against all ten source entries: ten mappings and sixty exclusion checks passed. Existing elephant mapping passed; all existing concept mappings and asset paths preserved. 342 asset registrations. Four PNG alpha channels and uncropped principal-motif bounds (alpha >128) checked; faint generated alpha pixels remain outside the main shapes, all four images visually reviewed large and at 76 px. Existing test count expectations increased by the ten new links (3234 to 3244; sv +4, sr/fr/ja +2 each), and a regression case checks exact concepts and rejects unreviewed homographs.

Limitations: full published.json could not be retrieved through the connector, so full runtime count and the complete Vitest/build/browser suite were not executed. The 3244 total is the previous regression baseline plus this block's ten links, not a new full runtime inventory. No Lovable publication.

Generation prompts: one solid black transparent child-readable silhouette per asset, no text, gradients or shadows, generous margins. Specific subjects: one curved animal claw with short toe base; cat hindquarters with dominant tail and arrow; a pine twig with two pairs of long tapered needles; one pierced round bead with string through the hole.

Next: integrate the remaining earlier Easy-word previews after visual and semantic review; retain gender-neutral figures for human actions. Earlier 420-candidate completion remains a historical scope, not completion of silhouettes for the expanded beginner vocabulary.
