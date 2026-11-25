import { useLayoutEffect, useState, type RefObject } from "react";

export interface GameFitMetrics {
  width: number;
  logicalWidth: number;
  availableHeight: number;
  contentHeight: number;
  large: boolean;
}

/** Fit the measured round and keep a readable minimum on very short screens. */
export function gameFitScale(metrics: GameFitMetrics): number {
  if (metrics.contentHeight <= 0) return 100;
  const maximum = metrics.large ? 135 : 100;
  const minimum = metrics.large ? 75 : 70;
  const widthScale = 100 * metrics.width / Math.max(1, metrics.logicalWidth);
  const heightScale = 100 * metrics.availableHeight / metrics.contentHeight;
  return Math.min(maximum, Math.max(minimum, Math.floor(Math.min(widthScale, heightScale))));
}

/** Widen only the ordinary landscape canvas; phones and portrait retain their profile. */
export function gameCanvasWidth(width: number, height: number, profile: "word" | "sound" = "word"): number {
  if (width < 768 || height < 500) return width;
  const limit = profile === "word" && width > height ? 1440 : 1100;
  return Math.min(limit, width - 24);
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
      contentHeight: 0, availableHeight: window.innerHeight - 16, large, autoScale: 100 };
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
      const availableHeight = Math.max(1, window.innerHeight - 16);
      const large = width >= 768 && window.innerHeight >= 500;
      const logicalWidth = gameCanvasWidth(width, window.innerHeight, profile);
      const contentHeight = element.offsetHeight;
      const key = `${logicalWidth}:${availableHeight}`;
      if (key !== viewportKey) { viewportKey = key; envelopeHeight = 0; }
      // Do not make controls grow/shrink with every short/long answer. Retain
      // the largest observed round until viewport or exercise profile changes.
      if (!element.querySelector('.size-panel[data-visible="true"]')) {
        envelopeHeight = Math.max(envelopeHeight, contentHeight);
      }
      const autoScale = gameFitScale({ width: large ? Math.max(1, width - 24) : width, logicalWidth,
        availableHeight, contentHeight: envelopeHeight, large });
      const next = { availableWidth: width, logicalWidth, contentHeight, availableHeight, large, autoScale };
      setFit(previous => Object.keys(next).every(key =>
        previous[key as keyof ScreenFit] === next[key as keyof ScreenFit]) ? previous : next);
    };
    const schedule = () => { if (disposed) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(host);
    observer?.observe(element);
    window.addEventListener("resize", schedule);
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
      window.removeEventListener("resize", schedule);
      document.removeEventListener("fullscreenchange", schedule);
      document.removeEventListener("webkitfullscreenchange", schedule);
      document.removeEventListener("MSFullscreenChange", schedule);
      element.removeEventListener("load", schedule, true);
    };
  }, [content, frame, layoutKey, profile]);

  return fit;
}

