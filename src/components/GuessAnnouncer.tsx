import { useEffect, useRef, useState } from 'react';
import type { ContentLanguage } from '@/content/validation';

interface Props { word: string; guessed: ReadonlySet<string>; wrong: number; maxWrong?: number; over: boolean; uiLanguage: ContentLanguage }

/** Tells a screen reader what the colours and the flower show: if the letter was right, and how far the word has come. */
export default function GuessAnnouncer({ word, guessed, wrong, maxWrong, over, uiLanguage }: Props) {
  const [message, setMessage] = useState('');
  const previous = useRef({ word, guessed });
  useEffect(() => {
    const before = previous.current;
    previous.current = { word, guessed };
    if (before.word !== word || !guessed.size || over) { setMessage(''); return; }
    const added = [...guessed].filter(letter => !before.guessed.has(letter));
    if (!added.length) return;
    const text = (sv: string, en: string) => uiLanguage === 'sv' ? sv : en;
    const letters = [...word].filter(letter => /\p{L}/u.test(letter)), found = letters.filter(letter => guessed.has(letter)).length;
    const right = added.find(letter => word.includes(letter)), letter = right ?? added[0];
    setMessage(right
      ? text(`${letter} finns i ordet. ${found} av ${letters.length} bokstäver är klara.`, `${letter} is in the word. ${found} of ${letters.length} letters are done.`)
      : text(`${letter} finns inte i ordet.`, `${letter} is not in the word.`)
        + (maxWrong ? text(` ${wrong} fel av ${maxWrong}.`, ` ${wrong} wrong out of ${maxWrong}.`) : ''));
  }, [word, guessed, wrong, maxWrong, over, uiLanguage]);
  return <p aria-live="polite" aria-atomic="true" className="sr-only" data-guess-announcer="">{message}</p>;
}
