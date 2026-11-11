import { describe, expect, it } from "vitest";
import { soundPlayWords, soundPlayPictures, soundPlayRounds } from "../content/swedishSoundPlayWords";

describe("Bornholmslek listening bank", () => {
  it("preserves 300 sound words and plays every one of the 1,300 pictures", () => {
    expect(soundPlayWords).toHaveLength(300);
    expect(new Set(soundPlayWords.map(([word]) => word)).size).toBe(300);
    expect(new Set(soundPlayRounds.map(([, answer]) => answer))).toEqual(new Set(Object.keys(soundPlayPictures)));
    expect(Object.keys(soundPlayPictures)).toHaveLength(1300);
    expect(soundPlayRounds).toHaveLength(2618);
  });

  it("names the correct picture second in every distinct middle question", () => {
    const middle = soundPlayRounds.filter(([question]) => question.startsWith("Vilken bild nämns i mitten?"));
    expect(new Set(middle.map(([question]) => question)).size).toBe(1309);
    for (const [question, answer] of middle) {
      expect(question.split("? ")[1].split(". ")[1].toLocaleLowerCase("sv")).toBe(answer.toLocaleLowerCase("sv"));
    }
  });

  it("has one answer among three distinct, illustrated options in every round", () => {
    for (const [question, answer, options] of soundPlayRounds) {
      expect(question).not.toMatch(/undefined|null|\|/u);
      expect(options).toHaveLength(3);
      expect(new Set(options).size).toBe(3);
      expect(options.filter((word) => word === answer)).toHaveLength(1);
      for (const word of options) expect(soundPlayPictures[word]).toBeTruthy();
    }
  });

  it("joins every authored syllable or compound sequence into its exact word", () => {
    for (const [word, , parts] of soundPlayWords) {
      if (parts) expect(parts.split("|").join("")).toBe(word.split(" ").join(""));
    }
  });

  it("uses reviewed Swedish sound distinctions and a short-vowel rhyme for mun", () => {
    const questionFor = (answer: string) => soundPlayRounds.slice(9).find((round) => round[1] === answer)?.[0];
    expect(questionFor("ljus")).toContain("ljung");
    expect(questionFor("get")).toContain("ge?");
    expect(questionFor("skepp")).toContain("sjö");
    expect(questionFor("mun")).toBe("Vad rimmar på tunn?");
    expect(questionFor("löv")).toContain("lampa");
  });
});
