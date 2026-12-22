import { challengeReplayName, challengeAudioStatus } from "./soundChallengeUiTestSupport";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { soundChallengeVoiceCopy } from "../content/soundChallengeVoiceCopy";
import { isAudioMuted } from "../utils/audioMute";
import { cancelSpeech, speakText, type SpeechResult } from "../utils/speechHelper";
import type { ContentLanguage } from "../content/validation";

vi.mock("../components/FlowerDisplay", () => ({ default: () => null }));
vi.mock("../utils/audioMute", () => ({ isAudioMuted: vi.fn(() => false) }));
vi.mock("../utils/speechHelper", () => ({
  cancelSpeech: vi.fn(),
  speakText: vi.fn(),
}));

const locales: ContentLanguage[] = [
  "sv", "en", "fi", "nb", "da", "de", "es", "fr",
  "sr", "zh-Hans", "ja", "ko",
];
const challenges = ["oddOnset", "removePart"] as const;

beforeEach(() => {
  vi.mocked(speakText).mockReset();
  vi.mocked(speakText).mockResolvedValue("spoken");
  vi.mocked(cancelSpeech).mockReset();
  vi.mocked(isAudioMuted).mockReturnValue(false);
});
afterEach(() => cleanup());

describe("Bornholmslek: a late question-voice result must not outlive mute", () => {
  for (const language of locales) for (const trainingMode of challenges) {
    it(`${language}/${trainingMode}: ignores a late unavailable voice after global mute without an event`, async () => {
      let finish!: (result: SpeechResult) => void;
      const { getByRole, queryByText } = render(
        <SwedishSoundPlay language={language} trainingMode={trainingMode} />
      );
      await act(async () => { await Promise.resolve(); });
      vi.mocked(speakText).mockClear();
      vi.mocked(speakText).mockImplementationOnce(() =>
        new Promise<SpeechResult>(resolve => { finish = resolve; })
      );
      fireEvent.click(getByRole("button", { name: challengeReplayName(language, trainingMode) }));
      expect(speakText).toHaveBeenCalledTimes(1);
      expect(speakText).toHaveBeenCalledWith(expect.any(String), language, {
        exerciseId: expect.stringMatching(/^sound-play:/),
      });
      // The shared mute flag can change before the custom event reaches this component.
      vi.mocked(isAudioMuted).mockReturnValue(true);
      await act(async () => { finish("unavailable"); await Promise.resolve(); });
      expect(queryByText(challengeAudioStatus(language, trainingMode, soundChallengeVoiceCopy[language].failed))).toBeNull();
    });

    it(`${language}/${trainingMode}: ignores a late rejected voice after global mute without an event`, async () => {
      let fail!: (reason?: unknown) => void;
      const { getByRole, queryByText } = render(
        <SwedishSoundPlay language={language} trainingMode={trainingMode} />
      );
      await act(async () => { await Promise.resolve(); });
      vi.mocked(speakText).mockClear();
      vi.mocked(speakText).mockImplementationOnce(() =>
        new Promise<SpeechResult>((_resolve, reject) => { fail = reject; })
      );
      fireEvent.click(getByRole("button", { name: challengeReplayName(language, trainingMode) }));
      expect(speakText).toHaveBeenCalledTimes(1);
      vi.mocked(isAudioMuted).mockReturnValue(true);
      await act(async () => { fail(new Error("Voice became unavailable")); await Promise.resolve(); });
      expect(queryByText(challengeAudioStatus(language, trainingMode, soundChallengeVoiceCopy[language].failed))).toBeNull();
    });
  }

  it("clears an obsolete voice-error message when the shared mute event arrives", async () => {
    const { getByRole, queryByText } = render(
      <SwedishSoundPlay language="sv" trainingMode="oddOnset" />
    );
    await act(async () => { await Promise.resolve(); });
    vi.mocked(speakText).mockClear();
    vi.mocked(speakText).mockResolvedValueOnce("unavailable");
    fireEvent.click(getByRole("button", { name: challengeReplayName("sv", "oddOnset") }));
    await waitFor(() => expect(queryByText(challengeAudioStatus("sv", "oddOnset", soundChallengeVoiceCopy.sv.failed))).not.toBeNull());
    vi.mocked(isAudioMuted).mockReturnValue(true);
    act(() => { window.dispatchEvent(new Event("blomkampen:audio-muted")); });
    expect(queryByText(challengeAudioStatus("sv", "oddOnset", soundChallengeVoiceCopy.sv.failed))).toBeNull();
  });

  it("keeps the helpful muted instruction on an explicit replay request", () => {
    vi.mocked(isAudioMuted).mockReturnValue(true);
    const { getByRole, queryByText } = render(
      <SwedishSoundPlay language="sv" trainingMode="removePart" />
    );
    fireEvent.click(getByRole("button", { name: challengeReplayName("sv", "removePart") }));
    expect(queryByText(challengeAudioStatus("sv", "removePart", soundChallengeVoiceCopy.sv.muted))).not.toBeNull();
    expect(speakText).not.toHaveBeenCalled();
  });
});
