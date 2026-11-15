import { describe, expect, it } from "vitest";
import { soundChallengeVoiceCopy } from "../content/soundChallengeVoiceCopy";
import type { ContentLanguage } from "../content/validation";

const locales: ContentLanguage[] = ["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"];

describe("Bornholmslek voice controls in the two oral challenges", () => {
  it("has a brief button and a descriptive accessible label in every language", () => {
    expect(Object.keys(soundChallengeVoiceCopy).sort()).toEqual([...locales].sort());
    for (const locale of locales) {
      const { button, prompt } = soundChallengeVoiceCopy[locale];
      expect(button.length).toBeGreaterThan(0);
      expect(button.length).toBeLessThan(20);
      expect(prompt.length).toBeGreaterThan(button.length);
      if (locale !== "sv") expect(prompt).not.toBe("Hör orden och frågan");
    }
  });
  it("does not fall back to Swedish in four previously affected languages", () => {
    expect(soundChallengeVoiceCopy.da).toEqual({ button: "Hør", prompt: "Hør ordene og spørgsmålet" });
    expect(soundChallengeVoiceCopy.de).toEqual({ button: "Hören", prompt: "Wörter und Frage anhören" });
    expect(soundChallengeVoiceCopy.sr).toEqual({ button: "Слушај", prompt: "Послушај речи и питање" });
    expect(soundChallengeVoiceCopy.ko).toEqual({ button: "듣기", prompt: "낱말과 질문 듣기" });
  });
});
