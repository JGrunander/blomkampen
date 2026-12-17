import { useLayoutEffect, type RefObject } from "react";

/** Fit the actual clue text, not the image, in compact common-sign rounds.
 * Never truncate a clue or shrink below the readable 12px logical size. */
export function useCompactSignClue(ref: RefObject<HTMLDivElement>, active: boolean, word: string) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!active || !root) return;
    let frame = 0;
    let disposed = false;
    let current: HTMLElement | null = null;
    let body: HTMLElement | null = null;
    let lastWidth = -1;
    const restore = () => {
      current?.style.removeProperty("font-size");
      current = null;
    };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(entries => {
      const width = entries[0]?.contentRect.width;
      if (width !== undefined && Math.abs(width - lastWidth) > .5) {
        lastWidth = width;
        schedule();
      }
    });
    function fit() {
      if (disposed || !root) return;
      const clue = root.querySelector<HTMLElement>(".hint-clue-text");
      const nextBody = root.querySelector<HTMLElement>(".hint-card-body");
      if (nextBody !== body) {
        observer?.disconnect();
        body = nextBody;
        lastWidth = -1;
        if (body) observer?.observe(body);
      }
      if (clue !== current) restore();
      current = clue;
      if (!clue || !clue.textContent?.trim()) return;
      clue.style.removeProperty("font-size");
      const max = parseFloat(getComputedStyle(clue).fontSize);
      if (!Number.isFinite(max) || max <= 12) return;
      const range = document.createRange();
      range.selectNodeContents(clue);
      const lines = () => {
        const tops: number[] = [];
        for (const rect of Array.from(range.getClientRects())) {
          if (rect.width > 0 && !tops.some(top => Math.abs(top - rect.top) < 1)) tops.push(rect.top);
        }
        return tops.length;
      };
      if (lines() <= 3) return;
      let low = 12, high = max;
      clue.style.fontSize = low + "px";
      if (lines() > 3) return; // Keep all text available at the minimum.
      for (let i = 0; i < 9; i++) {
        const mid = (low + high) / 2;
        clue.style.fontSize = mid + "px";
        if (lines() <= 3) low = mid; else high = mid;
      }
      clue.style.fontSize = low + "px";
    }
    function schedule() {
      if (disposed) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    }
    const mutations = typeof MutationObserver === "undefined" ? null : new MutationObserver(schedule);
    mutations?.observe(root, { subtree: true, childList: true, characterData: true });
    window.addEventListener("resize", schedule);
    document.fonts?.ready.then(schedule);
    fit();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      mutations?.disconnect();
      window.removeEventListener("resize", schedule);
      restore();
    };
  }, [ref, active, word]);
}
