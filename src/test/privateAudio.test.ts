import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setSpeechSpeed } from "@/utils/speechSpeed";

const lookup = vi.hoisted(() => ({ url: undefined as string | undefined }));
vi.mock("@/utils/privateAudio", async original => ({
  ...(await original<typeof import("@/utils/privateAudio")>()),
  recordedSpeech: () => lookup.url,
}));
import { cancelSpeech, speakText } from "@/utils/speechHelper";
const { recordedSpeech } = await vi.importActual<typeof import("@/utils/privateAudio")>("@/utils/privateAudio");

type Player = { src: string; playbackRate: number; volume: number; preservesPitch: boolean; onended?: () => void; onerror?: () => void; pause: ReturnType<typeof vi.fn> };
let players: Player[] = [];
let play: () => Promise<void> = async () => {};
const speak = vi.fn((utterance: { onstart?: () => void; onend?: () => void }) => { utterance.onstart?.(); utterance.onend?.(); });

beforeEach(() => {
  players = []; play = async () => {}; lookup.url = "/ljud/a.mp3"; speak.mockClear(); setSpeechSpeed(100);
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
  it("finds only the exact text in the right language", () => {
    const list = { effects: {}, speech: { sv: { "vad rimmar på? … brygga": "/ljud/b.mp3" } } };
    expect(recordedSpeech(" Vad rimmar på? … Brygga", "sv", list)).toBe("/ljud/b.mp3");
    expect(recordedSpeech("brygga", "sv", list)).toBeUndefined();
    expect(recordedSpeech("Vad rimmar på? … brygga", "en", list)).toBeUndefined();
    expect(recordedSpeech("constructor", "sv", list)).toBeUndefined();
  });
});
