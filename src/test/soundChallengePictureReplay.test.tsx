import { challengeReplayName, challengeAudioStatus } from "./soundChallengeUiTestSupport";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { soundChallengePictureLabel, soundChallengeVoiceCopy } from "../content/soundChallengeVoiceCopy";
import { isAudioMuted } from "../utils/audioMute";
import { cancelSpeech, speakText } from "../utils/speechHelper";
import type { ContentLanguage } from "../content/validation";
import type { SpeechResult } from "../utils/speechHelper";

vi.mock("../components/FlowerDisplay", () => ({ default: () => null }));
vi.mock("../utils/audioMute", () => ({ isAudioMuted: vi.fn(() => false) }));
vi.mock("../utils/speechHelper", () => ({
  cancelSpeech: vi.fn(),
  speakText: vi.fn(),
}));

const languages: ContentLanguage[] = [
  "sv", "en", "fi", "nb", "da", "de", "es", "fr", "sr", "zh-Hans", "ja", "ko",
];
const modes = ["oddOnset", "removePart"] as const;

beforeEach(() => {
  vi.mocked(speakText).mockReset();
  vi.mocked(speakText).mockResolvedValue("spoken");
  vi.mocked(cancelSpeech).mockReset();
  vi.mocked(isAudioMuted).mockReturnValue(false);
});
afterEach(() => cleanup());

describe("Bornholmslek: on-demand challenge picture replay", () => {
  for (const language of languages) for (const mode of modes) {
    it(`${language}/${mode}: reports an unavailable picture voice in the local language`, async () => {
      const { getByRole, queryByText } = render(
        <SwedishSoundPlay language={language} trainingMode={mode} />
      );
      await act(async () => { await Promise.resolve(); });
      vi.mocked(speakText).mockClear();
      vi.mocked(speakText).mockResolvedValueOnce("unavailable");
      fireEvent.click(getByRole("button", {
        name: soundChallengePictureLabel(language, 0, "playPicture"),
      }));
      await waitFor(() =>
        expect(queryByText(challengeAudioStatus(language, mode, soundChallengeVoiceCopy[language].failed))).not.toBeNull()
      );
      expect(speakText).toHaveBeenCalledTimes(1);
      expect(speakText).toHaveBeenCalledWith(expect.any(String), language, {
        exerciseId: expect.stringMatching(/^sound-play:/),
      });
    });
    it(`${language}/${mode}: rejects picture speech while muted and explains why`, () => {
      const { getByRole, queryByText } = render(
        <SwedishSoundPlay language={language} trainingMode={mode} muted />
      );
      fireEvent.click(getByRole("button", {
        name: soundChallengePictureLabel(language, 0, "playPicture"),
      }));
      expect(queryByText(challengeAudioStatus(language, mode, soundChallengeVoiceCopy[language].muted))).not.toBeNull();
      expect(speakText).not.toHaveBeenCalled();
    });
  }

  it("ignores an old picture-voice failure after the learner presses Next", async () => {
    let resolveSpeech!: (value: SpeechResult) => void;
    const { getByRole, queryByText, container } = render(
      <SwedishSoundPlay language="sv" trainingMode="oddOnset" />
    );
    await act(async () => { await Promise.resolve(); });
    vi.mocked(speakText).mockClear();
    vi.mocked(speakText).mockImplementationOnce(
      () => new Promise<SpeechResult>(resolve => { resolveSpeech = resolve; })
    );
    const taskBefore = container.querySelector("[data-sound-play]")?.getAttribute("data-current-oral-task-id");
    fireEvent.click(getByRole("button", {
      name: soundChallengePictureLabel("sv", 0, "playPicture"),
    }));
    expect(speakText).toHaveBeenCalledTimes(1);
    expect(taskBefore).toBeTruthy();
    fireEvent.click(getByRole("button", { name: /^Nästa$/ }));
    expect(container.querySelector("[data-sound-play]")?.getAttribute("data-current-oral-task-id")).not.toBe(taskBefore);
    await act(async () => {
      resolveSpeech("error");
      await Promise.resolve();
    });
    expect(queryByText(challengeAudioStatus("sv", "oddOnset", soundChallengeVoiceCopy.sv.failed))).toBeNull();
  });

  it("respects the shared global mute state for picture replay", () => {
    vi.mocked(isAudioMuted).mockReturnValue(true);
    const { getByRole, queryByText } = render(
      <SwedishSoundPlay language="sv" trainingMode="removePart" />
    );
    fireEvent.click(getByRole("button", {
      name: soundChallengePictureLabel("sv", 0, "playPicture"),
    }));
    expect(queryByText(challengeAudioStatus("sv", "removePart", soundChallengeVoiceCopy.sv.muted))).not.toBeNull();
    expect(speakText).not.toHaveBeenCalled();
  });
});
