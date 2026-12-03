import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
type OrdinaryClueEntry = {
  entryId: string;
  acceptedAnswers: string[];
  reviewStatus: string;
  vagueHint?: string;
  hintTranslations?: Record<string, { vagueHint?: string }>;
};

// The Swedish word and English peer share a Swedish clue used by the ordinary game.
// Read the canonical shard without creating a multi-megabyte inferred TS union type.
const entries = JSON.parse(readFileSync("src/content/catalog/entries-00.json", "utf8")) as OrdinaryClueEntry[];
const swedish = entries.find(entry => entry.entryId === "legacy.sv.0221");
const english = entries.find(entry => entry.entryId === "legacy.en.0221");

describe("ordinary DRUM/TRUMMA clue source consistency", () => {
  it("uses the correct instrument term rather than logs in both Swedish clue paths", () => {
    expect(swedish?.acceptedAnswers[0]).toBe("TRUMMA");
    expect(english?.acceptedAnswers[0]).toBe("DRUM");
    const native = swedish?.vagueHint;
    const translated = english?.hintTranslations?.sv?.vagueHint;
    expect(native).toBeTruthy();
    expect(translated).toBe(native);
    expect(native).toMatch(/trumpinnar/i);
    expect(native).not.toMatch(/stockar/i);
    expect(swedish?.reviewStatus).toBe("published");
    expect(english?.reviewStatus).toBe("published");
  });

  it("keeps the exported Swedish wordlist in sync with its canonical source", () => {
    const markdown = readFileSync("public/docs/ORDLISTA_SVENSKA.md", "utf8");
    const row = markdown.split(/\r?\n/u).find(line => line.startsWith("| TRUMMA |"));
    expect(row).toBeDefined();
    expect(row).toContain(swedish?.vagueHint);
    expect(row).not.toMatch(/stockar/i);
  });
});
