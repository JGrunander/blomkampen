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
  vi.mocked(cancelSpeech).mockReset();
  vi.mocked(isAudioMuted).mockReturnValue(false);
});
afterEach(() => cleanup());

describe("Bornholmslek: a late question-voice result must not outlive mute", () => {
  for (const language of locales) for (const trainingMode of challenges) {
    it(`${language}/${trainingMode}: ignores a late unavailable voice after global mute without an event`, async () => {
      let finish!: (result: SpeechResult) => void;
      vi.mocked(speakText).mockImplementation(() =>
        new Promise<SpeechResult>(resolve => { finish = resolve; })
      );
      const { getByRole, queryByText } = render(
        <SwedishSoundPlay language={language} trainingMode={trainingMode} />
      );
      fireEvent.click(getByRole("button", { name: soundChallengeVoiceCopy[language].prompt }));
      expect(speakText).toHaveBeenCalledWith(expect.any(String), language);
      // The shared mute flag can change before the custom event reaches this component.
      vi.mocked(isAudioMuted).mockReturnValue(true);
      await act(async () => { finish("unavailable"); await Promise.resolve(); });
      expect(queryByText(soundChallengeVoiceCopy[language].failed)).toBeNull();
    });

    it(`${language}/${trainingMode}: ignores a late rejected voice after global mute without an event`, async () => {
      let fail!: (reason?: unknown) => void;
      vi.mocked(speakText).mockImplementation(() =>
        new Promise<SpeechResult>((_resolve, reject) => { fail = reject; })
      );
      const { getByRole, queryByText } = render(
        <SwedishSoundPlay language={language} trainingMode={trainingMode} />
      );
      fireEvent.click(getByRole("button", { name: soundChallengeVoiceCopy[language].prompt }));
      vi.mocked(isAudioMuted).mockReturnValue(true);
      await act(async () => { fail(new Error("Voice became unavailable")); await Promise.resolve(); });
      expect(queryByText(soundChallengeVoiceCopy[language].failed)).toBeNull();
    });
  }

  it("clears an obsolete voice-error message when the shared mute event arrives", async () => {
    vi.mocked(speakText).mockResolvedValue("unavailable");
    const { getByRole, queryByText } = render(
      <SwedishSoundPlay language="sv" trainingMode="oddOnset" />
    );
    fireEvent.click(getByRole("button", { name: soundChallengeVoiceCopy.sv.prompt }));
    await waitFor(() => expect(queryByText(soundChallengeVoiceCopy.sv.failed)).not.toBeNull());
    vi.mocked(isAudioMuted).mockReturnValue(true);
    act(() => { window.dispatchEvent(new Event("blomkampen:audio-muted")); });
    expect(queryByText(soundChallengeVoiceCopy.sv.failed)).toBeNull();
  });

  it("keeps the helpful muted instruction on an explicit replay request", () => {
    vi.mocked(isAudioMuted).mockReturnValue(true);
    const { getByRole, queryByText } = render(
      <SwedishSoundPlay language="sv" trainingMode="removePart" />
    );
    fireEvent.click(getByRole("button", { name: soundChallengeVoiceCopy.sv.prompt }));
    expect(queryByText(soundChallengeVoiceCopy.sv.muted)).not.toBeNull();
    expect(speakText).not.toHaveBeenCalled();
  });
});
