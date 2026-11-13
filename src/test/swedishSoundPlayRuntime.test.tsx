import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { speakText } from "../utils/speechHelper";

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
  fireEvent.click(screen.getByRole("button", { name: "Spela" }));
  await waitFor(() => expect(clips).toHaveLength(1));
  fireEvent.click(screen.getByRole("button", { name: "Spela" }));
  await waitFor(() => expect(clips).toHaveLength(2));
  expect(clips[0]).toBe(clips[1]);
  expect(clips[0]).toContain("knock.mp3");
  fireEvent.click(screen.getByRole("button", { name: "Dörr" }));
  expect(screen.getByText("Rätt!")).toBeTruthy();
  view.rerender(<SwedishSoundPlay trainingMode="phonemes" />);
  expect(clips).toHaveLength(2);
  expect(pause).toHaveBeenCalled();
});

it("lets a child hear a whole sentence, count, retry and move to the next one", () => {
  render(<SwedishSoundPlay trainingMode="sentence" />);
  expect(screen.queryByText("Hunden sover.")).toBeNull();
  expect(speakText).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Spela" }));
  expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining("Hunden sover."), "sv");
  const tap = () => fireEvent.click(screen.getByRole("button", { name: /Tryck här/ }));
  const check = () => fireEvent.click(screen.getByRole("button", { name: "✓ Rätta svar" }));
  tap(); check();
  expect(screen.getByText("1 tryck")).toBeTruthy();
  tap(); check();
  expect(screen.getByText("Rätt!")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Nästa lek/ }));
  expect(speakText).not.toHaveBeenLastCalledWith(expect.stringContaining("Jag ser dig"), "sv");
  expect(screen.getByText("0 tryck")).toBeTruthy();
});

it("keeps a muted listening round silent and shows how to enable playback", () => {
  const audio = vi.fn();
  vi.stubGlobal("Audio", audio);
  render(<SwedishSoundPlay muted trainingMode="listen" />);
  fireEvent.click(screen.getByRole("button", { name: "Spela" }));
  expect(audio).not.toHaveBeenCalled();
  expect(speakText).not.toHaveBeenCalled();
  expect(screen.getByText(/Slå på ljudet/)).toBeTruthy();
});

vi.mock("@/content/soundRoundQueue",()=>({createSoundPlayDeck:(rounds:unknown[])=>rounds}));
