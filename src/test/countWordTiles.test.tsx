import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { CountWordTiles, wordTileScale } from "@/components/CountWordTiles";

it("shrinks a word only when it does not fit, never by breaking it", () => {
  expect(wordTileScale(120, 200)).toBe(1);
  expect(wordTileScale(220, 120, 20)).toBe(0.495);
  const { container } = render(<CountWordTiles parts={["Rälsen", "glänser"]} />);
  const words = [...container.querySelectorAll("[data-count-word]")];
  expect(words.map(word => word.textContent)).toEqual(["Rälsen", "glänser"]);
  words.forEach(word => expect(word).toHaveClass("whitespace-nowrap"));
});
