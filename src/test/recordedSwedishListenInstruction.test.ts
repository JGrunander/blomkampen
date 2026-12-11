import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startSwedishListenInstruction } from "../utils/recordedSwedishListenInstruction";

class FakeAudio extends EventTarget {
  static instances: FakeAudio[] = [];
  pause = vi.fn();
  play = vi.fn().mockResolvedValue(undefined);
  constructor(public src: string) { super(); FakeAudio.instances.push(this); }
}
beforeEach(() => {
  FakeAudio.instances = [];
  vi.stubGlobal("Audio", FakeAudio);
});
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
describe("approved Swedish listening recording", () => {
  const prompt = "Vad är det som låter?";
  it("only replaces the exact Swedish instruction", () => {
    expect(startSwedishListenInstruction("en", prompt)).toBeNull();
    expect(startSwedishListenInstruction("sv", "Vad rimmar på?")).toBeNull();
    expect(FakeAudio.instances).toHaveLength(0);
  });
  it("waits for the recording to end", async () => {
    const playback = startSwedishListenInstruction("sv", prompt)!;
    const clip = FakeAudio.instances[0];
    expect(clip.play).toHaveBeenCalledTimes(1);
    let completed = false;
    void playback.result.then(() => { completed = true; });
    await Promise.resolve();
    expect(completed).toBe(false);
    clip.dispatchEvent(new Event("ended"));
    await expect(playback.result).resolves.toBe("spoken");
  });
  it("allows fallback when audio fails", async () => {
    const playback = startSwedishListenInstruction("sv", prompt)!;
    const clip = FakeAudio.instances[0];
    clip.dispatchEvent(new Event("error"));
    await expect(playback.result).resolves.toBe("error");
    expect(clip.pause).toHaveBeenCalledTimes(1);
  });
  it("cancels without reporting a late completion or error", async () => {
    const playback = startSwedishListenInstruction("sv", prompt)!;
    const clip = FakeAudio.instances[0];
    playback.cancel();
    clip.dispatchEvent(new Event("ended"));
    clip.dispatchEvent(new Event("error"));
    await expect(playback.result).resolves.toBe("cancelled");
    expect(clip.pause).toHaveBeenCalledTimes(1);
  });
  it("falls back if the recording stalls", async () => {
    vi.useFakeTimers();
    const playback = startSwedishListenInstruction("sv", prompt)!;
    await vi.advanceTimersByTimeAsync(10000);
    await expect(playback.result).resolves.toBe("error");
  });
});
