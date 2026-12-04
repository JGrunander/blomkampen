import { useLayoutEffect, useState, type RefObject } from "react";

export interface GameFitMetrics {
  width: number;
  logicalWidth: number;
  availableHeight: number;
  contentHeight: number;
  large: boolean;
  profile?: "word" | "sound";
}

/** Keep native text/touch sizes on short screens; overflow remains reachable. */
export function gameFitScale(metrics: GameFitMetrics): number {
  if (metrics.contentHeight <= 0) return 100;
  // Keep touch targets usable; overflow is preferable to illegible controls.
  const minimum = metrics.large ? .8 : .85;
  const maximum = metrics.large ? 1.5 : 1;
  return Math.floor(Math.max(minimum, Math.min(maximum,
    metrics.width / Math.max(1, metrics.logicalWidth),
    metrics.availableHeight / metrics.contentHeight,
  )) * 100);
}

/** Widen only the ordinary landscape canvas; phones and portrait retain their profile. */
export function gameCanvasWidth(width: number, height: number, profile: "word" | "sound" = "word"): number {
  if (width < 768 || height < 500) return width;
  const limit = profile === "word" && width > height ? 1200 : 1000;
  return Math.min(limit, width - 24);
}

/** Measure the natural content, excluding the elastic bottom anchor. */
export function intrinsicGameHeight(element: HTMLElement): number {
  const previous = element.style.getPropertyValue("min-height");
  const priority = element.style.getPropertyPriority("min-height");
  try {
    element.style.setProperty("min-height", "0px", "important");
    return element.offsetHeight;
  } finally {
    if (previous) element.style.setProperty("min-height", previous, priority);
    else element.style.removeProperty("min-height");
  }
}

interface ScreenFit {
  availableWidth: number;
  logicalWidth: number;
  contentHeight: number;
  availableHeight: number;
  large: boolean;
  autoScale: number;
}

export function useGameScreenFit(
  frame: RefObject<HTMLDivElement>,
  content: RefObject<HTMLDivElement>,
  layoutKey: string,
  profile: "word" | "sound" = "word",
): ScreenFit {
  const [fit, setFit] = useState<ScreenFit>(() => {
    const width = document.documentElement.clientWidth || window.innerWidth;
    const large = width >= 768 && window.innerHeight >= 500;
    return { availableWidth: width, logicalWidth: gameCanvasWidth(width, window.innerHeight, profile),
      contentHeight: 0, availableHeight: (window.visualViewport?.height ?? window.innerHeight) - 16, large, autoScale: 100 };
  });

  useLayoutEffect(() => {
    const element = content.current;
    const host = frame.current?.parentElement;
    if (!element || !host) return;
    let raf = 0;
    let disposed = false;
    let envelopeHeight = 0;
    let viewportKey = "";
    const measure = () => {
      if (disposed) return;
      const width = host.clientWidth;
      const availableHeight = Math.max(1, (window.visualViewport?.height ?? window.innerHeight) - 16);
      const large = width >= 768 && window.innerHeight >= 500;
      const logicalWidth = gameCanvasWidth(width, window.innerHeight, profile);
      const contentHeight = element.offsetHeight;
      const naturalHeight = intrinsicGameHeight(element);
      const key = `${logicalWidth}:${availableHeight}`;
      if (key !== viewportKey) { viewportKey = key; envelopeHeight = 0; }
      // Do not make controls grow/shrink with every short/long answer. Retain
      // the largest observed round until viewport or exercise profile changes.
      if (!element.querySelector('.size-panel[data-visible="true"]')) envelopeHeight = Math.max(envelopeHeight, naturalHeight);
      const autoScale = gameFitScale({ width: Math.max(1, width - (large ? 24 : 0)), logicalWidth,
        availableHeight, contentHeight: envelopeHeight, large, profile });
      const next = { availableWidth: width, logicalWidth, contentHeight, availableHeight, large, autoScale };
      setFit(previous => Object.keys(next).every(key =>
        previous[key as keyof ScreenFit] === next[key as keyof ScreenFit]) ? previous : next);
    };
    const schedule = () => { if (disposed) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(host);
    observer?.observe(element);
    // The anchored outer height can stay constant when a clue wraps.
    const mutations = typeof MutationObserver === 'undefined' ? null : new MutationObserver(schedule);
    mutations?.observe(element, { childList: true, subtree: true, characterData: true });
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    document.addEventListener("fullscreenchange", schedule);
    document.addEventListener("webkitfullscreenchange", schedule);
    document.addEventListener("MSFullscreenChange", schedule);
    // Font/image loading changes layout without changing the viewport.
    element.addEventListener("load", schedule, true);
    document.fonts?.ready.then(schedule);
    measure();
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer?.disconnect();
      mutations?.disconnect();
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      document.removeEventListener("fullscreenchange", schedule);
      document.removeEventListener("webkitfullscreenchange", schedule);
      document.removeEventListener("MSFullscreenChange", schedule);
      element.removeEventListener("load", schedule, true);
    };
  }, [content, frame, layoutKey, profile]);

  return fit;
}

