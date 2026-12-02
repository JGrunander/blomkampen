import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { speakText, cancelSpeech } from "../utils/speechHelper";
import { soundChallengeVoiceCopy } from "../content/soundChallengeVoiceCopy";
import { replayLabelForSoundRound } from "../content/soundPlayQuestionCopy";
import { playableSoundRounds } from "../content/playableSoundRounds";
import type { ContentLanguage } from "../content/validation";
import type { PracticeMode } from "../content/swedishListeningPath";

function hear(mode: PracticeMode, language: ContentLanguage = "sv") {
  const name = replayLabelForSoundRound(language, playableSoundRounds(language, mode)[0], mode);
  fireEvent.click(screen.getByRole("button", { name, exact: true }));
}
function expectVoiceStatus(message: string, language: ContentLanguage, mode: "oddOnset" | "removePart") {
  const replay = replayLabelForSoundRound(language,playableSoundRounds(language,mode)[0],mode);
  const expected = "(" + message.replace(replay, label => '"' + label + '"') + ")";
  expect(screen.getAllByRole("status").some(status=>status.textContent?.trim()===expected)).toBe(true);
}

vi.mock("@/components/FlowerDisplay", () => ({ default: () => <div /> }));
vi.mock("@/utils/speechHelper", () => ({ speakText: vi.fn(), cancelSpeech: vi.fn() }));
beforeEach(() => {vi.mocked(speakText).mockResolvedValue("spoken");});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

it("plays a sound file, replays it and stops it before feedback or a mode change", async () => {
  const play = vi.fn().mockResolvedValue(undefined);
  const pause = vi.fn();
  const clips: string[] = [];
  vi.stubGlobal("Audio", class {
    play = play;
    pause = pause;
    constructor(src: string) { clips.push(src); }
  });
  const view = render(<SwedishSoundPlay trainingMode="listen" />);
  expect(clips).toHaveLength(0);
  hear("listen");
  await waitFor(() => expect(clips).toHaveLength(1));
  hear("listen");
  await waitFor(() => expect(clips).toHaveLength(2));
  expect(clips[0]).toBe(clips[1]);
  expect(clips[0]).toContain("phone.mp3");
  fireEvent.click(screen.getByRole("button", { name: "Telefon" }));
  expect(screen.getByText("Rätt!")).toBeTruthy();
  view.rerender(<SwedishSoundPlay trainingMode="phonemes" />);
  expect(clips).toHaveLength(2);
  expect(pause).toHaveBeenCalled();
});

it("lets a child hear a whole sentence, count, retry and move to the next one", async () => {
  render(<SwedishSoundPlay trainingMode="sentence" />);
  expect(screen.queryByText("Hunden sover.")).toBeNull();
  expect(speakText).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining("Hunden sover."), "sv"));
  hear("sentence");
  expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining("Hunden sover."), "sv");
  const tap = () => fireEvent.click(screen.getByRole("button", { name: /Tryck här/ }));
  const check = () => fireEvent.click(screen.getByRole("button", { name: "Kolla svaret" }));
  tap();
  expect(screen.getByText("1 gång")).toBeTruthy();
  check();
  expect(screen.getByText("Försök igen!")).toBeTruthy();
  expect(screen.getByText("0 gånger")).toBeTruthy();
  tap(); tap(); check();
  expect(screen.getByText("Rätt!")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
  expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining("Jag ser dig"), "sv");
  expect(screen.getByText("0 gånger")).toBeTruthy();
});

it("keeps Next visible and restores the previous count through the separate undo button", () => {
  render(<SwedishSoundPlay trainingMode="sentence" />);
  fireEvent.click(screen.getByRole("button", { name: /Tryck här/ }));
  const next = screen.getByRole("button", { name: "Nästa" });
  fireEvent.click(next);
  expect(screen.getByRole("button", { name: "Nästa" })).toBe(next);
  expect(screen.getByText("0 gånger")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Ångra" }));
  expect(screen.getByText("1 gång")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Ångra" })).toBeNull();
});

it("keeps a muted listening round silent and shows how to enable playback", () => {
  const audio = vi.fn();
  vi.stubGlobal("Audio", audio);
  render(<SwedishSoundPlay muted trainingMode="listen" />);
  hear("listen");
  expect(audio).not.toHaveBeenCalled();
  expect(speakText).not.toHaveBeenCalled();
  expect(screen.getByText(/Slå på ljudet/)).toBeTruthy();
});

vi.mock("@/content/soundRoundQueue",async(importOriginal)=>({...await importOriginal<typeof import("@/content/soundRoundQueue")>(),createSoundPlayDeck:(rounds:unknown[])=>rounds}));


// Oral games must stop the old utterance before Next changes the round.
it("cancels oral playback synchronously when the child presses Next", () => {
  render(<SwedishSoundPlay trainingMode="oddOnset" />);
  hear("oddOnset");
  expect(speakText).toHaveBeenCalled();
  const priorCalls = vi.mocked(cancelSpeech).mock.calls.length;
  fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
  expect(vi.mocked(cancelSpeech).mock.calls.length).toBeGreaterThan(priorCalls);
});

it.each(["unavailable", "error"] as const)("shows Serbian TTS failures in Serbian (%s)", async result => {
  vi.mocked(speakText).mockResolvedValue(result);
  render(<SwedishSoundPlay language="sr" trainingMode="oddOnset" />);
  hear("oddOnset", "sr");
  await waitFor(() => expectVoiceStatus(soundChallengeVoiceCopy.sr.failed,"sr","oddOnset"));
  expect(screen.queryByText(/Frågan kunde inte läsas upp/)).toBeNull();
});

const challengeLanguages = ["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"] as const;
it.each(challengeLanguages)("shows the local oral mute hint for %s", language => {
  render(<SwedishSoundPlay language={language} trainingMode="oddOnset" muted />);
  hear("oddOnset", language);
  expectVoiceStatus(soundChallengeVoiceCopy[language].muted,language,"oddOnset");
  expect(speakText).not.toHaveBeenCalled();
});
it.each(challengeLanguages)("shows the local oral voice failure for %s", async language => {
  vi.mocked(speakText).mockResolvedValue("unavailable");
  render(<SwedishSoundPlay language={language} trainingMode="removePart" />);
  hear("removePart", language);
  await waitFor(() => expectVoiceStatus(soundChallengeVoiceCopy[language].failed,language,"removePart"));
});

  
// Answering must stop ongoing speech BEFORE the subtle right-answer sound.
// These are component-level regression cases; real-device acceptance is separate.
it.each(["oddOnset","removePart"] as const)("cuts off pending Hör speech on wrong and right answers in %s", mode => {
  render(<SwedishSoundPlay trainingMode={mode} />);
  hear(mode);
  const prior = vi.mocked(cancelSpeech).mock.calls.length;
  const wrong = mode === "oddOnset" ? 0 : 1;
  const right = mode === "oddOnset" ? 2 : 0;
  fireEvent.click(screen.getByRole("button", {name: `Bild ${wrong + 1}`}));
  expect(vi.mocked(cancelSpeech).mock.calls.length).toBeGreaterThan(prior);
  const afterWrong = vi.mocked(cancelSpeech).mock.calls.length;
  fireEvent.click(screen.getByRole("button", {name: `Bild ${right + 1}`}));
  expect(vi.mocked(cancelSpeech).mock.calls.length).toBeGreaterThan(afterWrong);
  expect(screen.getByText("Rätt!")).toBeTruthy();
});
it.each(["sentence","syllables"] as const)("stops the spoken %s task when the answer is checked", mode => {
  render(<SwedishSoundPlay trainingMode={mode} />);
  hear(mode);
  const prior = vi.mocked(cancelSpeech).mock.calls.length;
  fireEvent.click(screen.getByRole("button", {name: mode === "sentence" ? "Tryck här" : "Klappa här"}));
  fireEvent.click(screen.getByRole("button", {name: "Kolla svaret"}));
  expect(vi.mocked(cancelSpeech).mock.calls.length).toBeGreaterThan(prior);
});

it("announces a new rhyme while keeping its target word out of the heading", async () => {
  render(<SwedishSoundPlay trainingMode="rhyme" />);
  expect(screen.getByRole("heading", { name: "Vad rimmar på?" })).toBeTruthy();
  await waitFor(() => expect(speakText).toHaveBeenCalled());
  expect(vi.mocked(speakText).mock.calls[0][0]).toMatch(/^Vad rimmar på\? … \S/);
  await waitFor(() => expect(vi.mocked(speakText).mock.calls[0][0]).toContain("sol"));
  hear("rhyme");
  expect(vi.mocked(speakText).mock.lastCall?.[0]).not.toMatch(/^Vad rimmar på\?/);
  const calls = vi.mocked(speakText).mock.calls.length;
  fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
  await waitFor(() => expect(vi.mocked(speakText).mock.calls.length).toBeGreaterThan(calls));
  expect(vi.mocked(speakText).mock.lastCall?.[0]).not.toMatch(/^Vad rimmar på\?/);
  expect(screen.getByRole("heading", { name: "Vad rimmar på?" })).toBeTruthy();
});

it("automatically introduces a counting exercise", () => {
  render(<SwedishSoundPlay trainingMode="sentence" />);
  expect(speakText).toHaveBeenCalledTimes(1);
});

it("does not speak an automatically introduced rhyme while muted", () => {
  render(<SwedishSoundPlay muted trainingMode="rhyme" />);
  expect(speakText).not.toHaveBeenCalled();
});
