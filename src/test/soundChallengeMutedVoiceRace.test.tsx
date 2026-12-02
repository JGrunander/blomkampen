import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { soundChallengeVoiceCopy } from "../content/soundChallengeVoiceCopy";
import { isAudioMuted } from "../utils/audioMute";
import { cancelSpeech, speakText, type SpeechResult } from "../utils/speechHelper";
import type { ContentLanguage } from "../content/validation";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { replayLabelForSoundRound } from "../content/soundPlayQuestionCopy";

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
  vi.mocked(speakText).mockReset().mockResolvedValue("spoken");
  vi.mocked(cancelSpeech).mockReset();
  vi.mocked(isAudioMuted).mockReturnValue(false);
});
afterEach(() => cleanup());

type Challenge = typeof challenges[number];

function replayButton(language: ContentLanguage, mode: Challenge) {
  const name = replayLabelForSoundRound(language, playableSoundRounds(language, mode)[0], mode);
  return screen.getByRole("button", { name });
}
function hasVoiceStatus(language: ContentLanguage, mode: Challenge, kind: "failed" | "muted") {
  const name = replayLabelForSoundRound(language, playableSoundRounds(language, mode)[0], mode);
  const message = soundChallengeVoiceCopy[language][kind];
  const expected = "(" + message.replace(name, label => '"' + label + '"') + ")";
  return screen.queryAllByRole("status").some(status => status.textContent?.trim() === expected);
}
async function mountAndFinishIntro(language: ContentLanguage, mode: Challenge) {
  render(<SwedishSoundPlay language={language} trainingMode={mode} />);
  await waitFor(() => expect(speakText).toHaveBeenCalledTimes(1));
  await act(async () => {});
  expect(hasVoiceStatus(language, mode, "failed")).toBe(false);
  vi.mocked(speakText).mockClear();
}

describe("Bornholmslek: a late question-voice result must not outlive mute", () => {
  for (const language of locales) for (const trainingMode of challenges) {
    it(`${language}/${trainingMode}: ignores a late unavailable voice after global mute without an event`, async () => {
      await mountAndFinishIntro(language, trainingMode);
      let finish!: (result: SpeechResult) => void;
      vi.mocked(speakText).mockImplementationOnce(() =>
        new Promise<SpeechResult>(resolve => { finish = resolve; })
      );
      fireEvent.click(replayButton(language, trainingMode));
      expect(speakText).toHaveBeenCalledTimes(1);
      expect(speakText).toHaveBeenCalledWith(expect.any(String), language);
      expect(finish).toBeTypeOf("function");
      // The shared mute flag can change before the custom event reaches this component.
      vi.mocked(isAudioMuted).mockReturnValue(true);
      await act(async () => { finish("unavailable"); });
      expect(hasVoiceStatus(language, trainingMode, "failed")).toBe(false);
      // A late error must not create another status message either.
      expect(screen.queryAllByRole("status").filter(s => s.textContent?.trim())).toHaveLength(0);
    });

    it(`${language}/${trainingMode}: ignores a late rejected voice after global mute without an event`, async () => {
      await mountAndFinishIntro(language, trainingMode);
      let fail!: (reason?: unknown) => void;
      vi.mocked(speakText).mockImplementationOnce(() =>
        new Promise<SpeechResult>((_resolve, reject) => { fail = reject; })
      );
      fireEvent.click(replayButton(language, trainingMode));
      expect(speakText).toHaveBeenCalledTimes(1);
      expect(speakText).toHaveBeenCalledWith(expect.any(String), language);
      expect(fail).toBeTypeOf("function");
      vi.mocked(isAudioMuted).mockReturnValue(true);
      await act(async () => { fail(new Error("Voice became unavailable")); });
      expect(hasVoiceStatus(language, trainingMode, "failed")).toBe(false);
      expect(screen.queryAllByRole("status").filter(s => s.textContent?.trim())).toHaveLength(0);
    });
  }

  it("clears an obsolete voice-error message when the shared mute event arrives", async () => {
    await mountAndFinishIntro("sv", "oddOnset");
    vi.mocked(speakText).mockResolvedValueOnce("unavailable");
    fireEvent.click(replayButton("sv", "oddOnset"));
    await waitFor(() => expect(hasVoiceStatus("sv", "oddOnset", "failed")).toBe(true));
    vi.mocked(isAudioMuted).mockReturnValue(true);
    act(() => { window.dispatchEvent(new Event("blomkampen:audio-muted")); });
    expect(hasVoiceStatus("sv", "oddOnset", "failed")).toBe(false);
  });

  it("keeps the helpful muted instruction on an explicit replay request", () => {
    vi.mocked(isAudioMuted).mockReturnValue(true);
    render(<SwedishSoundPlay language="sv" trainingMode="removePart" />);
    fireEvent.click(replayButton("sv", "removePart"));
    expect(hasVoiceStatus("sv", "removePart", "muted")).toBe(true);
    expect(speakText).not.toHaveBeenCalled();
  });
});
