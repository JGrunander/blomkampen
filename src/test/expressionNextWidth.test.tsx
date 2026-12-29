import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import ExpressionPlay from "@/pages/ExpressionPlay";

vi.mock("@/utils/speechHelper", () => ({ cancelSpeech: vi.fn(), speakText: vi.fn().mockResolvedValue("spoken") }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it("makes Nästa as wide as Hör in Vanliga uttryck", () => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(93);
  render(<ExpressionPlay language="sv" muted />);
  const row = screen.getByRole("button", { name: "Nästa" }).closest<HTMLElement>(".sound-play-compact-actions");
  expect(row?.style.getPropertyValue("--hear-width")).toBe("93px");
});
