import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import ExpressionPlay from "@/pages/ExpressionPlay";
import { commonExpressions } from "@/content/commonExpressions";

vi.mock("@/utils/speechHelper", () => ({ cancelSpeech: vi.fn(), speakText: vi.fn().mockResolvedValue("spoken") }));
afterEach(cleanup);

it.each([["en", "sv"], ["sv", "en"]] as const)("writes %s first and then %s in every box, once the answer is right", (learns, knows) => {
  render(<ExpressionPlay language={learns} uiLanguage={knows} muted />);
  const boxes = () => [...document.querySelectorAll<HTMLElement>("[data-expression]")];
  expect(boxes()).toHaveLength(3);
  for (const box of boxes()) expect(box.textContent).toBe("");
  const answer = document.querySelector<HTMLElement>("[data-expression-play]")!.dataset.expressionPlay!;
  fireEvent.click(document.querySelector(`[data-expression="${answer}"]`)!);
  for (const box of boxes()) {
    const phrase = commonExpressions.find(item => item.id === box.dataset.expression)!;
    expect([...box.querySelectorAll("[lang]")].map(line => [line.getAttribute("lang"), line.textContent])).toEqual([[learns, phrase[learns]], [knows, phrase[knows]]]);
  }
  expect(screen.getAllByRole("button", { name: /^(Spela upp|Play)/ })).toHaveLength(3);
});
