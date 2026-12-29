import { useEffect, type RefObject } from "react";

/** Nästa is as wide as Hör (owner decision 26 December), also in Vanliga uttryck (29 December). */
export function useNextAsWideAsHear(hearButton: RefObject<HTMLButtonElement>) {
  useEffect(() => {
    const hear = hearButton.current;
    const row = hear?.closest<HTMLElement>(".sound-play-compact-actions");
    if (!hear || !row) return;
    const measure = () => { if (hear.offsetWidth > 0) row.style.setProperty("--hear-width", hear.offsetWidth + "px"); };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(hear);
    return () => observer.disconnect();
  }, [hearButton]);
}
