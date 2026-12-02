import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import { objectSoundCopy } from "../content/objectSoundPlay";
import { isAudioMuted } from "../utils/audioMute";
import { speakText } from "../utils/speechHelper";
import type { ContentLanguage } from "../content/validation";

vi.mock("../components/FlowerDisplay", () => ({ default: () => null }));
vi.mock("../utils/audioMute", () => ({ isAudioMuted: vi.fn(() => false) }));
vi.mock("../utils/speechHelper", () => ({ cancelSpeech: vi.fn(), speakText: vi.fn() }));
const languages: ContentLanguage[] = ["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"];
type Clip = { onerror: (() => void) | null; pause: ReturnType<typeof vi.fn> };
let pending: { fail: (reason?: unknown) => void; clip: Clip }[];
beforeEach(() => {
  pending = [];
  vi.mocked(isAudioMuted).mockReturnValue(false);
  vi.mocked(speakText).mockResolvedValue("spoken");
  vi.stubGlobal("Audio", class {
    onerror: (() => void) | null = null;
    pause = vi.fn();
    play() {
      return new Promise<void>((_resolve, reject) => {
        pending.push({ fail: reject, clip: this });
      });
    }
  });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });
function playPicture() {
  const button = screen.getAllByRole("button").find(
    item => (item.getAttribute("aria-label") ?? "").includes(":")
  );
  if (!button) throw new Error("No object-sound picture replay control");
  fireEvent.click(button);
}
// Match the complete child-visible error, including the accessible status wrapper.
// Swedish intentionally uses an inline speaker icon and the short Hör label.
function hasClipError(language: ContentLanguage) {
  const copy = objectSoundCopy[language];
  const expected = language === "sv"
    ? "(Ljudet kunde inte spelas – tryck på ” Hör” igen)"
    : "(" + copy.error.replace(copy.play, label => '"' + label + '"') + ")";
  const normalize = (text: string) => text.replace(/\s+/gu, " ").trim();
  return screen.getAllByRole("status").some(status =>
    normalize(status.textContent ?? "") === normalize(expected));
}
describe("Bornholmslek: recorded audio error lifecycle", () => {
  for (const language of languages) for (const entry of ["primary", "picture"] as const) {
    it(`${language}/${entry}: rejects late errors after global mute without an event`, async () => {
      render(<SwedishSoundPlay language={language} trainingMode="listen" />);
      if (entry === "primary") fireEvent.click(
        screen.getByRole("button", { name: objectSoundCopy[language].play })
      );
      else playPicture();
      await waitFor(() => expect(pending).toHaveLength(1));
      vi.mocked(isAudioMuted).mockReturnValue(true);
      await act(async () => {
        pending[0].fail(new Error("Audio.play rejected after mute"));
        await Promise.resolve();
      });
      act(() => pending[0].clip.onerror?.());
      expect(hasClipError(language)).toBe(false);
    });
  }
  it("keeps useful errors when the clip actually fails while audio is on", async () => {
    render(<SwedishSoundPlay language="sv" trainingMode="listen" />);
    playPicture();
    await waitFor(() => expect(pending).toHaveLength(1));
    act(() => pending[0].clip.onerror?.());
    expect(hasClipError("sv")).toBe(true);
  });
  it("clears an existing error after component mute becomes true", async () => {
    const view = render(<SwedishSoundPlay language="sv" trainingMode="listen" />);
    playPicture();
    await waitFor(() => expect(pending).toHaveLength(1));
    act(() => pending[0].clip.onerror?.());
    expect(hasClipError("sv")).toBe(true);
    view.rerender(<SwedishSoundPlay language="sv" trainingMode="listen" muted />);
    expect(hasClipError("sv")).toBe(false);
    expect(pending[0].clip.pause).toHaveBeenCalled();
  });
  it("stops the pending clip and clears errors when exercise mode changes", async () => {
    const view = render(<SwedishSoundPlay language="sv" trainingMode="listen" />);
    playPicture();
    await waitFor(() => expect(pending).toHaveLength(1));
    act(() => pending[0].clip.onerror?.());
    expect(hasClipError("sv")).toBe(true);
    view.rerender(<SwedishSoundPlay language="sv" trainingMode="oddOnset" />);
    expect(hasClipError("sv")).toBe(false);
    expect(pending[0].clip.pause).toHaveBeenCalled();
  });
});
