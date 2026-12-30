import { useEffect, useRef, useState } from "react";
import type { ContentLanguage } from "@/content/validation";
import soundLabelBreaks from "@/content/soundLabelBreaks.json";
import { soundPictureSyllables } from "@/content/soundPictureSyllables";

// Whole sentences keep their approved size and wrap between words. Everything
// else is a word (or a pair) that is shown on one line, or on two when one line
// would make it smaller than it was before.
const isSentence = (text: string) => text.trim().split(/\s+/u).length > 2;
const SYLLABLE_GAP = 0.063;
const HYPHEN = 0.4;
const SMALLEST_ONE_LINE = 0.87;

// Where a long word may be divided when its syllables are not already listed.
const breaks = soundLabelBreaks as Record<string, Record<string, number>>;

/** The parts between which a label may be divided, in reading order and with the original spelling. */
export function soundLabelParts(language: ContentLanguage, text: string): string[] {
  if (/\s/u.test(text.trim())) return text.trim().match(/\S*\s|\S+/gu)!;
  const syllables = soundPictureSyllables(language, text);
  const at = breaks[language]?.[text];
  return syllables.length > 1 || !at ? syllables : [text.slice(0, at), text.slice(at)];
}

/** A compound is divided only between its words (Hand-klappning), also when its syllables are coloured. */
export function soundLabelBreak(language: ContentLanguage, text: string): number | undefined {
  const at = breaks[language]?.[text];
  if (!at) return undefined;
  let length = 0;
  const index = soundLabelParts(language, text).findIndex(part => (length += part.length) === at);
  return index < 0 ? undefined : index + 1;
}

interface Fit { scale: number; breakAt: number }
const FULL: Fit = { scale: 1, breakAt: 0 };

/** Chooses one line, or the most even break between two parts. Widths are in the same unit as box. */
export function fitSoundLabel(widths: readonly number[], box: number, gap: number, hyphen: number,
  smallest = SMALLEST_ONE_LINE, only?: number): Fit {
  const width = (from: number, to: number) => widths.slice(from, to).reduce((sum, part) => sum + part, 0) + gap * (to - from - 1);
  const scaleFor = (size: number) => size > box ? Math.floor(box / size * 990) / 1000 : 1;
  const one: Fit = { scale: scaleFor(width(0, widths.length)), breakAt: 0 };
  if (one.scale >= smallest) return one;
  let best = one;
  let shortest = Infinity;
  for (let at = 1; at < widths.length; at += 1) {
    if (only !== undefined && at !== only) continue;
    const longest = Math.max(width(0, at) + hyphen, width(at, widths.length));
    if (longest < shortest) { shortest = longest; best = { scale: scaleFor(longest), breakAt: at }; }
  }
  return best.scale > one.scale ? best : one;
}

export function SoundPictureLabel({ text, language }: { text: string; language: ContentLanguage }) {
  const label = useRef<HTMLSpanElement>(null);
  const measure = useRef<HTMLSpanElement>(null);
  const [fit, setFit] = useState(FULL);
  const sentence = isSentence(text);
  const syllables = soundPictureSyllables(language, text);
  const parts = soundLabelParts(language, text);
  // Pairs of words and languages written without hyphens are divided without one.
  const plain = /\s/u.test(text.trim()) || ["ja", "ko", "zh-Hans"].includes(language);
  const colored = syllables.length > 1;
  const key = parts.join("|");
  const only = soundLabelBreak(language, text);

  useEffect(() => {
    const box = label.current;
    const ruler = measure.current;
    if (!box || !ruler) return;
    // Layout pixels, so the game's own zoom does not change the answer.
    const update = () => {
      const widths = [...ruler.children].map(part => (part as HTMLElement).offsetWidth);
      const style = getComputedStyle(box);
      const size = Number.parseFloat(style.fontSize) || 0;
      const smallest = Number.parseFloat(style.getPropertyValue("--sound-label-one-line")) || SMALLEST_ONE_LINE;
      const next = box.offsetWidth > 0
        ? fitSoundLabel(widths, box.offsetWidth, colored ? size * SYLLABLE_GAP : 0, plain ? 0 : size * HYPHEN, smallest, only) : FULL;
      setFit(now => now.scale === next.scale && now.breakAt === next.breakAt ? now : next);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(box);
    observer.observe(ruler);
    return () => observer.disconnect();
  }, [key, colored, plain, only]);

  const breakAt = sentence || fit.breakAt >= parts.length ? 0 : fit.breakAt;
  const shown = breakAt ? parts : syllables;
  const hyphen = !plain && !/[-/]$/u.test(parts[breakAt - 1] ?? "") && !parts[breakAt]?.startsWith("(");
  const syllable = (part: string, index: number) =>
    <span key={index} className="sound-picture-syllable" data-even={colored && index % 2 === 1 || undefined}>{part}</span>;
  return (
    <span ref={label} className="sound-picture-label" data-compact={fit.scale < 1} data-sentence={sentence}
      data-lines={breakAt ? 2 : undefined} aria-hidden="true">
      <span ref={measure} className="sound-picture-label-measure">
        {parts.map((part, index) => <span key={index} data-text={part} />)}
      </span>
      <span className="sound-picture-label-text" data-colored={colored || undefined}
        style={sentence || fit.scale === 1 ? undefined : { fontSize: `calc(var(--sound-label-size) * ${fit.scale})` }}>
        {breakAt ? <>
          <span className="sound-picture-line" data-hyphen={hyphen || undefined}>{shown.slice(0, breakAt).map(syllable)}</span>
          <span className="sound-picture-line">{shown.slice(breakAt).map((part, index) => syllable(part, index + breakAt))}</span>
        </> : shown.map(syllable)}
      </span>
    </span>
  );
}
