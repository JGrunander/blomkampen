import React from "react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {cleanup, fireEvent, render, screen, waitFor} from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import {objectSoundCopy, objectSoundRounds} from "../content/objectSoundPlay";
import type {ContentLanguage} from "../content/validation";
import {speakText} from "../utils/speechHelper";
vi.mock("@/components/FlowerDisplay", () => ({default: () => <div/>}));
vi.mock("@/components/SoundPlayModePicker", () => ({soundPracticeLabel: () => ""}));
vi.mock("@/utils/speechHelper", () => ({speakText:vi.fn(),cancelSpeech:vi.fn()}));
vi.mock("@/content/soundRoundQueue", () => ({createSoundPlayDeck:(rounds:unknown[])=>rounds}));
let sources:string[];
let pause:ReturnType<typeof vi.fn>;
beforeEach(() => {
  sources=[]; pause=vi.fn();
  vi.mocked(speakText).mockResolvedValue("spoken");
  vi.stubGlobal("Audio",class {
    play=vi.fn().mockResolvedValue(undefined); pause=pause;
    constructor(src:string) {sources.push(src);}
  });
});
afterEach(() => {cleanup();vi.clearAllMocks();vi.unstubAllGlobals();});
describe("picture buttons play object sounds", () => {
  it("distinguishes environmental audio from the clue-reading control across all 12 languages", () => {
    for (const language of Object.keys(objectSoundCopy) as ContentLanguage[]) {
      expect(objectSoundCopy[language].play.length).toBeGreaterThan(0);
      expect(objectSoundCopy[language].play).not.toBe("Hör Ledtråden");
      expect(objectSoundCopy[language].play).not.toBe("Listen to the clue");
    }
  });
  for (const language of Object.keys(objectSoundCopy) as ContentLanguage[]) {
    it(language + ": plays the selected picture's clip without reading its name", async () => {
      render(<SwedishSoundPlay language={language} trainingMode="listen"/>);
      expect(sources).toHaveLength(0);
      const soundButton = screen.getByRole("button", {name: objectSoundCopy[language].play});
      expect(soundButton.textContent).toBe(objectSoundCopy[language].play);
      fireEvent.click(soundButton);
      await waitFor(()=>expect(sources).toHaveLength(1));
      expect(sources[0]).toContain("knock.mp3");
      const round=objectSoundRounds(language)[0];
      const expected=["knock","guitar","engine"];
      for (const [index,word] of round[2].entries()) {
        vi.mocked(speakText).mockClear();
        const button=screen.getAllByRole("button").find(button=>button.getAttribute("aria-label")?.endsWith(": "+word));
        expect(button).toBeTruthy();
        fireEvent.click(button!);
        expect(sources.at(-1)).toContain(expected[index]+".mp3");
        expect(speakText).not.toHaveBeenCalled();
      }
      expect(pause).toHaveBeenCalled();
    });
  }
  it("keeps every sound silent when muted", () => {
    render(<SwedishSoundPlay language="sv" trainingMode="listen" muted/>);
    fireEvent.click(screen.getByRole("button",{name:"Spela upp: Dörr"}));
    expect(sources).toHaveLength(0);
    expect(speakText).not.toHaveBeenCalled();
  });
});
