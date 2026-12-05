import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { objectSoundCopy } from "../content/objectSoundPlay";
import { isAudioMuted } from "../utils/audioMute";
import { speakText } from "../utils/speechHelper";
import type { ContentLanguage } from "../content/validation";
import { exactAudioStatus, expectedReplayAudioStatus, objectPictureReplayButton } from "./soundChallengeUiTestSupport";

vi.mock("../components/FlowerDisplay", () => ({ default: () => null }));
vi.mock("../utils/audioMute", () => ({ isAudioMuted: vi.fn(() => false) }));
vi.mock("../utils/speechHelper", () => ({ cancelSpeech: vi.fn(), speakText: vi.fn() }));

const locales: ContentLanguage[] = ["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"];
const playClip = vi.fn();
const createClip = vi.fn();
beforeEach(() => {
  vi.mocked(isAudioMuted).mockReturnValue(false);
  vi.mocked(speakText).mockReset();
  playClip.mockClear(); createClip.mockClear();
  vi.stubGlobal("Audio", class { constructor() { createClip(); } play = playClip; pause = vi.fn(); });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function clickFirstObjectPicture(container: ReturnType<typeof render>) {
  fireEvent.click(objectPictureReplayButton(container.getAllByRole("button")));
}

describe("Bornholmslek: explicit feedback for muted environmental picture replay", () => {
  for (const language of locales) {
    it(`${language}: gives its own mute message instead of a silent no-op`, () => {
      const result = render(<SwedishSoundPlay language={language} trainingMode="listen" muted />);
      clickFirstObjectPicture(result);
      expect(exactAudioStatus(result.queryAllByRole("status"), expectedReplayAudioStatus(objectSoundCopy[language].muted, objectSoundCopy[language].play))).not.toBeNull();
      expect(createClip).not.toHaveBeenCalled();
      expect(playClip).not.toHaveBeenCalled();
      expect(speakText).not.toHaveBeenCalled();
    });
  }
  it("also reports global audio mute in Swedish while leaving the clip unplayed", () => {
    vi.mocked(isAudioMuted).mockReturnValue(true);
    const result = render(<SwedishSoundPlay language="sv" trainingMode="listen" />);
    clickFirstObjectPicture(result);
    expect(exactAudioStatus(result.queryAllByRole("status"), expectedReplayAudioStatus(objectSoundCopy.sv.muted, objectSoundCopy.sv.play))).not.toBeNull();
    expect(createClip).not.toHaveBeenCalled();
    expect(playClip).not.toHaveBeenCalled();
    expect(speakText).not.toHaveBeenCalled();
  });
});
