import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { soundChallengePictureLabel } from "../content/soundChallengeVoiceCopy";
import type { ContentLanguage } from "../content/validation";

// Isolate answer visibility from flower animations and real speech devices.
vi.mock("../components/FlowerDisplay", () => ({
  default: () => null,
}));

const languages: ContentLanguage[] = [
  "sv", "en", "fi", "nb", "da", "de", "es", "fr", "sr", "zh-Hans", "ja", "ko",
];
const modes = ["oddOnset", "removePart"] as const;

afterEach(() => cleanup());

describe("Bornholmslek: no challenge answers exposed before a choice", () => {
  for (const language of languages) for (const mode of modes) {
    it(`${language}/${mode}: picture labels stay neutral until the task is solved`, () => {
      const { container } = render(
        <SwedishSoundPlay language={language} trainingMode={mode} muted />
      );
      const buttons = [...container.querySelectorAll<HTMLButtonElement>("button[aria-label]")]
        .filter(button => [0, 1, 2].some(index =>
          button.getAttribute("aria-label") === soundChallengePictureLabel(language, index, "picture")
        ));
      expect(buttons).toHaveLength(3);
      for (const [index, button] of buttons.entries()) {
        expect(button.getAttribute("aria-label")).toBe(
          soundChallengePictureLabel(language, index, "picture")
        );
        expect(button.querySelector(".sound-picture-label")).toBeNull();
      }
      // Wrong answers may be retried. After the right one, the labels can
      // become visible and buttons stop accepting guesses.
      for (const button of buttons) {
        if (!button.disabled) fireEvent.click(button);
      }
      for (const button of buttons) {
        expect(button.disabled).toBe(true);
        const label = button.querySelector(".sound-picture-label");
        expect(label?.textContent).toBeTruthy();
        expect(button.getAttribute("aria-label")).toContain(label!.textContent);
      }
    });
  }
});
