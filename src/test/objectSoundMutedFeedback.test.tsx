import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { objectSoundCopy } from "../content/objectSoundPlay";
import { isAudioMuted } from "../utils/audioMute";
import { speakText } from "../utils/speechHelper";
import type { ContentLanguage } from "../content/validation";

vi.mock("../components/FlowerDisplay", () => ({ default: () => null }));
vi.mock("../utils/audioMute", () => ({ isAudioMuted: vi.fn(() => false) }));
vi.mock("../utils/speechHelper", () => ({ cancelSpeech: vi.fn(), speakText: vi.fn() }));

const locales: ContentLanguage[] = ["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"];
beforeEach(() => { vi.mocked(isAudioMuted).mockReturnValue(false); vi.mocked(speakText).mockReset(); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function clickFirstObjectPicture(container: ReturnType<typeof render>) {
  const replay = container.container.querySelector<HTMLButtonElement>(".sound-play-picture-option > button.sound-play-picture-replay");
  if (!replay) throw new Error("No accessible environmental picture replay control");
  expect(replay).toBeVisible();
  expect(replay.getAttribute("aria-label")).toContain(":");
  fireEvent.click(replay);
}

function expectMutedMessage(result: ReturnType<typeof render>, language: ContentLanguage) {
  // The actual status wraps the localized command in quotes and the message in parentheses.
  const copy = objectSoundCopy[language];
  const expected = "(" + copy.muted.replace(copy.play, label => '"' + label + '"') + ")";
  const statuses = result.getAllByRole("status");
  expect(statuses.some(status => status.textContent?.trim() === expected)).toBe(true);
}

describe("Bornholmslek: explicit feedback for muted environmental picture replay", () => {
  for (const language of locales) {
    it(`${language}: gives its own mute message instead of a silent no-op`, () => {
      const audio = vi.fn(); vi.stubGlobal("Audio", audio);
      const result = render(<SwedishSoundPlay language={language} trainingMode="listen" muted />);
      clickFirstObjectPicture(result);
      expectMutedMessage(result, language);
      expect(audio).not.toHaveBeenCalled();
      expect(speakText).not.toHaveBeenCalled();
    });
  }
  it("also reports global audio mute in Swedish while leaving the clip unplayed", () => {
    const audio = vi.fn(); vi.stubGlobal("Audio", audio);
    vi.mocked(isAudioMuted).mockReturnValue(true);
    const result = render(<SwedishSoundPlay language="sv" trainingMode="listen" />);
    clickFirstObjectPicture(result);
    expectMutedMessage(result, "sv");
    expect(audio).not.toHaveBeenCalled();
    expect(speakText).not.toHaveBeenCalled();
  });
});
