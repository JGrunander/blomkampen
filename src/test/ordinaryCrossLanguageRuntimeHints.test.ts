import { describe, expect, it } from "vitest";
import { publishedCatalog } from "@/content/runtime";
import { exerciseHint } from "@/content/exercises";
import type { ContentLanguage } from "@/content/validation";

// Run after content:build. published.json is generated, not checked into Git.
// Unlike the shard-level assertions, this exercises the real runtime lookup.
const repairedPaths = [
  { id: "legacy.en.0084", clueLanguage: "de", kind: "hint", answer: "OLIVE", fragment: "gedämpfter gelbgrüner Farbton" },
  { id: "legacy.sv.0396", clueLanguage: "en", kind: "vagueHint", answer: "ISLAND", fragment: "glacier ice meets heat" },
  { id: "extension.fr.sv.0096", clueLanguage: "de", kind: "hint", answer: "BONBONS", fragment: "Leckereien aus Zucker" },
  { id: "extension.fr.sv.0106", clueLanguage: "en", kind: "vagueHint", answer: "RAISIN", fragment: "fresh from a bunch" },
  { id: "shared.school.legacy.sv.0273.de", clueLanguage: "fr", kind: "hint", answer: "PAUSE", fragment: "entre deux cours" },
  { id: "shared.next.0396.de", clueLanguage: "en", kind: "vagueHint", answer: "ISLAND", fragment: "glacier ice meets heat" },
] as const;

const answerLeaked = (clue: string, answer: string): boolean => {
  const normalize = (s: string) => s.normalize("NFC").replace(/[’‘ʼ＇]/gu, "'");
  const quoted = normalize(answer).trim()
    .replace(/[.*+?^{}$()|[\]\\]/g, "\\$&")
    .replace(/\s+/g, "\\s+");
  return new RegExp("(?:^|[^\\p{L}\\p{N}])" + quoted + "(?=$|[^\\p{L}\\p{N}])", "iu")
    .test(normalize(clue));
};

describe("ordinary multilingual clues in the built, playable bank", () => {
  for (const row of repairedPaths) {
    it(row.id + " resolves the repaired " + row.clueLanguage + " clue", () => {
      const candidates = publishedCatalog.entries.filter(e => e.entryId === row.id);
      expect(candidates).toHaveLength(1);
      const entry = candidates[0];
      expect(entry.reviewStatus).toBe("published");
      expect(entry.acceptedAnswers).toContain(row.answer);
      const resolved = exerciseHint(publishedCatalog, entry, row.clueLanguage);
      expect(resolved).not.toBeNull();
      const text = resolved?.[row.kind] ?? "";
      expect(text).toContain(row.fragment);
      for (const accepted of entry.acceptedAnswers) {
        if ([...accepted].filter(c => /[\p{L}\p{N}]/u.test(c)).length < 5) continue;
        expect(answerLeaked(text, accepted)).toBe(false);
      }
    });
  }

  it("keeps cross-language answers out of the five repaired concepts' available clues", () => {
    const concepts = new Set([
      "legacy.sv.0084", "legacy.sv.0096", "legacy.sv.0106",
      "legacy.sv.0273", "geo.country.IS",
    ]);
    const languages = Object.keys(publishedCatalog.languageVariants) as ContentLanguage[];
    const entries = publishedCatalog.entries.filter(e =>
      concepts.has(e.conceptId) && e.reviewStatus === "published" &&
      !e.supportClueKey && !e.clueTemplate
    );
    expect(entries.length).toBeGreaterThanOrEqual(40);
    let availableLookups = 0;
    for (const entry of entries) {
      for (const language of languages) {
        const pair = exerciseHint(publishedCatalog, entry, language);
        if (!pair) continue; // Some source/language pairs are intentionally unavailable.
        availableLookups++;
        for (const kind of ["hint", "vagueHint"] as const) {
          for (const accepted of entry.acceptedAnswers) {
            if ([...accepted].filter(c => /[\p{L}\p{N}]/u.test(c)).length < 5) continue;
            expect(answerLeaked(pair[kind] ?? "", accepted), entry.entryId + " / " + language + " / " + kind)
              .toBe(false);
          }
        }
      }
    }
    expect(availableLookups).toBeGreaterThanOrEqual(400);
  });
});
