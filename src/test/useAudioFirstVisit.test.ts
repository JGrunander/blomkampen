import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAudioFirstVisit } from "@/hooks/useAudioFirstVisit";

describe("audio introduction per device", () => {
  beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); });

  it("allows the introduction on a new device", () => {
    const { result } = renderHook(() => useAudioFirstVisit());
    expect(result.current).toBe(true);
  });

  it("does not repeat the introduction on subsequent visits", () => {
    const first = renderHook(() => useAudioFirstVisit());
    first.unmount();
    const next = renderHook(() => useAudioFirstVisit());
    expect(next.result.current).toBe(false);
  });

  it("logs unavailable storage without preventing use", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Unavailable"); });
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { result } = renderHook(() => useAudioFirstVisit());
    expect(result.current).toBe(true);
    expect(warning).toHaveBeenCalledWith("Could not read audio introduction preference", expect.any(Error));
  });
});