import RoundWordActions from "@/components/RoundWordActions";
import { useNewWordUndo } from "@/hooks/useNewWordUndo";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import type { ContentLanguage } from "@/content/validation";
import { beginnerChoices, beginnerWords } from "@/content/beginnerWords";
import { initialBeginnerEasyDeck, advanceBeginnerEasyDeck, type BeginnerEasyDeck } from "@/content/beginnerEasyDeck";
import { alphabetFor } from "@/utils/gameLanguageRules";
import { isAudioMuted } from "@/utils/audioMute";
import { cancelSpeech, speakText } from "@/utils/speechHelper";
import { playBornholmslekSuccessTone, stopBornholmslekSuccessTone } from "@/utils/bornholmslekSuccessTone";
import FlowerDisplay, { type FlowerType, type PotType } from "@/components/FlowerDisplay";
import GameStatus from "@/components/GameStatus";
import WordDisplay from "@/components/WordDisplay";
import Keyboard, { type RowCount } from "@/components/Keyboard";

/**
 * The final exercise inside Bornholmslek is visually a standard Blomkampen
 * round. It differs ONLY by its editorial three-letter bank and by exposing
 * 3 answer keys + 2 distractors at their existing alphabetical key positions.
 */
type BeginnerProps = {
  language: ContentLanguage;
  flowerType?: FlowerType;
  potType?: PotType;
  muted?: boolean;
};

// A language change creates a fresh session and invalidates its undo snapshot.
export default function BeginnerSoundPlay(props: BeginnerProps) {
  return <BeginnerRoundSession key={props.language} {...props} />;
}

function BeginnerRoundSession({
  language,
  flowerType,
  potType,
  muted,
}: BeginnerProps) {
  const bank = beginnerWords[language] ?? [];
  const [deck, setDeck] = useState(() => initialBeginnerEasyDeck(bank.length));
  const [roundIndex, setRoundIndex] = useState(0);
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(() => new Set());
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [guessHistory, setGuessHistory] = useState<string[]>([]);
  const playbackToken = useRef(0);
  const [rowCount, setRowCount] = useState<RowCount>(3);
  const [audioIssue, setAudioIssue] = useState("");
  const newWordUndo = useNewWordUndo<{
    deck: BeginnerEasyDeck; roundIndex: number; guessedLetters: Set<string>; wrongGuesses: number;
    guessHistory: string[]; audioIssue: string;
  }>(language);
  const current = bank[deck.order[deck.next]];
  const answer = current?.word ?? "";
  // The Easy starting letter is displayed but is not a player guess or undo history.
  const prefilled = Array.from(answer)[0];
  const displayedLetters = useMemo(() => prefilled ? new Set([prefilled, ...guessedLetters]) : guessedLetters, [prefilled, guessedLetters]);
  const correctLetters = useMemo(
    () => new Set([...displayedLetters].filter(letter => answer.includes(letter))),
    [displayedLetters, answer],
  );
  const won = Boolean(answer) && [...answer].every(letter => displayedLetters.has(letter));
  const choices = useMemo(
    () => current ? beginnerChoices(current.word, Array.from(language === 'sv' ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ' : alphabetFor(language)), roundIndex) : new Set<string>(),
    [current, language, roundIndex],
  );

  useEffect(() => {
    setRoundIndex(0);
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setGuessHistory([]);
    setAudioIssue("");
    playbackToken.current++;
    cancelSpeech();
    stopBornholmslekSuccessTone();
    return () => { cancelSpeech(); stopBornholmslekSuccessTone(); };
  }, [language]);

  const next = () => {
    playbackToken.current++;
    cancelSpeech();
    stopBornholmslekSuccessTone();
    setAudioIssue("");
    setDeck(advanceBeginnerEasyDeck(deck));
    setRoundIndex(index => index + 1);
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setGuessHistory([]);
  };

  const handleUndoNewWord = () => {
    const previous = newWordUndo.take();
    if (previous) {
      playbackToken.current++;
      cancelSpeech();
      stopBornholmslekSuccessTone();
      setDeck(previous.deck);
      setRoundIndex(previous.roundIndex);
      setGuessedLetters(previous.guessedLetters);
      setWrongGuesses(previous.wrongGuesses);
      setGuessHistory(previous.guessHistory);
      setAudioIssue(previous.audioIssue);
      return;
    }
  };

  const handleNewWord = () => {
    newWordUndo.remember({ deck, roundIndex, guessedLetters: new Set(guessedLetters),
      wrongGuesses, guessHistory: [...guessHistory], audioIssue });
    next();
  };

  const guess = useCallback((letter: string) => {
    if (!answer || won || displayedLetters.has(letter) || !choices.has(letter)) return;
    // Play the shared gentle Bornholmslek success chime only for the final
    // correct letter, directly inside the child’s key/click gesture.
    if (answer.includes(letter) && [...answer].every(key => key === letter || displayedLetters.has(key))) {
      playbackToken.current++;
      cancelSpeech();
      setAudioIssue("");
      playBornholmslekSuccessTone({ correct: true, alreadySolved: won, muted: Boolean(muted) });
    }
    setGuessedLetters(old => new Set(old).add(letter));
    setGuessHistory(old => [...old, letter]);
    if (!answer.includes(letter)) setWrongGuesses(count => count + 1);
  }, [answer, won, displayedLetters, choices, muted]);

  const undo = useCallback(() => {
    if (won || guessHistory.length === 0) return;
    const last = guessHistory[guessHistory.length - 1];
    setGuessHistory(old => old.slice(0, -1));
    setGuessedLetters(old => { const updated = new Set(old); updated.delete(last); return updated; });
    if (!answer.includes(last)) setWrongGuesses(count => Math.max(0, count - 1));
  }, [won, guessHistory, answer]);

  // The ordinary HangmanGame hardware listener intentionally ignores Bornholmslek.
  // Restore the same physical ABC guessing behavior for this beginner activity,
  // but NEVER accept an invisible key or intercept typing in another control.
  useEffect(() => {
    const onPhysicalKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof Element &&
          event.target.closest('input, textarea, [contenteditable="true"], [role="dialog"]')) return;
      if (event.key === "Backspace") {
        if (guessHistory.length > 0 && !won) {
          event.preventDefault();
          undo();
        }
        return;
      }
      const letter = event.key.normalize("NFC").toUpperCase();
      if (letter.length !== 1 || !choices.has(letter) || displayedLetters.has(letter) || won) return;
      event.preventDefault();
      guess(letter);
    };
    window.addEventListener("keydown", onPhysicalKey);
    return () => window.removeEventListener("keydown", onPhysicalKey);
  }, [choices, displayedLetters, guessHistory, won, guess, undo]);

  const playText = useCallback((text: string, failure: string) => {
    if (!current) return;
    const token = ++playbackToken.current;
    if (muted || isAudioMuted()) {
      cancelSpeech();
      setAudioIssue("Ljudet är avstängt. Slå på ljudet och tryck på Hör igen.");
      return;
    }
    setAudioIssue("");
    stopBornholmslekSuccessTone();
    cancelSpeech();
    void Promise.resolve(speakText(text, language)).then(result => {
      if (token !== playbackToken.current || isAudioMuted()) return;
      if (result === "unavailable" || result === "error") {
        setAudioIssue(failure);
      }
    }).catch(() => {
      if (token === playbackToken.current && !isAudioMuted()) {
        setAudioIssue(failure);
      }
    });
  }, [current, language, muted]);

  const hear = useCallback(() => playText(current?.clue ?? "", "Ledtråden kunde inte läsas upp. Läs texten och försök igen."), [current, playText]);
  const hearAnswer = () => {
    if (won) playText(answer, "Ordet kunde inte läsas upp. Försök igen.");
  };

  // A new word should speak automatically. Changing mute preferences must
  // NEVER replay the existing clue unexpectedly; Hör is the explicit replay.
  const latestHear = useRef(hear);
  latestHear.current = hear;
  useEffect(() => {
    if (!current) return;
    latestHear.current();
    return () => { playbackToken.current++; cancelSpeech(); stopBornholmslekSuccessTone(); };
  }, [current]);

  // Muting during speech must stop the current clue immediately. Unmuting
  // must not restart it: the child can explicitly press Hör when ready.
  useEffect(() => {
    if (muted || isAudioMuted()) {
      playbackToken.current++;
      cancelSpeech();
      stopBornholmslekSuccessTone();
    }
  }, [muted]);

  // Do not expose unreviewed or machine-translated content for a new language.
  if (!current) {
    return <div role="status" lang={language} className="mx-auto max-w-lg rounded-3xl border-2 bg-white/90 p-6 text-center font-semibold">
      Blomkampen nybörjare – ord och ledtrådar för detta språk granskas fortfarande.
    </div>;
  }

  return <section data-beginner-play="" lang={language} aria-label="Blomkampen nybörjare" className="mx-auto w-full max-w-4xl flex flex-col items-center gap-3 px-2 text-center">
    <h2 className="text-xl sm:text-2xl font-black text-foreground">Blomkampen nybörjare</h2>

    <div className="beginner-hint hint-shell relative w-full max-w-xl rounded-3xl border-[3px] border-sky-200 bg-emerald-50/70 px-4 py-4 sm:px-6 shadow-sm">
      <div className="text-left font-bold text-foreground">💡 Superlätt ledtråd</div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
        <p className="flex-1 text-lg sm:text-xl text-foreground">{current.clue}</p>
        <button type="button" aria-label="Hör ledtråden" onClick={hear}
          className="flex min-h-12 items-center gap-2 rounded-full bg-sky-500 px-4 font-extrabold text-white shadow-md hover:bg-sky-600">
          <Volume2 size={20} aria-hidden="true" /> Hör
        </button>
      </div>
      {audioIssue && <p role="alert" className="mt-2 text-sm">{audioIssue}</p>}
    </div>

    <div className="beginner-flower"><div>
      <FlowerDisplay language={language} flowerType={flowerType} potType={potType}
        wrongGuesses={wrongGuesses} maxWrong={6} gameWon={won} sad={!won && wrongGuesses > 0} scale={1} />
    </div></div>

    <div className="beginner-answer answer-and-mistakes grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-x-2 sm:gap-x-4">
      <div className="col-start-2">
        <WordDisplay language={language} word={answer} guessedLetters={displayedLetters} gameOver={won} />
      </div>
      <div className="flex flex-col items-center justify-self-start gap-1 text-xs font-bold text-red-500">
        <span className="rounded-full bg-red-500 px-3 py-1 text-white">FEL</span>
        <span aria-label={wrongGuesses + " fel av två möjliga"}>{Array.from({length:2}, (_,i) => i < wrongGuesses ? "🔴" : "◯").join(" ")}</span>
      </div>
    </div>

    {won && (
      <GameStatus
        gameWon={won}
        gameLost={false}
        word={answer}
        language={language}
        onNewGame={() => { newWordUndo.clear(); next(); }}
        fullPage
        onReplayWord={hearAnswer}
        replayIssue={audioIssue}
      />
    )}

    <div className="beginner-keyboard w-full">
      <Keyboard newWordControl={
        <RoundWordActions label="Nytt ord" undoLabel="Ångra" onNewWord={handleNewWord}
          canUndo={newWordUndo.canUndo} onUndo={handleUndoNewWord} />
      } language={language} guessedLetters={displayedLetters} correctLetters={correctLetters}
        onGuess={guess} disabled={won} letterSize={1} rowCount={rowCount} onRowCountChange={setRowCount}
        userSetRowCount={true} visibleLetters={choices} />
    </div>

  </section>;
}

