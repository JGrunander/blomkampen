import { describe, expect, it } from "vitest";
import { soundChallengeVoiceCopy, soundChallengePictureLabel } from "../content/soundChallengeVoiceCopy";
import type { ContentLanguage } from "../content/validation";

const locales: ContentLanguage[] = ["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"];

describe("Bornholmslek voice controls in the two oral challenges", () => {
  it("has a brief button and a descriptive accessible label in every language", () => {
    expect(Object.keys(soundChallengeVoiceCopy).sort()).toEqual([...locales].sort());
    for (const locale of locales) {
      const { button, prompt, picture, playPicture, retry, muted, failed } = soundChallengeVoiceCopy[locale];
      expect(muted).toContain(button);
      expect(failed).toContain(button);
      expect(picture).toBeTruthy();
      expect(playPicture).toBeTruthy();
      expect(retry).toBeTruthy();
      for (let index = 0; index < 3; index++) {
        expect(soundChallengePictureLabel(locale, index, "picture")).toBe(`${picture} ${index + 1}`);
        expect(soundChallengePictureLabel(locale, index, "playPicture")).toBe(`${playPicture} ${index + 1}`);
      }
      expect(button.length).toBeGreaterThan(0);
      expect(button.length).toBeLessThan(20);
      expect(prompt.length).toBeGreaterThan(button.length);
      if (locale !== "sv") expect(prompt).not.toBe("Hör orden och frågan");
    }
  });
  it("uses numbered, answer-neutral picture controls", () => {
    for (const locale of locales) {
      expect(soundChallengePictureLabel(locale, 0, "picture")).toContain("1");
      expect(() => soundChallengePictureLabel(locale, -1, "picture")).toThrow(RangeError);
      expect(() => soundChallengePictureLabel(locale, 3, "playPicture")).toThrow(RangeError);
    }
    expect(soundChallengeVoiceCopy.ko.retry).toBe("다시 해 보세요");
    expect(soundChallengeVoiceCopy.da.picture).toBe("Billede");
    expect(soundChallengeVoiceCopy.sr.playPicture).toBe("Послушај слику");
  });
  it("does not fall back to Swedish in four previously affected languages", () => {
    expect(soundChallengeVoiceCopy.da).toMatchObject({ button: "Hør", prompt: "Hør ordene og spørgsmålet" });
    expect(soundChallengeVoiceCopy.de).toMatchObject({ button: "Hören", prompt: "Wörter und Frage anhören" });
    expect(soundChallengeVoiceCopy.sr).toMatchObject({ button: "Слушај", prompt: "Послушај речи и питање" });
    expect(soundChallengeVoiceCopy.ko).toMatchObject({ button: "듣기", prompt: "낱말과 질문 듣기" });
  });
});
