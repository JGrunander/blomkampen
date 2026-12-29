import { useEffect, useRef } from "react";
import { Lightbulb, Volume2, X } from "lucide-react";
import type { ContentLanguage } from "@/content/validation";
import { explanationTitle, spokenWordClassCard, wordClassCard, type ExplanationKey } from "@/content/wordClassCards";
import { isPlayTopic } from "@/content/playTopicCards";
import { getWordClassDescription } from "@/utils/wordClassHelper";
import { cancelSpeech, speakText } from "@/utils/speechHelper";
import SpeechSpeedControl from "./SpeechSpeedControl";
import "./WordClassCard.css";

const words = {
  sv: { hear: "Hör", hearAll: "Hör förklaringen", examples: "Till exempel", tip: "Knep", done: "Jag förstår", close: "Stäng" },
  en: { hear: "Listen", hearAll: "Hear the explanation", examples: "For example", tip: "Trick", done: "Got it", close: "Close" },
};

/** What a noun, a rhyme and so on is. It comes by itself the first time the word class or the activity is chosen. */
export default function WordClassCard({ wordClass, language, onClose }: { wordClass: ExplanationKey; language: ContentLanguage; onClose: () => void }) {
  const label = explanationTitle(wordClass, language), card = wordClassCard(wordClass, language);
  const text = words[language === "sv" ? "sv" : "en"];
  const done = useRef<HTMLButtonElement>(null);
  useEffect(() => { done.current?.focus({ preventScroll: true }); return () => cancelSpeech(); }, [wordClass, language]);
  const description = isPlayTopic(wordClass) ? "" : getWordClassDescription(wordClass, language);
  const read = () => {
    const parts = card && spokenWordClassCard(label, card, language);
    void speakText(parts ? parts.map(part => part.text.replace(/([^.!?…])$/u, "$1.")).join(" ") : `${label}. ${description}`,
      language, parts ? { recorded: parts } : undefined);
  };
  return (
    <div role="dialog" aria-label={label} lang={language} className="word-class-card" onKeyDown={event => { if (event.key === "Escape") onClose(); }}>
      <button type="button" className="word-class-card-close" aria-label={text.close} onClick={onClose}><X aria-hidden="true" strokeWidth={3} /></button>
      <h2>{label}</h2>
      <p className="word-class-card-text">{card?.text ?? description}</p>
      {card && <>
        {card.examples.length > 0 && <>
          <p className="word-class-card-heading">{text.examples}</p>
          <ul>{card.examples.map(([shown, , voice]) => <li key={shown} lang={voice}>{shown}</li>)}</ul>
        </>}
        <p className="word-class-card-tip"><Lightbulb aria-hidden="true" /><span><strong>{text.tip}:</strong> {card.tip}</span></p>
      </>}
      <div className="word-class-card-actions">
        <button type="button" className="word-class-card-hear" aria-label={text.hearAll} onClick={read}><Volume2 aria-hidden="true" />{text.hear}</button>
        <SpeechSpeedControl language={language} taskKey={wordClass} />
        <button ref={done} type="button" className="word-class-card-done" onClick={onClose}>{text.done}</button>
      </div>
    </div>
  );
}
