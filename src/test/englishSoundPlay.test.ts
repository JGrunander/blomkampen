import { expect, it } from "vitest";
import { englishModes, englishPictures, englishRounds } from "../content/englishSoundPlay";

it("plays every English picture with a unique round and one illustrated answer", () => {
  const rounds = englishRounds("all");
  expect(new Set(rounds.map(round => JSON.stringify(round))).size).toBe(2618);
  expect(rounds).toHaveLength(2618);
  expect(new Set(rounds.map(([, answer]) => answer))).toEqual(new Set(Object.keys(englishPictures)));
  expect(Object.keys(englishPictures)).toHaveLength(1300);
  const filtered = englishModes.filter(mode => mode.value !== "all").flatMap(mode => englishRounds(mode.value));
  expect(new Set(filtered.map(round => JSON.stringify(round)))).toEqual(new Set(rounds.map(round => JSON.stringify(round))));
  for (const [, answer, options] of rounds) {
    expect(options).toHaveLength(3);
    expect(options).toContain(answer);
    expect(options.every(word => Boolean(englishPictures[word]))).toBe(true);
    expect(new Set(options.map(word => englishPictures[word])).size).toBe(3);
  }
});

it("names each answer in the requested position", () => {
  for (const [position, mode] of (["first", "middle", "last"] as const).entries()) {
    for (const [question, answer] of englishRounds(mode)) {
      expect(question.split("? ")[1].slice(0, -1).split(". ")[position]).toBe(answer);
    }
  }
});
