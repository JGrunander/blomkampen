import RoundWordActions from "@/components/RoundWordActions";
import { useNewWordUndo } from "@/hooks/useNewWordUndo";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import type { ContentLanguage } from "@/content/validation";
import { reviewedSwedishBeginnerBanks, reviewedSwedishBeginnerIds, beginnerTaskId } from "@/content/beginnerSwedishReviewed";
import { reviewedEnglishBeginnerBanks, beginnerEnglishTaskId } from "@/content/beginnerEnglishReviewed";
import { beginnerVisibleKeys, type BeginnerLevel } from "@/content/beginnerThreeLevelPolicy";
import { activeBeginnerLevels, newBeginnerSession, beginnerCurrent, beginnerAdvance, beginnerPreFilled, type BeginnerSession } from "@/content/beginnerSession";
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
type BeginnerSoundPlayProps = {
  language: ContentLanguage;
  flowerType?: FlowerType;
  potType?: PotType;
  muted?: boolean;
};

export default function BeginnerSoundPlay(props: BeginnerSoundPlayProps) {
  // A new language is a new round session, including its alphabet and undo.
  // Never render the previous bank with the new language before effects run.
  return <BeginnerSoundPlaySession key={props.language} {...props} />;
}

function BeginnerSoundPlaySession({
  language,
  flowerType,
  potType,
  muted,
}: BeginnerSoundPlayProps) {
  const banks = language === "sv" ? reviewedSwedishBeginnerBanks : language === "en" ? reviewedEnglishBeginnerBanks : null;
  const availableLevels = banks ? activeBeginnerLevels(banks) : [];
  const [session, setSession] = useState<BeginnerSession | null>(() => banks ? newBeginnerSession(banks) : null);
  const level = session?.level ?? "easy";
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(() => new Set());
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [guessHistory, setGuessHistory] = useState<string[]>([]);
  const playbackToken = useRef(0);
  const [rowCount, setRowCount] = useState<RowCount>(3);
  const [audioIssue, setAudioIssue] = useState("");
  const newWordUndo = useNewWordUndo<{
    session: BeginnerSession | null; guessedLetters: Set<string>; wrongGuesses: number;
    guessHistory: string[]; audioIssue: string;
  }>(language);
  const current = banks && session ? beginnerCurrent(session,banks) : undefined;
  const english = language === "en";
  const title = english ? "Blomkampen beginner" : "Blomkampen nybörjare";
  const displayGuesses = useMemo(() => new Set([...guessedLetters,
    ...(banks && session ? beginnerPreFilled(session,banks) : [])]), [guessedLetters,banks,session]);
  const answer = current?.word ?? "";
  const correctLetters = useMemo(
    () => new Set([...displayGuesses].filter(letter => answer.includes(letter))),
    [displayGuesses, answer],
  );
  const won = Boolean(answer) && [...answer].every(letter => displayGuesses.has(letter));
  const choices = useMemo(
    () => banks && session ? beginnerVisibleKeys(beginnerCurrent(session,banks)) : new Set<string>(),
    [banks, session],
  );

  useEffect(() => {
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setGuessHistory([]);
    setAudioIssue("");
    playbackToken.current++;
    cancelSpeech();
    stopBornholmslekSuccessTone();
    return () => { cancelSpeech(); stopBornholmslekSuccessTone(); };
  }, [language]);

  const next = (nextLevel: BeginnerLevel = level) => {
    playbackToken.current++;
    cancelSpeech();
    stopBornholmslekSuccessTone();
    setAudioIssue("");
    if (banks && session) {
      setSession(beginnerAdvance(session,banks,nextLevel));
    }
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
      setSession(previous.session);
      setGuessedLetters(previous.guessedLetters);
      setWrongGuesses(previous.wrongGuesses);
      setGuessHistory(previous.guessHistory);
      setAudioIssue(previous.audioIssue);
      return;
    }
  };

  const handleNewWord = () => {
    newWordUndo.remember({ session, guessedLetters: new Set(guessedLetters),
      wrongGuesses, guessHistory: [...guessHistory], audioIssue });
    next();
  };

  const guess = useCallback((letter: string) => {
    if (!answer || won || displayGuesses.has(letter) || !choices.has(letter)) return;
    // Play the shared gentle Bornholmslek success chime only for the final
    // correct letter, directly inside the child’s key/click gesture.
    if (answer.includes(letter) && [...answer].every(key => key === letter || displayGuesses.has(key))) {
      playbackToken.current++;
      cancelSpeech();
      setAudioIssue("");
      playBornholmslekSuccessTone({ correct: true, alreadySolved: won, muted: Boolean(muted) });
    }
    setGuessedLetters(old => new Set(old).add(letter));
    setGuessHistory(old => [...old, letter]);
    if (!answer.includes(letter)) setWrongGuesses(count => count + 1);
  }, [answer, won, displayGuesses, choices, muted]);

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
      if (letter.length !== 1 || !choices.has(letter) || displayGuesses.has(letter) || won) return;
      event.preventDefault();
      guess(letter);
    };
    window.addEventListener("keydown", onPhysicalKey);
    return () => window.removeEventListener("keydown", onPhysicalKey);
  }, [choices, displayGuesses, guessHistory, won, guess, undo]);

  const playText = useCallback((text: string, failure: string) => {
    if (!current) return;
    const token = ++playbackToken.current;
    if (muted || isAudioMuted()) {
      cancelSpeech();
      setAudioIssue(english ? "Sound is off. Turn it on and press Listen again." : "Ljudet är avstängt. Slå på ljudet och tryck på Hör igen.");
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
  }, [current, language, muted, english]);

  const hear = useCallback(() => playText(current?.clue ?? "", english ? "The clue could not be read aloud. Read the text and try again." : "Ledtråden kunde inte läsas upp. Läs texten och försök igen."), [current, playText, english]);
  const hearAnswer = () => {
    if (won) playText(current?.spokenAnswer ?? answer, english ? "The word could not be read aloud. Try again." : "Ordet kunde inte läsas upp. Försök igen.");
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

  const taskId = (rowLevel: BeginnerLevel, word: string) => english ? beginnerEnglishTaskId(word,rowLevel) : beginnerTaskId(rowLevel,word);
  const taskIds = english && banks ? availableLevels.flatMap(rowLevel=>banks[rowLevel].map(row=>taskId(rowLevel,row.word))) : reviewedSwedishBeginnerIds;
  const levelLabels: Record<BeginnerLevel,string> = english ? { easy:"Easy", medium:"Medium", hard:"Hard" } : { easy:"Lätt", medium:"Medel", hard:"Svår" };
  return <section data-beginner-play="" data-beginner-level={level}
    data-beginner-task-ids={taskIds.join(" ")}
    data-beginner-level-ids={banks ? banks[level].map(row=>taskId(level,row.word)).join(" ") : undefined}
    data-beginner-current-id={taskId(level,current.word)} lang={language} aria-label={title} className="mx-auto w-full max-w-4xl flex flex-col items-center gap-3 px-2 text-center">
    <div className="beginner-hint hint-shell relative w-full max-w-xl rounded-3xl border-[3px] border-sky-200 bg-emerald-50/70 px-4 py-4 sm:px-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-left text-xl font-black text-foreground sm:text-2xl">{title}</h2>
        {availableLevels.length === 1 && <span className="text-sm font-bold">{levelLabels[level]}</span>}
        {availableLevels.length > 1 && <div role="group" aria-label={english ? "Choose level" : "Välj nivå"} className="flex flex-wrap justify-center gap-1">
          {availableLevels.map(value =>
            <button type="button" key={value} aria-pressed={level === value}
              className={"min-h-11 rounded-xl border-2 px-2.5 py-1 text-sm font-bold " +
                (level === value ? "border-emerald-700 bg-emerald-100 text-emerald-900" : "border-slate-300 bg-white text-foreground")}
              onClick={() => { if (level !== value) { newWordUndo.clear(); next(value); } }}>{levelLabels[value]}</button>)}
        </div>}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
        <p className="flex-1 text-lg sm:text-xl text-foreground">{current.clue}</p>
        <button type="button" aria-label={english ? "Hear the clue" : "Hör ledtråden"} onClick={hear}
          className="flex min-h-12 items-center gap-2 rounded-full bg-sky-500 px-4 font-extrabold text-white shadow-md hover:bg-sky-600">
          <Volume2 size={20} aria-hidden="true" /> {english ? "Listen" : "Hör"}
        </button>
      </div>
      {audioIssue && <p role="alert" className="mt-2 text-sm">{audioIssue}</p>}
    </div>

    <div className="beginner-flower"><div>
      <FlowerDisplay language={language} flowerType={flowerType} potType={potType}
        wrongGuesses={wrongGuesses} maxWrong={6} gameWon={won} sad={!won && wrongGuesses > 0} scale={1} />
    </div></div>

    <div className="flex w-full flex-col items-center">
      <div className="beginner-answer answer-and-mistakes grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-x-2 sm:gap-x-4">
        <div className="col-start-2">
          <WordDisplay language={language} word={answer} guessedLetters={displayGuesses} gameOver={won} />
        </div>
        <div className="flex flex-col items-center justify-self-start gap-1 text-xs font-bold text-red-500">
          <span className="rounded-full bg-red-500 px-3 py-1 text-white">{english ? "WRONG" : "FEL"}</span>
          <span aria-label={english ? wrongGuesses + " wrong out of 2" : wrongGuesses + " fel av två möjliga"}>{Array.from({length:2}, (_,i) => i < wrongGuesses ? "🔴" : "◯").join(" ")}</span>
        </div>
      </div>

      <Keyboard newWordControl={
        <RoundWordActions label={english ? "New word" : "Nytt ord"} undoLabel={english ? "Undo" : "Ångra"} onNewWord={handleNewWord}
          canUndo={newWordUndo.canUndo} onUndo={handleUndoNewWord} />
      } language={language} guessedLetters={displayGuesses} correctLetters={correctLetters}
        onGuess={guess} disabled={won} letterSize={1} rowCount={rowCount} onRowCountChange={setRowCount}
        userSetRowCount={true} visibleLetters={choices} />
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

  </section>;
}

