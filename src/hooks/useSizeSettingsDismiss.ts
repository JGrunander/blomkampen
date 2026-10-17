import { useEffect, useRef } from "react";

export function useSizeSettingsDismiss(open: boolean, onDismiss: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);
  const leftTriggerRef = useRef<HTMLButtonElement>(null);
  const rightTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if ([panelRef, leftTriggerRef, rightTriggerRef].some(ref => ref.current?.contains(event.target as Node))) return;
      onDismiss();
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => document.removeEventListener("pointerdown", handlePointerDown, true);
  }, [open, onDismiss]);

  return { panelRef, leftTriggerRef, rightTriggerRef };
}