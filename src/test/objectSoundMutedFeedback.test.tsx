import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { objectSoundCopy } from "../content/objectSoundPlay";
import { isAudioMuted } from "../utils/audioMute";
import { speakText } from "../utils/speechHelper";
import type { ContentLanguage } from "../content/validation";

vi.mock("../components/FlowerDisplay", () => ({ default: () => null }));
vi.mock("../utils/audioMute", () => ({ isAudioMuted: vi.fn(() => false) }));
vi.mock("../utils/speechHelper", () => ({ cancelSpeech: vi.fn(), speakText: vi.fn() }));

const locales: ContentLanguage[] = ["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"];
beforeEach(() => { vi.mocked(isAudioMuted).mockReturnValue(false); vi.mocked(speakText).mockReset(); });
afterEach(() => cleanup());

function clickFirstObjectPicture(container: ReturnType<typeof render>) {
  const replay = container.getAllByRole("button").find(
    button => (button.getAttribute("aria-label") ?? "").includes(":")
  );
  if (!replay) throw new Error("No accessible environmental picture replay control");
  fireEvent.click(replay);
}

describe("Bornholmslek: explicit feedback for muted environmental picture replay", () => {
  for (const language of locales) {
    it(`${language}: gives its own mute message instead of a silent no-op`, () => {
      const result = render(<SwedishSoundPlay language={language} trainingMode="listen" muted />);
      clickFirstObjectPicture(result);
      expect(result.queryByText(objectSoundCopy[language].muted)).not.toBeNull();
      expect(speakText).not.toHaveBeenCalled();
    });
  }
  it("also reports global audio mute in Swedish while leaving the clip unplayed", () => {
    vi.mocked(isAudioMuted).mockReturnValue(true);
    const result = render(<SwedishSoundPlay language="sv" trainingMode="listen" />);
    clickFirstObjectPicture(result);
    expect(result.queryByText(objectSoundCopy.sv.muted)).not.toBeNull();
    expect(speakText).not.toHaveBeenCalled();
  });
});
