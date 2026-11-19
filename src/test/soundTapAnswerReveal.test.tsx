import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { soundTapReveal } from "../content/soundTapReveal";
import { chineseSentenceSource } from "../content/chineseListeningPath";
import type { SoundPlayRound } from "../content/swedishSoundPlayWords";

vi.mock("@/components/FlowerDisplay", () => ({ default: () => <div data-testid="flower" /> }));
vi.mock("@/utils/speechHelper", () => ({ speakText: vi.fn(), cancelSpeech: vi.fn() }));
vi.mock("@/content/soundRoundQueue", async (original) => ({
  ...await original<typeof import("../content/soundRoundQueue")>(),
  createSoundPlayDeck: (rounds: SoundPlayRound[]) => rounds,
}));

afterEach(() => { cleanup(); vi.clearAllMocks(); });

it("does not reveal the sentence after one or two errors, but replaces the flower after the third", () => {
  render(<SwedishSoundPlay language="sv" trainingMode="sentence" muted />);
  const tap = screen.getByRole("button", {name:"Tryck här"});
  const check = screen.getByRole("button", {name:"Kolla svaret"});
  expect(screen.getByTestId("flower")).toBeTruthy();
  fireEvent.click(tap); // first sentence has two spoken words, so one tap is wrong
  for (let i=1; i<=3; i++) {
    fireEvent.click(check);
    if (i<3) {
      expect(screen.queryByTestId("sound-play-revealed-answer")).toBeNull();
      expect(screen.getByTestId("flower")).toBeTruthy();
    }
  }
  const reveal = screen.getByTestId("sound-play-revealed-answer");
  expect(screen.queryByTestId("flower")).toBeNull();
  expect(reveal.textContent).toContain("Efter 3 fel");
  expect(reveal.textContent).toContain("Hunden");
  expect(reveal.textContent).toContain("sover");
  expect(reveal.textContent).toContain("2 ord");
  fireEvent.click(screen.getByRole("button", {name:"Nästa"}));
  expect(screen.queryByTestId("sound-play-revealed-answer")).toBeNull();
  expect(screen.getByTestId("flower")).toBeTruthy();
});

it("shows the answer when the child checks the correct number", () => {
  render(<SwedishSoundPlay language="sv" trainingMode="sentence" muted />);
  const tap=screen.getByRole("button",{name:"Tryck här"});
  fireEvent.click(tap); fireEvent.click(tap);
  fireEvent.click(screen.getByRole("button",{name:"Kolla svaret"}));
  expect(screen.getByTestId("sound-play-revealed-answer").textContent).toContain("Rätt svar");
  expect(screen.getByTestId("sound-play-revealed-answer").textContent).toContain("2 ord");
});

it("uses authored Mandarin word boundaries without inventing spaces", () => {
  const source = chineseSentenceSource[0];
  const round: SoundPlayRound = [source.text+"。",String(source.count),[],{taps:source.count,unit:"words",stage:"sentence"}];
  const reveal = soundTapReveal(round,"zh-Hans");
  expect(reveal?.exactBreaks).toBe(true);
  expect(reveal?.parts).toEqual(source.words);
});

it("refuses to guess boundaries when the source has no reviewed split", () => {
  const round: SoundPlayRound = ["helikopter","4",[],{taps:4,unit:"syllables",stage:"syllables"}];
  const reveal = soundTapReveal(round,"en");
  expect(reveal?.exactBreaks).toBe(false);
  expect(reveal?.parts).toEqual(["helikopter"]);
});
