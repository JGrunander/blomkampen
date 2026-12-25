import { useEffect, useRef, useState } from "react";
import type { ContentLanguage } from "@/content/validation";
import { soundPictureSyllables } from "@/content/soundPictureSyllables";

// Whole sentences keep their approved size and wrap between words. Everything
// else is a word (or a pair) that must stay readable on one single line.
const isSentence = (text: string) => text.trim().split(/\s+/u).length > 2;
const SYLLABLE_GAP = 0.063;

export function SoundPictureLabel({ text, language }: { text: string; language: ContentLanguage }) {
  const label = useRef<HTMLSpanElement>(null);
  const measure = useRef<HTMLSpanElement>(null);
  const [fit, setFit] = useState(1);
  const sentence = isSentence(text);

  useEffect(() => {
    const box = label.current;
    const ruler = measure.current;
    if (!box || !ruler) return;
    // Layout pixels, so the game's own zoom does not change the answer.
    const update = () => setFit(ruler.offsetWidth > box.offsetWidth && box.offsetWidth > 0
      ? Math.floor(box.offsetWidth / ruler.offsetWidth * 990) / 1000 : 1);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(box);
    observer.observe(ruler);
    return () => observer.disconnect();
  }, [text]);

  const syllables = soundPictureSyllables(language, text);
  return (
    <span ref={label} className="sound-picture-label" data-compact={fit < 1} data-sentence={sentence} aria-hidden="true">
      <span ref={measure} className="sound-picture-label-measure" data-text={text}
        style={{ paddingInlineEnd: `${(syllables.length - 1) * SYLLABLE_GAP}em` }} />
      <span className="sound-picture-label-text"
        style={sentence || fit === 1 ? undefined : { fontSize: `calc(var(--sound-label-size) * ${fit})` }}>
        {syllables.map((part, index) => (
          <span key={index} className="sound-picture-syllable">{part}</span>
        ))}
      </span>
    </span>
  );
}
