import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import WordClassCard from "@/components/WordClassCard";
import { isPlayTopic, playTopicCards, playTopics, topicForCategory } from "@/content/playTopicCards";
import { rememberWordClass, spokenWordClassCard, wordClassCard, wordClassSeen } from "@/content/wordClassCards";
import { speakText } from "@/utils/speechHelper";

vi.mock("@/utils/speechHelper", async original => ({ ...await original<typeof import("@/utils/speechHelper")>(), speakText: vi.fn(async () => "spoken"), cancelSpeech: vi.fn() }));
beforeEach(() => localStorage.removeItem("blomkampen.wordClassSeen"));

it("explains twelve more activities in short texts in both languages", () => {
  expect(playTopics).toHaveLength(12);
  for (const language of ["sv", "en"] as const) for (const topic of playTopics) {
    const card = playTopicCards[language][topic];
    expect(card.title && card.text && card.tip, topic).toBeTruthy();
    expect(card.text.length + card.tip.length, topic).toBeLessThan(230);
  }
});
it("reads the examples as words and never as signs or letter names", () => {
  for (const language of ["sv", "en"] as const) for (const topic of playTopics)
    for (const part of spokenWordClassCard("x", wordClassCard(topic, language)!, language)) expect(part.text, topic).not.toMatch(/[=+–()]/);
});
it("shows and reads a card, and remembers that it has been closed", () => {
  const close = vi.fn(() => rememberWordClass("rhyme"));
  render(<WordClassCard wordClass="rhyme" language="sv" onClose={close} />);
  expect(screen.getByRole("dialog", { name: "Hitta rim" })).toHaveTextContent("katt – hatt");
  fireEvent.click(screen.getByRole("button", { name: "Hör förklaringen" }));
  expect(vi.mocked(speakText).mock.calls[0][0]).toContain("katt, hatt.");
  fireEvent.click(screen.getByRole("button", { name: "Jag förstår" }));
  expect(close).toHaveBeenCalled();
  expect(wordClassSeen("rhyme")).toBe(true);
  expect(wordClassSeen("syllables")).toBe(false);
});
it("finds the explanation of a category, and leaves the others alone", () => {
  expect(topicForCategory("math-ordinals")).toBe("ordinals");
  expect(topicForCategory("Djur")).toBeNull();
  expect(isPlayTopic("memory")).toBe(false);
});
