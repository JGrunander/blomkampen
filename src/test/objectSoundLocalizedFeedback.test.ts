import { describe, expect, it } from "vitest";
import { objectSoundCopy } from "../content/objectSoundPlay";

// Bornholmslek's object-sound feedback is a visible accessibility and
// comprehension fallback when audio is muted or playback fails. This test
// checks UI strings only; it does not approve TTS, language phonology,
// native-speaker phrasing or real device playback.
describe("localized Bornholmslek object-sound feedback", () => {
  // Every shipped content language must reference the actual playback action
  // in both failure states, not only the three locales corrected below.
  it.each(Object.entries(objectSoundCopy))(
    "%s names its playback control in both recoverable states",
    (language, labels) => {
      expect(language.length).toBeGreaterThan(0);
      expect(labels.play.trim().length).toBeGreaterThan(0);
      expect(labels.error).toContain(labels.play);
      expect(labels.muted).toContain(labels.play);
      expect(labels.error).not.toBe(labels.muted);
      expect(labels.question.trim().length).toBeGreaterThan(0);
    },
  );

  it("uses a single sound noun in Simplified Chinese playback errors", () => {
    const feedback = objectSoundCopy["zh-Hans"];
    expect(feedback.error).toBe("声音无法播放。请再次点击“听声音”。");
    expect(feedback.muted).toBe("声音已关闭。请开启声音后再次点击“听声音”。");
    expect(feedback.error).not.toContain("声音声音");
  });

  it("uses grammatical Japanese failure copy without repeating the action", () => {
    const feedback = objectSoundCopy.ja;
    expect(feedback.error).toBe("音声を再生できませんでした。もう一度「音を聞く」を押してください。");
    expect(feedback.error).not.toContain("音を音を聞く");
    expect(feedback.muted).toContain("「音を聞く」");
  });

  it("uses Korean object-marking particle after the quoted button label", () => {
    const feedback = objectSoundCopy.ko;
    expect(feedback.error).toBe("소리를 재생할 수 없어요. ‘소리 듣기’를 다시 눌러 주세요.");
    expect(feedback.muted).toBe("소리가 꺼져 있어요. 소리를 켠 뒤 ‘소리 듣기’를 다시 눌러 주세요.");
    expect(feedback.error + feedback.muted).not.toContain("듣기을");
  });
});
