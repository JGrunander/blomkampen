import { describe, expect, it } from "vitest";
import { soundPracticeDescription } from "../components/SoundPlayModePicker";
import type { ContentLanguage } from "../content/validation";

const locales: ContentLanguage[] = ["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"];

describe("Bornholmslek oral challenge picker descriptions", () => {
  it.each(locales)("%s describes both spoken skills", language => {
    const different = soundPracticeDescription(language, "oddOnset");
    const remaining = soundPracticeDescription(language, "removePart");
    expect(different.length).toBeGreaterThan(15);
    // Swedish/English intentionally use the short question already shown in play.
    if (language === "sv") expect(remaining).toBe("Vad blir kvar?");
    else if (language === "en") expect(remaining).toBe("What is left?");
    else expect(remaining.length).toBeGreaterThan(15);
    if (language !== "sv") {
      expect(different).not.toContain("Svårare första-ljud");
      expect(remaining).not.toContain("Lyssna, ta bort");
    }
  });

  it("explains the Spanish listening progression without a Swedish fallback", () => {
    for (const mode of ["course","all","listen","rhyme","sentence","syllables","blend","onset","oddOnset","removePart","memory","first","middle","last"] as const) {
      expect(soundPracticeDescription("es", mode)).toBeTruthy();
    }
    expect(soundPracticeDescription("es", "oddOnset")).toContain("tres palabras");
    expect(soundPracticeDescription("es", "removePart")).toContain("palabra compuesta");
  });

  it("describes the actual harder sound task and spoken compound deletion in German and Serbian", () => {
    expect(soundPracticeDescription("de", "oddOnset")).toContain("drei Wörter");
    expect(soundPracticeDescription("de", "removePart")).toContain("zusammengesetzte");
    expect(soundPracticeDescription("sr", "oddOnset")).toContain("три речи");
    expect(soundPracticeDescription("sr", "removePart")).toContain("сложену реч");
  });
});
