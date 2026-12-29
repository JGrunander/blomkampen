import { expect, it } from "vitest";
import { expressionAnswerLanguage, commonExpressions, expressionGroups, expressionRounds, mayBeTogether } from "@/content/commonExpressions";
import { playableSoundRounds } from "@/content/playableSoundRounds";

it("has thirty phrases of its own, each in both languages and in one group", () => {
  expect(commonExpressions).toHaveLength(30);
  for (const key of ["id", "sv", "en"] as const) expect(new Set(commonExpressions.map(phrase => phrase[key])).size).toBe(30);
  for (const phrase of commonExpressions) expect(expressionGroups.some(group => group.id === phrase.group)).toBe(true);
});

it("asks every phrase once with three choices that cannot be mistaken for each other", () => {
  for (const group of [undefined, ...expressionGroups.map(item => item.id)]) for (let run = 0; run < 20; run++) {
    const rounds = expressionRounds(group);
    expect(new Set(rounds.map(round => round.answer.id)).size).toBe(rounds.length);
    for (const { answer, choices } of rounds) {
      expect(choices).toHaveLength(3);
      expect(choices).toContain(answer);
      for (const a of choices) for (const b of choices) if (a !== b) expect(mayBeTogether(a.id, b.id), a.id + " " + b.id).toBe(true);
    }
  }
});

it("does not repeat the last phrase when the deck starts again", () => {
  for (const last of commonExpressions) for (let run = 0; run < 5; run++) expect(expressionRounds(last.group, last.id)[0].answer.id).not.toBe(last.id);
});

it("never comes in the mixed exercises or in the course", () => {
  const phrases = new Set(commonExpressions.flatMap(phrase => [phrase.sv, phrase.en]));
  for (const language of ["sv", "en"] as const) for (const mode of ["all", "course"] as const) {
    for (const round of playableSoundRounds(language, mode)) expect(phrases.has(round[1])).toBe(false);
  }
});

it("explains a phrase in another language than its own, whatever is chosen", () => {
  expect(expressionAnswerLanguage("en")).toBe("sv");
  expect(expressionAnswerLanguage("sv")).toBe("en");
  expect(expressionAnswerLanguage("en", "sv")).toBe("sv");
  expect(expressionAnswerLanguage("sv", "sv")).toBe("en");
  expect(expressionAnswerLanguage("sv", "fi")).toBe("en");
});
