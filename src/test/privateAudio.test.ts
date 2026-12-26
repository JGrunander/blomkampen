import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setSpeechSpeed } from "@/utils/speechSpeed";

const lookup = vi.hoisted(() => ({ urls: undefined as string[] | undefined }));
vi.mock("@/utils/privateAudio", async original => ({
  ...(await original<typeof import("@/utils/privateAudio")>()),
  recordedParts: () => lookup.urls,
}));
import { cancelSpeech, speakText } from "@/utils/speechHelper";
const { recordedParts, recordedSpeech } = await vi.importActual<typeof import("@/utils/privateAudio")>("@/utils/privateAudio");

type Player = { src: string; playbackRate: number; volume: number; preservesPitch: boolean; onended?: () => void; onerror?: () => void; pause: ReturnType<typeof vi.fn> };
let players: Player[] = [];
let play: () => Promise<void> = async () => {};
const speak = vi.fn((utterance: { onstart?: () => void; onend?: () => void }) => { utterance.onstart?.(); utterance.onend?.(); });

beforeEach(() => {
  players = []; play = async () => {}; lookup.urls = ["/ljud/a.mp3"]; speak.mockClear(); setSpeechSpeed(100);
  vi.stubGlobal("Audio", class { playbackRate = 1; volume = 1; preservesPitch = false; pause = vi.fn(); constructor(public src: string) { players.push(this); } play() { return play(); } });
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
  Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { speak, cancel: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn(),
    getVoices: () => [{ name: "Svenska", lang: "sv-SE", localService: true }] } });
});
afterEach(() => { cancelSpeech(); vi.unstubAllGlobals(); });

describe("approved recordings", () => {
  it("plays the recording instead of the device voice, at the chosen speed", async () => {
    setSpeechSpeed(70);
    const result = speakText("Hunden sover.", "sv");
    expect(players[0]).toMatchObject({ src: "/ljud/a.mp3", playbackRate: 0.7, preservesPitch: true });
    players[0].onended?.();
    expect(await result).toBe("spoken");
    expect(speak).not.toHaveBeenCalled();
  });
  it("uses the device voice when the recording can not be fetched", async () => {
    const result = speakText("Hunden sover.", "sv");
    players[0].onerror?.();
    expect(await result).toBe("spoken");
    expect(speak).toHaveBeenCalledOnce();
  });
  it("does not start the device voice when the browser blocks sound", async () => {
    play = () => Promise.reject(Object.assign(new Error("blocked"), { name: "NotAllowedError" }));
    expect(await speakText("Hunden sover.", "sv")).toBe("error");
    expect(speak).not.toHaveBeenCalled();
  });
  it("stops at once when something else is played", async () => {
    const first = speakText("Hunden sover.", "sv");
    const second = speakText("Katten sover.", "sv");
    expect(await first).toBe("cancelled");
    expect(players[0].pause).toHaveBeenCalledOnce();
    players[1].onended?.();
    expect(await second).toBe("spoken");
    expect(speak).not.toHaveBeenCalled();
  });
  it("plays the parts in order with one player and a pause, and stops during the pause", async () => {
    vi.useFakeTimers();
    try {
      lookup.urls = ["/ljud/fraga.mp3", "/ljud/katt.mp3"]; setSpeechSpeed(50);
      const result = speakText("Vad rimmar på? … katt", "sv");
      expect(players[0].src).toBe("/ljud/fraga.mp3");
      players[0].onended?.();
      vi.advanceTimersByTime(899);
      expect(players[0].src).toBe("/ljud/fraga.mp3");
      vi.advanceTimersByTime(1);
      expect(players[0]).toMatchObject({ src: "/ljud/katt.mp3", playbackRate: 0.5 });
      players[0].onended?.();
      expect(await result).toBe("spoken");
      expect(players).toHaveLength(1);
      const stopped = speakText("Vad rimmar på? … katt", "sv");
      players[1].onended?.();
      cancelSpeech();
      expect(await stopped).toBe("cancelled");
      vi.advanceTimersByTime(5000);
      expect(players[1].src).toBe("/ljud/fraga.mp3");
    } finally { vi.useRealTimers(); }
  });
  it("uses parts only when every part is recorded, and the whole text first", () => {
    const list = { effects: {}, speech: { sv: { "vad rimmar på?": "/1", katt: "/2", "vad rimmar på? … katt": "/3", "börjar?": "/4" } } };
    expect(recordedParts("Vad rimmar på? … katt", "sv", list)).toEqual(["/3"]);
    expect(recordedParts("Börjar? … Katt … katt", "sv", list)).toEqual(["/4", "/2", "/2"]);
    expect(recordedParts("Börjar? … hund", "sv", list)).toBeUndefined();
    expect(recordedParts("hund", "sv", list)).toBeUndefined();
  });
  it("finds only the exact text in the right language", () => {
    const list = { effects: {}, speech: { sv: { "vad rimmar på? … brygga": "/ljud/b.mp3" } } };
    expect(recordedSpeech(" Vad rimmar på? … Brygga", "sv", list)).toBe("/ljud/b.mp3");
    expect(recordedSpeech("Vad rimmar på? … Brygga", "sv", { effects: {}, speech: { sv: {} } })).toBeUndefined();
    expect(recordedSpeech("Banan.", "sv", { effects: {}, speech: { sv: { banan: "/ljud/banan.mp3" } } })).toBe("/ljud/banan.mp3");
    expect(recordedSpeech("brygga", "sv", list)).toBeUndefined();
    expect(recordedSpeech("Vad rimmar på? … brygga", "en", list)).toBeUndefined();
    expect(recordedSpeech("constructor", "sv", list)).toBeUndefined();
  });
});
