import { afterEach, beforeEach, expect, it, vi } from "vitest";

type Spoken = { text: string; lang: string; voice?: unknown; onstart?: () => void; onend?: () => void };
let spoken: Spoken[], voices: { lang: string; name: string; localService: boolean }[], starts: (index: number) => boolean;
beforeEach(() => {
  vi.useFakeTimers(); vi.resetModules(); spoken = []; voices = []; starts = () => true;
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
  vi.stubGlobal("speechSynthesis", { getVoices: () => voices, cancel: vi.fn(), resume: vi.fn(), speaking: false, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    speak: (utterance: Spoken) => { spoken.push(utterance); if (starts(spoken.length)) { utterance.onstart?.(); utterance.onend?.(); } } });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it("reads a text without a recording also when the phone never lists its voices", async () => {
  const { speakText } = await import("@/utils/speechHelper");
  const result = speakText("A pet that meows.", "en");
  await vi.advanceTimersByTimeAsync(1500);
  expect(await result).toBe("spoken");
  expect(spoken).toMatchObject([{ text: "A pet that meows.", lang: "en-GB" }]);
});

it("tries once more when the phone never starts to read", async () => {
  voices = [{ lang: "en-GB", name: "A", localService: true }]; starts = index => index === 2;
  const { speakText, SPEECH_START_LIMIT } = await import("@/utils/speechHelper");
  const result = speakText("A pet that meows.", "en");
  await vi.advanceTimersByTimeAsync(SPEECH_START_LIMIT + 200);
  expect(await result).toBe("spoken");
  expect(spoken).toHaveLength(2);
});

it("never reads English with a voice for another language", async () => {
  voices = [{ lang: "sv-SE", name: "B", localService: true }];
  const { speakText } = await import("@/utils/speechHelper");
  const result = speakText("A pet that meows.", "en");
  await vi.advanceTimersByTimeAsync(1500);
  expect(await result).toBe("unavailable");
  expect(spoken).toEqual([]);
});
