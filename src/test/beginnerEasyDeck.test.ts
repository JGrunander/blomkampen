import { describe, expect, it } from "vitest";
import { initialBeginnerEasyDeck, advanceBeginnerEasyDeck } from "@/content/beginnerEasyDeck";
import { beginnerSwedishWords, beginnerChoices } from "@/content/beginnerWords";

describe("existing Swedish Easy bank and non-replacing queue", () => {
  it("retains all 50 distinct reviewed source targets and five valid choices", () => {
    expect(new Set(beginnerSwedishWords.map(row => row.word)).size).toBe(50);
    for (const { word } of beginnerSwedishWords) {
      expect(word.length).toBe(3);
      const choices = beginnerChoices(word, Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ"));
      expect(choices.size).toBe(5);
      expect([...word].every(letter => choices.has(letter))).toBe(true);
    }
  });
  it("exhausts each bag and never repeats at a boundary even with identical shuffle", () => {
    const random = () => 0;
    let deck = initialBeginnerEasyDeck(50, random);
    let last = -1;
    for (let cycle = 0; cycle < 5; cycle++) {
      const seen = new Set<number>();
      for (let i = 0; i < 50; i++) {
        const current = deck.order[deck.next];
        expect(current).not.toBe(last);
        seen.add(current);
        last = current;
        deck = advanceBeginnerEasyDeck(deck, random);
      }
      expect(seen.size).toBe(50);
    }
  });
  it("swaps a forced boundary collision rather than dropping a target", () => {
    const order = [...Array.from({ length: 50 }, (_, i) => i).filter(i => i !== 1), 1];
    const next = advanceBeginnerEasyDeck({ order, next: 49 }, () => 0);
    expect(next.order[0]).not.toBe(1);
    expect(next.order[1]).toBe(1);
    expect(new Set(next.order).size).toBe(50);
  });
  it("does not mutate the undo snapshot and keeps empty banks closed", () => {
    const deck = initialBeginnerEasyDeck(50, () => 0);
    const saved = JSON.stringify(deck);
    const next = advanceBeginnerEasyDeck(deck, () => 0);
    expect(JSON.stringify(deck)).toBe(saved);
    expect(advanceBeginnerEasyDeck(deck, () => 0)).toEqual(next);
    const empty = initialBeginnerEasyDeck(0);
    expect(advanceBeginnerEasyDeck(empty)).toBe(empty);
  });
});
