import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { soundPlayRounds } from "../content/swedishSoundPlayWords";
import { speakText } from "../utils/speechHelper";

vi.mock("@/components/FlowerDisplay", () => ({ default: () => <div /> }));
vi.mock("@/utils/speechHelper", () => ({ speakText: vi.fn(), cancelSpeech: vi.fn() }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

it("plays every old and new round, repeats audio, handles mistakes and loops", async () => {
  render(<SwedishSoundPlay />);
  fireEvent.click(screen.getByRole("button", { name: "Starta Bornholmslek" }));
  for (const [index, [question, answer, options]] of soundPlayRounds.entries()) {
    // Let timers, animation cleanup and the test runner process queued work.
    if (index % 25 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.getByRole("heading", { name: question })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Lyssna igen" }));
    expect(speakText).toHaveBeenLastCalledWith(question, "sv");
    if (index === 10) {
      const wrong = options.find((word) => word !== answer)!;
      fireEvent.click(screen.getByRole("button", { name: wrong }));
      expect(screen.getByRole("status")).toHaveTextContent(`Det är ${wrong}. Försök igen.`);
      expect(screen.queryByRole("button", { name: "Nästa lek" })).toBeNull();
    }
    fireEvent.click(screen.getByRole("button", { name: answer }));
    expect(screen.getByRole("status")).toHaveTextContent(`Rätt! ${answer}.`);
    for (const option of options) expect(screen.getByRole("button", { name: option })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: index === soundPlayRounds.length - 1 ? "Spela igen" : "Nästa lek" }));
  }
  expect(screen.getByRole("heading", { name: soundPlayRounds[0][0] })).toBeTruthy();
}, 180000);

it("preserves mute for questions and answer feedback", () => {
  render(<SwedishSoundPlay muted />);
  fireEvent.click(screen.getByRole("button", { name: "Starta Bornholmslek" }));
  fireEvent.click(screen.getByRole("button", { name: "Lyssna igen" }));
  fireEvent.click(screen.getByRole("button", { name: "stol" }));
  expect(speakText).not.toHaveBeenCalled();
});
