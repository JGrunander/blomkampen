import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { letterRounds, readWordRounds } from "@/content/letterAndReading";
import { playableSoundRounds } from "@/content/playableSoundRounds";
import { createSoundPlayDeck, soundRoundIdentity } from "@/content/soundRoundQueue";
import { soundPlayIllustration } from "@/content/soundPlayPictureBank";
import { soundPlayWordPictureIds } from "@/content/soundPlayWordPictureIds";

const speech = vi.hoisted(() => ({ speakText: vi.fn(() => Promise.resolve("spoken")), cancelSpeech: vi.fn() }));
vi.mock("@/utils/speechHelper", async original => ({ ...(await original<object>()), ...speech }));
vi.mock("@/utils/bornholmslekSuccessTone", () => ({ playBornholmslekSuccessTone: vi.fn(), stopBornholmslekSuccessTone: vi.fn() }));
import SwedishSoundPlay from "@/pages/SwedishSoundPlay";

describe.each(["sv", "en"] as const)("letters and reading in %s", language => {
  it("has enough different exercises, each with its own picture and one right answer", () => {
    const letters = letterRounds(language), reading = readWordRounds(language);
    expect(letters.length).toBeGreaterThanOrEqual(language === "sv" ? 150 : 100);
    expect(reading.length).toBeGreaterThanOrEqual(language === "sv" ? 100 : 60);
    for (const bank of [letters, reading]) {
      expect(new Set(bank.map(soundRoundIdentity)).size).toBe(bank.length);
      for (const [, answer, choices] of bank) {
        expect(new Set(choices).size).toBe(3);
        expect(choices.filter(choice => choice === answer)).toHaveLength(1);
      }
    }
    const picture = (word: string) => soundPlayIllustration(soundPlayWordPictureIds[language][word]!);
    for (const [word, letter] of letters) { expect(word.startsWith(letter)).toBe(true); expect(picture(word), word).toBeTruthy(); }
    for (const [, , choices] of reading) {
      choices.forEach(word => expect(picture(word), word).toBeTruthy());
      expect(new Set(choices.map(word => word[0])).size).toBe(3);
    }
  });
  it("starts with short words, and stays out of the mixed listening practice", () => {
    const lengths = createSoundPlayDeck(readWordRounds(language), "readWord").map(round => Math.min(6, Math.max(3, round[0].length)));
    expect(lengths).toEqual([...lengths].sort((a, b) => a - b));
    for (const mode of ["all", "course"] as const)
      expect(playableSoundRounds(language, mode).some(round => ["letter", "readWord"].includes(round[3]?.stage ?? ""))).toBe(false);
  });
});

it("leaves out words whose first letter is not heard with its usual sound", () => {
  const words = (language: "sv" | "en") => letterRounds(language).map(round => round[0]);
  for (const word of ["kyckling", "get", "giraff", "citron", "sköldpadda", "sked", "hjort", "tjuv", "zebra", "chili"]) expect(words("sv")).not.toContain(word);
  for (const word of ["giraffe", "cherries", "shark", "whale", "eagle", "owl", "onion", "knife", "ice cream"]) expect(words("en")).not.toContain(word);
  expect(words("sv")).toEqual(expect.arrayContaining(["sol", "sko", "katt", "gris"]));
  expect(words("en")).toEqual(expect.arrayContaining(["cat", "goat", "sun"]));
});

describe("on the screen", () => {
  beforeEach(() => { vi.useFakeTimers(); speech.speakText.mockClear(); localStorage.clear(); });
  afterEach(() => vi.useRealTimers());
  const said = () => (speech.speakText.mock.calls as unknown as string[][]).map(call => call[0]);

  it("reads the word aloud only after it has been read by the child", async () => {
    const { container } = render(<SwedishSoundPlay language="sv" trainingMode="readWord" />);
    const word = container.querySelector(".sound-play-read-word")!.textContent!;
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Hör frågan" })); });
    expect(said().length).toBeGreaterThan(0);
    expect(said().every(text => text === "Läs ordet och välj rätt bild")).toBe(true);
    expect(screen.queryByRole("button", { name: /^Spela upp/ })).toBeNull();
    expect(container.querySelector(".sound-picture-label")).toBeNull();
    for (const card of container.querySelectorAll<HTMLButtonElement>(".sound-play-picture-card")) if (!card.disabled) fireEvent.click(card);
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(said().at(-1)).toBe(word);
  });
  it("does not read the word if the child has already gone on", async () => {
    const { container } = render(<SwedishSoundPlay language="sv" trainingMode="readWord" />);
    const word = container.querySelector(".sound-play-read-word")!.textContent!;
    for (const card of container.querySelectorAll<HTMLButtonElement>(".sound-play-picture-card")) if (!card.disabled) fireEvent.click(card);
    fireEvent.click(screen.getByRole("button", { name: "Nästa" }));
    await act(async () => { vi.advanceTimersByTime(3000); });
    expect(said()).not.toContain(word);
  });
  // The name is kept so that results can be compared. Since 29 December 2026 each letter has a play button.
  it("shows big and small letters, and no play button before the letter sounds are recorded", async () => {
    const { container } = render(<SwedishSoundPlay language="sv" trainingMode="letter" />);
    const cards = [...container.querySelectorAll(".sound-play-letter")].map(card => card.textContent!);
    expect(cards).toHaveLength(3);
    cards.forEach(text => expect(text).toBe(text[1].toLocaleUpperCase("sv") + text[1]));
    expect(container.querySelector(".sound-play-letter-picture img")!.getAttribute("src")).toBeTruthy();
    // The voice of the phone or computer reads the letter names, as in the hand alphabet (owner's decision 29 December 2026).
    const play = screen.getAllByRole("button", { name: /^Spela upp/ });
    expect(play).toHaveLength(3);
    await act(async () => { fireEvent.click(play[0]); });
    expect(said().at(-1)).toBe(cards[0][0]);
    // The letter itself is read too when it is pressed as the answer, right or wrong.
    for (const [index, card] of [...container.querySelectorAll<HTMLButtonElement>(".sound-play-picture-card")].entries()) {
      if (card.disabled) break;
      await act(async () => { fireEvent.click(card); vi.advanceTimersByTime(1500); });
      expect(said().at(-1)).toBe(cards[index][0]);
    }
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Hör ordet" })); });
    expect(said().at(-1)).toMatch(/^Vilken bokstav börjar ordet på\? … \p{L}+/u);
  });
});
