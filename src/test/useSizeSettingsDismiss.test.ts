import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useSizeSettingsDismiss } from "@/hooks/useSizeSettingsDismiss";

describe("size settings outside dismissal", () => {
  it.each(["mouse", "touch", "pen"])("dismisses an open panel on an outside %s press", pointerType => {
    const dismiss = vi.fn();
    renderHook(() => useSizeSettingsDismiss(true, dismiss));
    const event = new Event("pointerdown", { bubbles: true });
    Object.defineProperty(event, "pointerType", { value: pointerType });
    act(() => document.body.dispatchEvent(event));
    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it("keeps size controls and both flower triggers interactive", () => {
    const dismiss = vi.fn();
    const { result, unmount } = renderHook(() => useSizeSettingsDismiss(true, dismiss));
    const panel = document.createElement("div");
    const slider = document.createElement("input");
    panel.append(slider);
    const left = document.createElement("button");
    const right = document.createElement("button");
    document.body.append(panel, left, right);
    Object.assign(result.current.panelRef, { current: panel });
    Object.assign(result.current.leftTriggerRef, { current: left });
    Object.assign(result.current.rightTriggerRef, { current: right });
    for (const target of [slider, left, right]) {
      act(() => target.dispatchEvent(new Event("pointerdown", { bubbles: true })));
    }
    expect(dismiss).not.toHaveBeenCalled();
    unmount();
    panel.remove(); left.remove(); right.remove();
  });

  it("does not dismiss when already closed or after unmount", () => {
    const dismiss = vi.fn();
    const { rerender, unmount } = renderHook(({ open }) => useSizeSettingsDismiss(open, dismiss), { initialProps: { open: false } });
    act(() => document.body.dispatchEvent(new Event("pointerdown", { bubbles: true })));
    expect(dismiss).not.toHaveBeenCalled();
    rerender({ open: true });
    unmount();
    act(() => document.body.dispatchEvent(new Event("pointerdown", { bubbles: true })));
    expect(dismiss).not.toHaveBeenCalled();
  });
});