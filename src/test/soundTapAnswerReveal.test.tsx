import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { soundTapReveal } from "../content/soundTapReveal";
import { chineseSentenceSource } from "../content/chineseListeningPath";
import { norwegianSyllableSource } from "../content/norwegianListeningPath";
import { swedishSyllableCounts } from "../content/swedishListeningPath";
import type { SoundPlayRound } from "../content/swedishSoundPlayWords";

vi.mock("@/components/FlowerDisplay", () => ({ default: () => <div data-testid="flower" /> }));
vi.mock("@/utils/speechHelper", () => ({ speakText: vi.fn(), cancelSpeech: vi.fn() }));
vi.mock("@/content/soundRoundQueue", async (original) => ({
  ...await original<typeof import("../content/soundRoundQueue")>(),
  createSoundPlayDeck: (rounds: SoundPlayRound[]) => rounds,
}));

afterEach(() => { cleanup(); vi.clearAllMocks(); });

it("shows a hint after two word-count mistakes and reveals the count only when solved", () => {
  render(<SwedishSoundPlay language="sv" trainingMode="sentence" muted />);
  const tap = screen.getByRole("button", {name:"Tryck här"});
  const check = screen.getByRole("button", {name:"Kolla svaret"});
  const hint = /Tryck en gång för varje ord/;
  fireEvent.click(tap); // Hunden sover has two spoken words.
  fireEvent.click(check);
  expect(screen.queryByText(hint)).toBeNull();
  expect(screen.queryByTestId("sound-play-revealed-answer")).toBeNull();

  fireEvent.click(check);
  const replay = screen.getByRole("button", {name:"Hör meningen"});
  const offer = screen.getByRole("button", {name:"Visa ledtråd"});
  const focus = screen.getByTestId("sound-play-focus");
  expect(focus.contains(offer)).toBe(true);
  expect(focus.contains(screen.getByTestId("flower"))).toBe(true);
  expect(screen.queryByText(hint)).toBeNull();

  fireEvent.click(offer);
  expect(focus.contains(screen.getByText(hint))).toBe(true);
  expect(screen.queryByTestId("flower")).toBeNull();
  expect(screen.queryByTestId("sound-play-revealed-answer")).toBeNull();
  expect(screen.getByRole("button", {name:"Hör meningen"})).toBe(replay);

  fireEvent.click(tap);
  fireEvent.click(check);
  const reveal = screen.getByTestId("sound-play-revealed-answer");
  expect(reveal.textContent).toContain("Rätt!");
  expect(reveal.textContent).toContain("2 ord");
  expect(reveal.querySelector(".sr-only")?.textContent).toContain("Hunden, sover");
  expect(reveal.querySelector(".flex-nowrap")?.textContent).toBe("Hunden|sover");
  expect(screen.queryByText(hint)).toBeNull();
  expect(focus.contains(reveal)).toBe(true);
  expect(screen.getByRole("button", {name:"Hör meningen"})).toBe(replay);

  fireEvent.click(screen.getByRole("button",{name:"Nästa"}));
  expect(screen.queryByTestId("sound-play-revealed-answer")).toBeNull();
  expect(screen.getByTestId("flower")).toBeTruthy();
});

it("reveals the answer on the first correct response without an earlier mistake", () => {
  render(<SwedishSoundPlay language="sv" trainingMode="sentence" muted />);
  const tap=screen.getByRole("button",{name:"Tryck här"});
  fireEvent.click(tap);fireEvent.click(tap);
  fireEvent.click(screen.getByRole("button",{name:"Kolla svaret"}));
  const reveal=screen.getByTestId("sound-play-revealed-answer");
  expect(reveal.textContent).toContain("Rätt!");
  expect(reveal.textContent).toContain("2 ord");
  expect(screen.queryByTestId("flower")).toBeNull();
});

it("shows authored syllable facit instead of the flower on the second wrong check", () => {
  expect(swedishSyllableCounts[0]).toEqual(["sol", 1]);
  render(<SwedishSoundPlay language="sv" trainingMode="syllables" muted />);
  const tap = screen.getByRole("button", {name: "Klappa här"});
  const check = screen.getByRole("button", {name: "Kolla svaret"});
  fireEvent.click(tap);
  fireEvent.click(tap); // sol has one syllable: two claps is wrong
  fireEvent.click(check);
  expect(screen.queryByTestId("sound-play-revealed-answer")).toBeNull();
  expect(screen.getByTestId("flower")).toBeTruthy();
  fireEvent.click(check);
  const reveal = screen.getByTestId("sound-play-revealed-answer");
  expect(reveal.textContent).toContain("Efter 2 fel");
  expect(reveal.textContent).toContain("sol");
  expect(reveal.textContent).toContain("1 stavelse");
  expect(reveal.querySelector(".sr-only")?.textContent).toContain("1 stavelse. sol");
  expect(reveal.parentElement?.nextElementSibling).toBe(screen.getByRole("heading", {name:/Hur många stavelser/i}).closest("header"));
  expect(screen.queryByTestId("flower")).toBeNull();
  expect(screen.getByTestId("sound-play-focus").contains(reveal)).toBe(true);
  fireEvent.click(screen.getByRole("button", {name: "Nästa"}));
  expect(screen.queryByTestId("sound-play-revealed-answer")).toBeNull();
  expect(screen.getByTestId("flower")).toBeTruthy();
});

it("shows the syllable answer on the first correct check", () => {
  render(<SwedishSoundPlay language="sv" trainingMode="syllables" muted />);
  fireEvent.click(screen.getByRole("button", {name:"Klappa här"}));
  fireEvent.click(screen.getByRole("button", {name:"Kolla svaret"}));
  expect(screen.getByTestId("sound-play-revealed-answer").textContent).toContain("Rätt svar");
  expect(screen.getByTestId("sound-play-revealed-answer").textContent).toContain("1 stavelse");
  expect(screen.queryByTestId("flower")).toBeNull();
});

it("uses explicit Mandarin word tokens instead of invented Hanzi splits", () => {
  const source=chineseSentenceSource[0];
  const round:SoundPlayRound=[source.text+"。",String(source.count),[],{taps:source.count,unit:"words",stage:"sentence"}];
  const reveal=soundTapReveal(round,"zh-Hans");
  expect(reveal?.exactBreaks).toBe(true);
  expect(reveal?.parts).toEqual(source.words);
});

it("uses exact source syllable segments rather than arbitrary letter positions", () => {
  const source=norwegianSyllableSource.find(r=>r.count>1)!;
  const round:SoundPlayRound=[source.word,String(source.count),[],{taps:source.count,unit:"syllables",stage:"syllables"}];
  const reveal=soundTapReveal(round,"nb");
  expect(reveal?.exactBreaks).toBe(true);
  expect(reveal?.parts).toEqual(source.segments);
});

it("keeps the whole word together if the source has no verified breaks", () => {
  const round:SoundPlayRound=["helikopter","4",[],{taps:4,unit:"syllables",stage:"syllables"}];
  const reveal=soundTapReveal(round,"en");
  expect(reveal?.exactBreaks).toBe(false);
  expect(reveal?.parts).toEqual(["helikopter"]);
});
