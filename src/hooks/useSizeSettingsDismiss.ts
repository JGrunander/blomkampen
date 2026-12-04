import { useEffect, useRef } from "react";

export function useSizeSettingsDismiss(open: boolean, onDismiss: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);
  const leftTriggerRef = useRef<HTMLButtonElement>(null);
  const rightTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = [leftTriggerRef, rightTriggerRef]
      .map(ref => ref.current)
      .find(trigger => trigger?.contains(document.activeElement));
    const handlePointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if ([panelRef, leftTriggerRef, rightTriggerRef].some(ref => ref.current?.contains(event.target as Node))) return;
      onDismiss();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
      const focusInPanel = panelRef.current?.contains(document.activeElement);
      event.preventDefault();
      onDismiss();
      if (focusInPanel && opener?.isConnected) opener.focus();
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onDismiss]);

  return { panelRef, leftTriggerRef, rightTriggerRef };
}
