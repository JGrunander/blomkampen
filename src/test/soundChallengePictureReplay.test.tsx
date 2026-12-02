import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { soundChallengePictureLabel, soundChallengeVoiceCopy } from "../content/soundChallengeVoiceCopy";
import { isAudioMuted } from "../utils/audioMute";
import { cancelSpeech, speakText } from "../utils/speechHelper";
import type { ContentLanguage } from "../content/validation";
import type { SpeechResult } from "../utils/speechHelper";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { replayLabelForSoundRound } from "../content/soundPlayQuestionCopy";
import { soundPlayText, type SoundPlayRound } from "../content/swedishSoundPlayWords";

vi.mock("../components/FlowerDisplay", () => ({ default: () => null }));
vi.mock("../utils/audioMute", () => ({ isAudioMuted: vi.fn(() => false) }));
vi.mock("../utils/speechHelper", () => ({
  cancelSpeech: vi.fn(),
  speakText: vi.fn(),
}));

vi.mock("../content/soundRoundQueue", async original => ({
  ...await original<typeof import("../content/soundRoundQueue")>(),
  createSoundPlayDeck: (rounds: SoundPlayRound[]) => rounds,
}));

const languages: ContentLanguage[] = [
  "sv", "en", "fi", "nb", "da", "de", "es", "fr", "sr", "zh-Hans", "ja", "ko",
];
const modes = ["oddOnset", "removePart"] as const;

beforeEach(() => {
  vi.mocked(speakText).mockReset().mockResolvedValue("spoken");
  vi.mocked(cancelSpeech).mockReset();
  vi.mocked(isAudioMuted).mockReturnValue(false);
});
afterEach(() => cleanup());

function hasVoiceStatus(language: ContentLanguage, mode: typeof modes[number], kind: "failed" | "muted") {
  const message = soundChallengeVoiceCopy[language][kind];
  const replay = replayLabelForSoundRound(language, playableSoundRounds(language, mode)[0], mode);
  const expected = "(" + message.replace(replay, label => '"' + label + '"') + ")";
  return screen.queryAllByRole("status").some(status => status.textContent?.trim() === expected);
}

describe("Bornholmslek: on-demand challenge picture replay", () => {
  for (const language of languages) for (const mode of modes) {
    it(`${language}/${mode}: reports an unavailable picture voice in the local language`, async () => {
      const { getByRole } = render(
        <SwedishSoundPlay language={language} trainingMode={mode} />
      );
      await waitFor(() => expect(speakText).toHaveBeenCalledTimes(1));
      await act(async () => {});
      expect(hasVoiceStatus(language, mode, "failed")).toBe(false);
      vi.mocked(speakText).mockClear().mockResolvedValueOnce("unavailable");
      fireEvent.click(getByRole("button", {
        name: soundChallengePictureLabel(language, 0, "playPicture"),
      }));
      await waitFor(() =>
        expect(hasVoiceStatus(language, mode, "failed")).toBe(true)
      );
      expect(speakText).toHaveBeenCalledTimes(1);
      expect(speakText).toHaveBeenCalledWith(soundPlayText(playableSoundRounds(language, mode)[0][2][0]), language);
    });
    it(`${language}/${mode}: rejects picture speech while muted and explains why`, () => {
      const { getByRole } = render(
        <SwedishSoundPlay language={language} trainingMode={mode} muted />
      );
      fireEvent.click(getByRole("button", {
        name: soundChallengePictureLabel(language, 0, "playPicture"),
      }));
      expect(hasVoiceStatus(language, mode, "muted")).toBe(true);
      expect(speakText).not.toHaveBeenCalled();
    });
  }

  it("ignores an old picture-voice failure after the learner presses Next", async () => {
    let resolveSpeech!: (value: SpeechResult) => void;
    const { getByRole } = render(
      <SwedishSoundPlay language="sv" trainingMode="oddOnset" />
    );
    await waitFor(() => expect(speakText).toHaveBeenCalledTimes(1));
    await act(async () => {});
    vi.mocked(speakText).mockImplementationOnce(
      () => new Promise<SpeechResult>(resolve => { resolveSpeech = resolve; })
    );
    fireEvent.click(getByRole("button", {
      name: soundChallengePictureLabel("sv", 0, "playPicture"),
    }));
    expect(speakText).toHaveBeenCalledTimes(2);
    fireEvent.click(getByRole("button", { name: "Nästa", exact: true }));
    await waitFor(() => expect(speakText).toHaveBeenCalledTimes(3));
    await act(async () => {
      resolveSpeech("error");
      await Promise.resolve();
    });
    expect(hasVoiceStatus("sv", "oddOnset", "failed")).toBe(false);
  });

  it("respects the shared global mute state for picture replay", () => {
    vi.mocked(isAudioMuted).mockReturnValue(true);
    const { getByRole } = render(
      <SwedishSoundPlay language="sv" trainingMode="removePart" />
    );
    fireEvent.click(getByRole("button", {
      name: soundChallengePictureLabel("sv", 0, "playPicture"),
    }));
    expect(hasVoiceStatus("sv", "removePart", "muted")).toBe(true);
    expect(speakText).not.toHaveBeenCalled();
  });
});
