import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { publishedCatalog } from "@/content/runtime";
import { exerciseHint } from "@/content/exercises";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const hasExactAnswer = (text: string, answer: string) =>
  new RegExp(`(?:^|[^\\p{L}\\p{N}])${answer}(?=$|[^\\p{L}\\p{N}])`, "iu").test(text);

describe("French grammar clues never reveal the exact playable answer", () => {
  it("removes ÉCRIT from the spoken/visible French vague clue via the established Danish-57 build repair", () => {
    const source = read("content/source/danish-57.json");
    const repair = source.incomingClues.find((p: { entryId: string }) => p.entryId === "practice.fr.past-ecrire");
    expect(repair).toBeDefined();
    expect(repair.originalVagueHint).toContain("déjà écrit");
    expect(repair.correctedVagueHint).toContain("l'auxiliaire déjà présent");
    expect(repair.replacedContext).toContain("déjà écrit");
    const entry = publishedCatalog.entries.find(e => e.entryId === "practice.fr.past-ecrire");
    expect(entry?.acceptedAnswers).toContain("ÉCRIT");
    expect(entry).toBeDefined();
    const pair = exerciseHint(publishedCatalog, entry!, "fr");
    expect(pair?.vagueHint).toContain("l'auxiliaire déjà présent");
    expect(hasExactAnswer(pair!.vagueHint, "écrit")).toBe(false);
    expect(hasExactAnswer(entry!.vagueHint ?? "", "écrit")).toBe(false);
    expect(pair?.hint).toContain("(écrire)");
  });

  it("removes PERSONNE from direct and vague French clues in both reviewed runtime and source data", () => {
    const id = "wordclass.expansion.20261103.03.fr.nobody";
    const key = "expansion.pronoun02.nobody";
    const entry = publishedCatalog.entries.find(e => e.entryId === id);
    expect(entry?.acceptedAnswers).toContain("PERSONNE");
    expect(entry?.exercisePrompt).toContain("Il ne reste ___");
    const runtime = exerciseHint(publishedCatalog, entry!, "fr");
    expect(runtime).toBeTruthy();
    for (const text of [runtime!.hint, runtime!.vagueHint, entry!.hint, entry!.vagueHint ?? ""]) {
      expect(hasExactAnswer(text, "personne")).toBe(false);
      expect(text).toContain("Il ne reste ___");
    }
    expect(runtime!.hint).not.toBe(runtime!.vagueHint);
    expect(runtime!.vagueHint).toContain("classe est vide");
    const foundation = read("src/content/reviews/grammar-foundation.json");
    const source = read("content/source/pronouns-02-2026-11-03.json");
    const exerciseSource = read("content/source/pronouns-03-2026-11-03.json").entries
      .find((e: { entryId: string }) => e.entryId === id);
    const canonical = read("src/content/catalog/meta.json").entryShards.flatMap((file: string) => read("src/content/catalog/" + file))
      .find((e: { entryId: string }) => e.entryId === id);
    for (const pair of [foundation.clueSets[key].fr, source.clueSets[key].fr]) {
      expect(hasExactAnswer(pair.hint, "personne")).toBe(false);
      expect(hasExactAnswer(pair.vagueHint, "personne")).toBe(false);
    }
    for (const e of [exerciseSource, canonical]) {
      expect(e.acceptedAnswers).toContain("PERSONNE");
      expect(e.exercisePrompt).toContain("Il ne reste ___");
      expect(hasExactAnswer(e.hint, "personne")).toBe(false);
      expect(hasExactAnswer(e.vagueHint, "personne")).toBe(false);
    }
  });

  it("preserves the independently repaired AVONS clue in the existing pipeline", () => {
    const entry = publishedCatalog.entries.find(e => e.entryId === "practice.fr.present-avoir");
    expect(entry).toBeDefined();
    const vague = exerciseHint(publishedCatalog, entry!, "fr")?.vagueHint ?? "";
    expect(vague).toContain("Le repas n'est pas encore servi");
    expect(hasExactAnswer(vague, "avons")).toBe(false);
  });
});
