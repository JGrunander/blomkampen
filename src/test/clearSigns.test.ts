import { afterEach, beforeEach, expect, it } from "vitest";
import { publishedWords } from "@/content/catalog";
import { isWaitingSign, waitingSigns } from "@/content/clearSigns";
import { wordMatchesFilter } from "@/utils/wordSelection";

const KEY = "blomkampen.qa.wholeBank";
beforeEach(() => localStorage.removeItem(KEY));
afterEach(() => localStorage.setItem(KEY, "1"));
const signs = () => publishedWords("sv").filter(word => word.category.includes("Teckenspråk Vanliga"));

it("offers only the signs with a clear picture, and saves the others", () => {
  const offered = signs().filter(word => wordMatchesFilter(word, { type: "category", categoryKey: "Teckenspråk Vanliga" }));
  expect(offered).toHaveLength(20);
  for (const word of offered) expect(waitingSigns.has(word.word)).toBe(false);
  for (const word of waitingSigns) expect(signs().some(sign => sign.word === word), word).toBe(true);
});
it("does not touch the same words in other categories", () => {
  const dogs = publishedWords("sv").filter(word => word.word === "HUND" && !word.category.includes("Teckenspråk"));
  expect(dogs.length).toBeGreaterThan(0);
  for (const dog of dogs) expect(isWaitingSign(dog)).toBe(false);
});
it("keeps them in the whole bank for the checks", () => {
  localStorage.setItem(KEY, "1");
  expect(signs().some(isWaitingSign)).toBe(false);
});
