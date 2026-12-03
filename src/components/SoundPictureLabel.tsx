import { useEffect, useRef, useState } from "react";
import type { ContentLanguage } from "@/content/validation";
import { soundPictureSyllables } from "@/content/soundPictureSyllables";

export function SoundPictureLabel({ text, language }: { text: string; language: ContentLanguage }) {
  const label = useRef<HTMLSpanElement>(null);
  const measure = useRef<HTMLSpanElement>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const box = label.current;
    const ruler = measure.current;
    if (!box || !ruler) return;
    const update = () => setCompact(ruler.getBoundingClientRect().width > box.getBoundingClientRect().width);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(box);
    observer.observe(ruler);
    return () => observer.disconnect();
  }, [text]);

  const syllables = soundPictureSyllables(language, text);
  return (
    <span ref={label} className="sound-picture-label" data-compact={compact} aria-hidden="true">
      <span ref={measure} className="sound-picture-label-measure" data-text={text} />
      <span className="sound-picture-label-text">
        {syllables.map((part, index) => (
          <span key={index} className="sound-picture-syllable">{part}</span>
        ))}
      </span>
    </span>
  );
}
