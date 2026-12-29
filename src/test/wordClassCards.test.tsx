import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import WordClassCard from "@/components/WordClassCard";
import { rememberWordClass, spokenWordClassCard, wordClassCard, wordClassSeen, wordClassesWithCard } from "@/content/wordClassCards";
import { getWordClassLabel } from "@/utils/wordClassHelper";

const speak = vi.hoisted(() => vi.fn(() => Promise.resolve("spoken")));
vi.mock("@/utils/speechHelper", async original => ({ ...await original<object>(), speakText: speak, cancelSpeech: vi.fn() }));
afterEach(() => { cleanup(); localStorage.clear(); speak.mockClear(); });

it("has a short card with examples and a trick for the same word classes in Swedish and English", () => {
  expect(wordClassesWithCard("sv").sort()).toEqual(wordClassesWithCard("en").sort());
  for (const language of ["sv", "en"] as const) for (const wordClass of wordClassesWithCard(language)) {
    const card = wordClassCard(wordClass, language)!;
    for (const sentence of [card.text, card.tip].flatMap(text => text.split(/(?<=[.?])\s/))) expect(sentence.split(" ").length, sentence).toBeLessThanOrEqual(18);
    expect(card.examples.length).toBeGreaterThanOrEqual(2);
    expect(card.examples.length).toBeLessThanOrEqual(5);
    for (const part of spokenWordClassCard(getWordClassLabel(wordClass, language), card, language)) expect(part.text).not.toMatch(/[+=”“]/);
  }
});
it("reads the whole card and closes with both buttons", () => {
  const onClose = vi.fn();
  render(<WordClassCard wordClass="substantiv" language="sv" onClose={onClose} />);
  const card = within(screen.getByRole("dialog", { name: "Substantiv" }));
  fireEvent.click(card.getByRole("button", { name: "Hör förklaringen" }));
  expect(speak.mock.calls[0].slice(0, 2)).toEqual([expect.stringMatching(/^Substantiv\. Ett substantiv är .* boll\. katt\. .*Kan du säga en eller ett framför\?/), "sv"]);
  fireEvent.click(card.getByRole("button", { name: "Jag förstår" }));
  fireEvent.click(card.getByRole("button", { name: "Stäng" }));
  expect(onClose).toHaveBeenCalledTimes(2);
});
it("remembers each word class on its own", () => {
  expect(wordClassSeen("verb")).toBe(false);
  rememberWordClass("verb");
  expect(wordClassSeen("verb")).toBe(true);
  expect(wordClassSeen("substantiv")).toBe(false);
});
