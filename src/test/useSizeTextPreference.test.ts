import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useSizeTextPreference } from "@/hooks/useSizeTextPreference";

describe("size reminder preference", () => {
  beforeEach(() => localStorage.clear());

  it("shows the reminder until the user dismisses it", () => {
    const { result } = renderHook(() => useSizeTextPreference());
    expect(result.current.hidden).toBe(false);
    act(() => result.current.hide());
    expect(result.current.hidden).toBe(true);
  });

  it("keeps the reminder hidden on subsequent visits", () => {
    const firstVisit = renderHook(() => useSizeTextPreference());
    act(() => firstVisit.result.current.hide());
    firstVisit.unmount();
    const nextVisit = renderHook(() => useSizeTextPreference());
    expect(nextVisit.result.current.hidden).toBe(true);
  });
});