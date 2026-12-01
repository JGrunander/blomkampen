import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { soundTapReveal } from "../content/soundTapReveal";
import { finnishTapRounds, finnishSentenceRounds } from "../content/finnishListeningPath";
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
  const hint = () => screen.queryByTestId("sound-play-count-hint");
  fireEvent.click(tap); // Hunden sover has two spoken words.
  fireEvent.click(check);
  expect(hint()).toBeNull();
  expect(screen.queryByTestId("sound-play-revealed-answer")).toBeNull();

  expect(screen.getByText("0 gånger")).toBeTruthy();
  expect(check.hasAttribute("disabled")).toBe(true);
  fireEvent.click(check);
  expect(screen.queryByRole("button", {name:"Visa ledtråd"})).toBeNull();
  fireEvent.click(tap);
  fireEvent.click(check);
  const replay = screen.getByRole("button", {name:"Hör meningen"});
  const offer = screen.getByRole("button", {name:"Visa ledtråd"});
  const focus = screen.getByTestId("sound-play-focus");
  expect(focus.contains(offer)).toBe(true);
  expect(focus.contains(screen.getByTestId("flower"))).toBe(true);
  expect(hint()).toBeNull();

  fireEvent.click(offer);
  expect(focus.contains(hint())).toBe(true);
  expect(screen.getByRole("img", {name:"Hunden sover"})).toBeTruthy();
  expect(hint()?.textContent).not.toContain("2 ord");
  expect(screen.queryByTestId("flower")).toBeNull();
  expect(screen.queryByTestId("sound-play-revealed-answer")).toBeNull();
  expect(screen.getByRole("button", {name:"Hör meningen"})).toBe(replay);

  fireEvent.click(tap);
  fireEvent.click(tap);
  fireEvent.click(check);
  const reveal = screen.getByTestId("sound-play-revealed-answer");
  expect(reveal.textContent).toContain("Rätt!");
  expect(reveal.textContent).toContain("2 ord");
  expect(reveal.querySelector(".sr-only")?.textContent).toContain("Hunden, sover");
  expect(reveal.querySelector(".flex-nowrap")?.textContent).toBe("Hunden|sover");
  expect(hint()).toBeNull();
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

it("shows syllable colors on request and adds the count after a correct check", () => {
  expect(swedishSyllableCounts[1]).toEqual(["banan", 2]);
  render(<SwedishSoundPlay language="sv" trainingMode="syllables" muted />);
  fireEvent.click(screen.getByRole("button", {name:"Nästa"}));
  const tap = screen.getByRole("button", {name:"Klappa här"});
  const check = screen.getByRole("button", {name:"Kolla svaret"});
  fireEvent.click(tap);
  fireEvent.click(check);
  expect(screen.queryByRole("button", {name:"Visa ledtråd"})).toBeNull();
  expect(screen.getByText("0 gånger")).toBeTruthy();
  expect(check.hasAttribute("disabled")).toBe(true);
  fireEvent.click(check);
  expect(screen.queryByRole("button", {name:"Visa ledtråd"})).toBeNull();
  fireEvent.click(tap);
  fireEvent.click(check);
  expect(screen.getByTestId("flower")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", {name:"Visa ledtråd"}));
  const hint = screen.getByTestId("sound-play-count-hint");
  expect(hint.textContent).toBe("banan");
  expect(Array.from(hint.querySelectorAll(".sound-picture-syllable"), part => part.textContent)).toEqual(["ba", "nan"]);
  expect(screen.queryByTestId("sound-play-revealed-answer")).toBeNull();

  fireEvent.click(tap);
  fireEvent.click(tap);
  fireEvent.click(check);
  const reveal = screen.getByTestId("sound-play-revealed-answer");
  expect(reveal.textContent).toContain("2 stavelser");
  expect(Array.from(reveal.querySelectorAll(".sound-picture-syllable"), part => part.textContent)).toEqual(["ba", "nan"]);
});

it("shows the syllable answer on the first correct check", () => {
  render(<SwedishSoundPlay language="sv" trainingMode="syllables" muted />);
  fireEvent.click(screen.getByRole("button", {name:"Klappa här"}));
  fireEvent.click(screen.getByRole("button", {name:"Kolla svaret"}));
  expect(screen.getByTestId("sound-play-revealed-answer").textContent).toContain("Rätt!");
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

it("preserves authored Finnish syllable boundaries in every existing clap round", () => {
  const rounds = finnishTapRounds();
  expect(rounds.length).toBeGreaterThanOrEqual(236);
  expect(new Set(rounds.map(round => round[0])).size).toBe(rounds.length);
  for (const round of rounds) {
    const parts = round[3]?.answerUnits;
    expect(parts, round[0]).toBeDefined();
    expect(parts?.length, round[0]).toBe(round[3]?.taps);
    expect(parts?.join(""), round[0]).toBe(round[0]);
    const reveal = soundTapReveal(round, "fi");
    expect(reveal?.exactBreaks, round[0]).toBe(true);
    expect(reveal?.parts, round[0]).toEqual(parts);
    expect(reveal?.countLabel, round[0]).toBe(round[3]?.taps === 1 ? "1 tavu" : `${round[3]?.taps} tavua`);
  }
  for (const [word, parts] of [
    ["yö", ["yö"]],
    ["vesi", ["ve", "si"]],
    ["matto", ["mat", "to"]],
    ["kengät", ["ken", "gät"]],
  ] as const) {
    const round = rounds.find(row => row[0] === word);
    expect(round, word).toBeDefined();
    expect(soundTapReveal(round!, "fi")?.parts).toEqual(parts);
  }
});


it("preserves authored Finnish word boundaries in every existing sentence round", () => {
  const rounds = finnishSentenceRounds();
  expect(rounds.length).toBeGreaterThanOrEqual(256);
  expect(new Set(rounds.map(round => round[0])).size).toBe(rounds.length);
  for (const round of rounds) {
    const parts = round[3]?.answerUnits;
    expect(parts, round[0]).toBeDefined();
    expect(parts?.length, round[0]).toBe(round[3]?.taps);
    expect(parts?.join(" ") + ".", round[0]).toBe(round[0]);
    const reveal = soundTapReveal(round, "fi");
    expect(reveal?.exactBreaks, round[0]).toBe(true);
    expect(reveal?.parts, round[0]).toEqual(parts);
    expect(reveal?.countLabel, round[0]).toBe(`${round[3]?.taps} sanaa`);
  }
  const compound = rounds.find(row => row[0] === "Minä sidon kengännauhat.");
  expect(compound).toBeDefined();
  expect(soundTapReveal(compound!, "fi")?.parts).toEqual(["Minä", "sidon", "kengännauhat"]);
});
