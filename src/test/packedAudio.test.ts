import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PART_PAUSE, playRecordedSpeech, withoutTail } from "@/utils/privateAudio";

type Player = { src: string; loop: boolean; onended: (() => void) | null; onerror: (() => void) | null; pause: ReturnType<typeof vi.fn> };
let players: Player[] = [], plays: string[] = [], blobs: Blob[] = [], play: () => Promise<void> = async () => {};
const settle = () => new Promise(resolve => setTimeout(resolve, 20));
const text = (blob: Blob) => new Promise(resolve => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.readAsText(blob); });
const file = (body: string, type = "audio/mpeg") => vi.fn(async () => new Response(body, { headers: { "content-type": type } }));
let number = 0;
/** A new name each time, because a file is remembered. */
const name = () => `/ljud/fil${++number}.mp3`;

beforeEach(() => {
  players = []; plays = []; blobs = []; play = async () => {};
  vi.stubGlobal("Audio", class { loop = false; onended = null; onerror = null; pause = vi.fn(); constructor(public src: string) { players.push(this); } play() { plays.push(this.src); return play(); } });
  // The test environment has no object addresses of its own.
  URL.createObjectURL = vi.fn((blob: Blob | MediaSource) => { blobs.push(blob as Blob); return "blob:" + blobs.length; });
  URL.revokeObjectURL = vi.fn();
});
afterEach(() => { vi.unstubAllGlobals(); });

it("starts one player in the tap, then plays exactly the chosen part of the file", async () => {
  const url = name(), fetcher = file("AAAkattBBB"); vi.stubGlobal("fetch", fetcher);
  const { done } = playRecordedSpeech([url + "#3-7"]);
  expect(plays).toHaveLength(1); expect(plays[0]).toMatch(/^data:audio\/wav/); expect(players[0].loop).toBe(true);
  await settle();
  expect(players).toHaveLength(1); expect(players[0]).toMatchObject({ src: "blob:1", loop: false });
  expect(await text(blobs[0])).toBe("katt");
  players[0].onended?.();
  expect(await done).toBe("spoken"); expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:1");
  playRecordedSpeech([url + "#0-3"]); await settle();
  expect(fetcher).toHaveBeenCalledOnce(); expect(await text(blobs[1])).toBe("AAA");
});
it.each([["a page instead of a recording", file("<html></html> och mycket mer", "text/html")], ["a file that is too short", file("ab")],
  ["no internet", vi.fn(async () => { throw new TypeError("offline"); })]])("reports %s, so that the device voice reads", async (_, fetcher) => {
  vi.stubGlobal("fetch", fetcher);
  expect(await playRecordedSpeech([name() + "#0-9"]).done).toBe("failed"); expect(players[0].pause).toHaveBeenCalled();
});
it("reports a blocked start and never plays afterwards", async () => {
  vi.stubGlobal("fetch", file("ljudfil")); play = () => Promise.reject(Object.assign(new Error(), { name: "NotAllowedError" }));
  expect(await playRecordedSpeech([name() + "#0-4"]).done).toBe("blocked"); await settle(); expect(plays).toHaveLength(1);
});
it("is not disturbed when the recording interrupts the silence", async () => {
  vi.stubGlobal("fetch", file("ljudfil")); let first = true;
  play = () => { const now = first; first = false; return now ? Promise.reject(Object.assign(new Error(), { name: "AbortError" })) : Promise.resolve(); };
  const { done } = playRecordedSpeech([name() + "#0-4"]); await settle(); players[0].onended?.(); expect(await done).toBe("spoken");
});
it("stays silent when it is stopped before the file has come", async () => {
  vi.stubGlobal("fetch", file("ljudfil")); const { stop } = playRecordedSpeech([name() + "#0-4"]); stop(); await settle();
  expect(plays).toHaveLength(1); expect(players[0].pause).toHaveBeenCalledOnce(); expect(blobs).toHaveLength(0);
});
it("halves the pause between a category and its clue, and only that one", async () => {
  const url = name(), fetcher = file("k".repeat(20000) + "l".repeat(20000) + "m".repeat(20000)); vi.stubGlobal("fetch", fetcher);
  const urls = [url + "#0-20000", url + "#20000-40000", url + "#40000-60000"], spy = vi.spyOn(globalThis, "setTimeout");
  const waits = () => spy.mock.calls.map(call => call[1]);
  const { stop } = playRecordedSpeech(urls, 1, true); await settle();
  // 18 frames of silence at the end of the category are left out.
  expect(blobs[0].size).toBe(20000 - 18 * 288);
  spy.mockClear(); players[0].onended?.(); expect(waits()).toEqual([0]); await settle();
  expect(blobs[1].size).toBe(20000);
  spy.mockClear(); players[0].onended?.(); expect(waits()).toEqual([PART_PAUSE]); stop();
  // A question and its word in Språklekar keep their pause and every byte.
  playRecordedSpeech(urls); await settle(); expect(blobs.at(-1)!.size).toBe(20000);
  spy.mockClear(); players[1].onended?.(); expect(waits()).toEqual([PART_PAUSE]); spy.mockRestore();
});
it("never cuts into a very short recording", () => {
  expect(withoutTail(5000, false)).toBe(5000); expect(withoutTail(20000, true)).toBe(20000 - 6 * 288);
});
