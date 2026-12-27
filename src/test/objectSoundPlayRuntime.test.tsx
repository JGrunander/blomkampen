import React from "react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {act, cleanup, fireEvent, render, screen, waitFor} from "@testing-library/react";
import SwedishSoundPlay from "../pages/SwedishSoundPlay";
import {objectSoundCopy, objectSoundRounds, objectSound} from "../content/objectSoundPlay";
import type {ContentLanguage} from "../content/validation";
import {speakText} from "../utils/speechHelper";
import {isAudioMuted} from "../utils/audioMute";
import {expectedReplayAudioStatus} from "./soundChallengeUiTestSupport";
vi.mock("@/components/FlowerDisplay", () => ({default: () => <div/>}));
vi.mock("@/components/SoundPlayModePicker", () => ({soundPracticeLabel: () => ""}));
vi.mock("@/utils/speechHelper", () => ({speakText:vi.fn(),cancelSpeech:vi.fn()}));
vi.mock("@/utils/audioMute", () => ({isAudioMuted:vi.fn(() => false)}));
vi.mock("@/content/soundRoundQueue", async (importOriginal) => ({...await importOriginal<typeof import("../content/soundRoundQueue")>(),createSoundPlayDeck:(rounds:unknown[])=>rounds}));
let sources:string[];
let pause:ReturnType<typeof vi.fn>;
beforeEach(() => {
  sources=[]; pause=vi.fn();
  vi.mocked(isAudioMuted).mockReturnValue(false);
  vi.mocked(speakText).mockResolvedValue("spoken");
  vi.stubGlobal("Audio",class {
    play=vi.fn().mockResolvedValue(undefined); pause=pause;
    constructor(src:string) {sources.push(src);}
  });
});
afterEach(() => {cleanup();vi.clearAllMocks();vi.unstubAllGlobals();});
describe("picture buttons play object sounds", () => {
  describe("distinguishes environmental audio from the clue-reading control across all 12 languages", () => {
    it("mentions the actual visible Play action in every locale's sound-error and mute guidance", () => {
    const locales=Object.keys(objectSoundCopy) as ContentLanguage[];
    expect(locales).toHaveLength(12);
    for (const language of locales) {
      const copy=objectSoundCopy[language];
      expect(copy.error).toContain(copy.play);
      expect(copy.muted).toContain(copy.play);
    }
  });
  it("keeps Spanish when instruction speech is unavailable but the recorded sound can play", async () => {
    vi.mocked(speakText).mockResolvedValueOnce("unavailable");
    render(<SwedishSoundPlay language="es" trainingMode="listen"/>);
    await waitFor(()=>expect(screen.getByText(/No se pudo leer la instrucción en voz alta/).textContent).toContain("No se pudo leer la instrucción"));
    expect(sources).toHaveLength(1);
  });
  it("keeps Spanish on a rejected instruction-voice promise and still starts the recorded sound", async () => {
    vi.mocked(speakText).mockRejectedValueOnce(new Error("speech unavailable"));
    render(<SwedishSoundPlay language="es" trainingMode="listen"/>);
    await waitFor(()=>expect(screen.getByText(/No se pudo leer la instrucción en voz alta/)).toBeTruthy());
    expect(sources).toHaveLength(1);
  });
  it("does not display delayed instruction voice errors after global mute", async () => {
    let rejectSpeech!: (reason?: unknown) => void;
    vi.mocked(speakText).mockImplementationOnce(() => new Promise<Awaited<ReturnType<typeof speakText>>>((_resolve, reject) => {
      rejectSpeech = reject;
    }));
    render(<SwedishSoundPlay language="es" trainingMode="listen"/>);
    fireEvent.click(screen.getByRole("button", {name: objectSoundCopy.es.play}));
    vi.mocked(isAudioMuted).mockReturnValue(true);
    await act(async () => { rejectSpeech(new Error("voice rejected after global mute")); });
    expect(screen.queryByText(/No se pudo leer la instrucción en voz alta/)).toBeNull();
    expect(sources).toHaveLength(0);
  });
  it("validates the local Play action text for every supported sound language", () => {
    for (const language of Object.keys(objectSoundCopy) as ContentLanguage[]) {
      expect(objectSoundCopy[language].play.length).toBeGreaterThan(0);
      expect(objectSoundCopy[language].play).not.toBe("Hör Ledtråden");
      expect(objectSoundCopy[language].play).not.toBe("Listen to the clue");
    }
  });
  });
  for (const language of Object.keys(objectSoundCopy) as ContentLanguage[]) {
    it(language + ": shows the matching primary playback action when muted", () => {
      render(<SwedishSoundPlay language={language} trainingMode="listen" muted/>);
      fireEvent.click(screen.getByRole("button",{name:objectSoundCopy[language].play}));
      expect(screen.getByText(expectedReplayAudioStatus(objectSoundCopy[language].muted, objectSoundCopy[language].play))).toBeTruthy();
      expect(sources).toHaveLength(0);
    });
  }
  it("shows the same localized clip error for main playback after a failed audio promise", async () => {
    vi.stubGlobal("Audio",class {
      onerror:((event?:unknown)=>void)|null=null;
      pause=vi.fn();
      play=vi.fn().mockRejectedValue(new Error("clip failed"));
    });
    render(<SwedishSoundPlay language="fi" trainingMode="listen"/>);
    fireEvent.click(screen.getByRole("button",{name:objectSoundCopy.fi.play}));
    await waitFor(()=>expect(screen.getByText(expectedReplayAudioStatus(objectSoundCopy.fi.error, objectSoundCopy.fi.play))).toBeTruthy());
  });
  for (const language of Object.keys(objectSoundCopy) as ContentLanguage[]) {
    it(language + ": plays the selected picture's clip without reading its name", async () => {
      render(<SwedishSoundPlay language={language} trainingMode="listen"/>);
      expect(sources).toHaveLength(0);
      const soundButton = screen.getByRole("button", {name: objectSoundCopy[language].play});
      expect(soundButton.textContent).toBe(language === "sv" ? "Hör" : language === "en" ? "Listen" : objectSoundCopy[language].play);
      fireEvent.click(soundButton);
      await waitFor(()=>expect(sources).toHaveLength(1));
      expect(sources[0]).toContain("phone.mp3");
      const round=objectSoundRounds(language)[0];
      const available = objectSoundRounds(language).map(item => item[1]);
      const visible = available.filter(word => screen.getAllByRole("button").some(button => button.getAttribute("aria-label")?.endsWith(": "+word)));
      expect(visible).toHaveLength(3);
      expect(visible).toContain(round[1]);
      for (const word of visible) {
        vi.mocked(speakText).mockClear();
        const button=screen.getAllByRole("button").find(button=>button.getAttribute("aria-label")?.endsWith(": "+word));
        expect(button).toBeTruthy();
        fireEvent.click(button!);
        expect(sources.at(-1)).toContain(objectSound(language, word)!.clip+".mp3");
        expect(speakText).not.toHaveBeenCalled();
      }
      expect(pause).toHaveBeenCalled();
    });
  }
  it("keeps every sound silent when muted", () => {
    render(<SwedishSoundPlay language="sv" trainingMode="listen" muted/>);
    fireEvent.click(screen.getByRole("button",{name:"Spela upp: Telefon"}));
    expect(sources).toHaveLength(0);
    expect(speakText).not.toHaveBeenCalled();
  });
});
