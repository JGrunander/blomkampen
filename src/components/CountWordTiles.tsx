import { useLayoutEffect, useRef } from "react";

const COLORS = ["bg-yellow-100 text-purple-950", "bg-sky-100 text-indigo-950", "bg-emerald-100 text-green-950", "bg-rose-100 text-fuchsia-950"];

/** Share of the normal size that lets a word (or a pair of words) fit on one line. */
export const wordTileScale = (needed: number, available: number, fixed = 0) =>
  needed <= available || needed <= fixed || available <= fixed ? 1
    : Math.floor((available - fixed) / (needed - fixed) * 990) / 1000;

/**
 * The words of a counted sentence, one tile each. A word is never broken inside
 * its tile: it keeps the normal size and shrinks only when it would not fit.
 */
export function CountWordTiles({ parts }: { parts: readonly string[] }) {
  const row = useRef<HTMLDivElement>(null);
  const pair = parts.length === 2;
  const key = parts.join("|");

  useLayoutEffect(() => {
    const element = row.current;
    if (!element) return;
    let width = -1;
    const fit = () => {
      // Layout pixels, so the game's own zoom does not change the answer.
      if (element.clientWidth === width) return;
      width = element.clientWidth;
      const style = getComputedStyle(element);
      const px = (value: string) => Number.parseFloat(value) || 0;
      const available = width - px(style.paddingLeft) - px(style.paddingRight);
      const words = [...element.querySelectorAll<HTMLElement>("[data-count-word]")];
      // Measure every word at its normal size before any of them is changed.
      words.forEach(word => { word.style.fontSize = ""; });
      const groups = words.map(word => word.parentElement!);
      const fixed = groups.map((group, index) => group.offsetWidth - words[index].offsetWidth + 18);
      const needed = groups.map(group => group.offsetWidth);
      const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
      const gap = px(style.columnGap);
      const scales = pair
        ? words.map(() => wordTileScale(sum(needed) + gap, available, sum(fixed) + gap))
        : needed.map((value, index) => wordTileScale(value, available, fixed[index]));
      words.forEach((word, index) => { if (scales[index] < 1) word.style.fontSize = `${scales[index]}em`; });
    };
    fit();
    void document.fonts?.ready.then(() => { width = -1; fit(); });
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, [key, pair]);

  return (
    <div ref={row} aria-hidden="true" data-count-word-tiles=""
      className={`flex max-w-full ${pair ? "flex-nowrap" : "flex-wrap"} items-center justify-center gap-x-1.5 gap-y-2 p-2 text-[1.875rem] font-black leading-snug sm:text-[2.34375rem]`}>
      {parts.map((part, index) => (
        <span key={index} className="inline-flex shrink-0 items-center gap-1.5">
          {index > 0 && <span className="shrink-0 font-black text-purple-950">|</span>}
          <span data-count-word="" className={"whitespace-nowrap rounded-lg border border-purple-300 px-2 py-1 text-center font-black " + COLORS[index % 4]}>
            {part}
          </span>
        </span>
      ))}
    </div>
  );
}
