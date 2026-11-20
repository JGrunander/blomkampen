import { useNewWordUndo } from "@/hooks/useNewWordUndo";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Volume2 } from "lucide-react";
import type { ContentLanguage } from "@/content/validation";
import { beginnerChoices, beginnerWords } from "@/content/beginnerWords";
import { swedishBeginnerDraftBanks, swedishMediumCandidates, swedishHardCandidates } from "@/content/beginnerSwedishThreeLevelDraft";
import { beginnerDraftReleaseReady, swedishThreeLevelReleaseReview } from "@/content/beginnerDraftReleaseGate";
import { beginnerVisibleKeys, type BeginnerLevel } from "@/content/beginnerThreeLevelPolicy";
import { newBeginnerSession, beginnerAdvance, beginnerCurrent, beginnerPreFilled, initialBeginnerEasyDeck, advanceBeginnerEasyDeck, type BeginnerSession, type BeginnerEasyDeck } from "@/content/beginnerSession";
import { alphabetFor } from "@/utils/gameLanguageRules";
import { isAudioMuted } from "@/utils/audioMute";
import { cancelSpeech, speakText } from "@/utils/speechHelper";
import { playBornholmslekSuccessTone, stopBornholmslekSuccessTone } from "@/utils/bornholmslekSuccessTone";
import FlowerDisplay, { type FlowerType, type PotType } from "@/components/FlowerDisplay";
import GameStatus from "@/components/GameStatus";
import WordDisplay from "@/components/WordDisplay";
import Keyboard, { type RowCount } from "@/components/Keyboard";
import { Button } from "@/components/ui/button";

/**
 * The final exercise inside Bornholmslek is visually a standard Blomkampen
 * round. It differs ONLY by its editorial three-letter bank and by exposing
 * 3 answer keys + 2 distractors at their existing alphabetical key positions.
 */
export default function BeginnerSoundPlay({
  language,
  hintLanguage = language,
  flowerType,
  potType,
  muted,
}: {
  language: ContentLanguage;
  hintLanguage?: ContentLanguage;
  flowerType?: FlowerType;
  potType?: PotType;
  muted?: boolean;
}) {
  const bank = beginnerWords[language] ?? [];
  // Drafts are present in GitHub, but must not become selectable game rounds
  // until all 100 new candidates AND the reviewed project build are approved.
  const threeLevelsApproved = beginnerDraftReleaseReady(
    swedishMediumCandidates, swedishHardCandidates, swedishThreeLevelReleaseReview,
  );
  const banks = language === "sv" && threeLevelsApproved ? swedishBeginnerDraftBanks : null;
  const [roundIndex, setRoundIndex] = useState(0);
  // The approved Easy-only 50-word bank still needs its own shuffled bag while
  // the 100 Medium/Hard draft words remain explicitly blocked from release.
  const [fallbackDeck, setFallbackDeck] = useState<BeginnerEasyDeck>(() => initialBeginnerEasyDeck(bank.length));
  // Avoid a second initial shuffle: that would change the first word after
  // React mounts and could trigger a second automatic clue playback.
  const fallbackDeckLanguage = useRef(language);
  const [session, setSession] = useState<BeginnerSession | null>(() => banks ? newBeginnerSession(banks) : null);
  const level:BeginnerLevel = session?.level ?? "easy";
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(() => new Set());
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [guessHistory, setGuessHistory] = useState<string[]>([]);
  const playbackToken = useRef(0);
  const [rowCount, setRowCount] = useState<RowCount>(3);
  const [audioIssue, setAudioIssue] = useState("");
  const newWordUndo = useNewWordUndo<{
    roundIndex: number; session:BeginnerSession | null; fallbackDeck:BeginnerEasyDeck; guessedLetters: Set<string>; wrongGuesses: number;
    guessHistory: string[]; audioIssue: string;
  }>(language);
  const current = banks && session ? beginnerCurrent(session, banks) : bank.length ? bank[fallbackDeck.order[fallbackDeck.next] ?? 0] : undefined;
  const answer = current?.word ?? "";
  // Lätt can safely prefill the first letter in the existing reviewed
  // Swedish 50-word bank even while new Medel/Svår source drafts are blocked.
  const fallbackFirst = !banks && language === "sv" && current?.word
    ? Array.from(current.word.normalize("NFC"))[0].toLocaleUpperCase("sv") : null;
  const displayGuesses = useMemo(() => new Set([
    ...guessedLetters, ...(banks && session ? beginnerPreFilled(session,banks) : fallbackFirst ? [fallbackFirst] : []),
  ]), [guessedLetters,banks,session,fallbackFirst]);
  const correctLetters = useMemo(
    () => new Set([...displayGuesses].filter(letter => answer.includes(letter))),
    [displayGuesses, answer],
  );
  const won = Boolean(answer) && [...answer].every(letter => displayGuesses.has(letter));
  const choices = useMemo(
    () => banks && session ? beginnerVisibleKeys(beginnerCurrent(session,banks)) :
       current ? beginnerChoices(current.word, Array.from(language === 'sv' ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ' : alphabetFor(language)), roundIndex) : new Set<string>(),
    [current, language, roundIndex, banks, session],
  );
  // The drafted 100 new Swedish words have not been translated into other clue languages.
  // A clue authored for the training language must never be pronounced as if
  // it were a translated clue in another language. Enable mixed pairs only
  // after a reviewed clue-by-clue mapping actually exists.
  const clueAvailable = hintLanguage === language;

  useEffect(() => {
    setRoundIndex(0);
    if (fallbackDeckLanguage.current !== language) {
      fallbackDeckLanguage.current = language;
      setFallbackDeck(initialBeginnerEasyDeck(bank.length));
      setSession(banks ? newBeginnerSession(banks) : null);
    }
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
    setRoundIndex(index => index + 1);
    setFallbackDeck(previous => banks ? previous : advanceBeginnerEasyDeck(previous));
    setSession(previous => previous && banks ? beginnerAdvance(previous,banks) : previous);
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setGuessHistory([]);
  };

  const handleNewWord = () => {
    const previous = newWordUndo.take();
    if (previous) {
      playbackToken.current++;
      cancelSpeech();
      stopBornholmslekSuccessTone();
      setRoundIndex(previous.roundIndex);
      setFallbackDeck(previous.fallbackDeck);
      setSession(previous.session);
      setGuessedLetters(previous.guessedLetters);
      setWrongGuesses(previous.wrongGuesses);
      setGuessHistory(previous.guessHistory);
      setAudioIssue(previous.audioIssue);
      return;
    }
    newWordUndo.remember({ roundIndex, session, fallbackDeck: {order:[...fallbackDeck.order],next:fallbackDeck.next}, guessedLetters: new Set(guessedLetters),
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

  const playText = useCallback((text: string, failure: string, voiceLanguage:ContentLanguage) => {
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
    void Promise.resolve(speakText(text, voiceLanguage)).then(result => {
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

  const hear = useCallback(() => { if (clueAvailable) playText(current?.clue ?? "", "Ledtråden kunde inte läsas upp. Läs texten och försök igen.",hintLanguage); }, [current,playText,hintLanguage,clueAvailable]);
  const hearAnswer = () => {
    if (won) playText(answer, "Ordet kunde inte läsas upp. Försök igen.",language);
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
  if (!current || !clueAvailable) {
    return <div role="status" lang={language} className="mx-auto max-w-lg rounded-3xl border-2 bg-white/90 p-6 text-center font-semibold">
      Blomkampen nybörjare – ord och ledtrådar för detta språk granskas fortfarande.
    </div>;
  }

  return <section data-beginner-play="" lang={language} aria-label="Blomkampen nybörjare" className="mx-auto w-full max-w-4xl flex flex-col items-center gap-3 px-2 text-center">
    <h2 className="text-xl sm:text-2xl font-black text-foreground">Blomkampen nybörjare</h2>
    {banks && <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Välj nivå">
      {([["easy","Lätt"],["medium","Medel"],["hard","Svår"]] as const).map(([value,label])=>(
        <button key={value} type="button" aria-pressed={level===value}
          className={"min-h-11 rounded-xl border-2 px-4 py-2 font-extrabold " + (level===value?"border-emerald-700 bg-emerald-100":"border-slate-300 bg-white")}
          onClick={()=>{
            if(level===value)return;
            newWordUndo.clear();
            playbackToken.current++;cancelSpeech();stopBornholmslekSuccessTone();
            setSession(old=>old && banks?beginnerAdvance(old,banks,value):old);
            setGuessedLetters(new Set());setWrongGuesses(0);setGuessHistory([]);setAudioIssue("");
          }}>{label}</button>
      ))}
    </div>}

    <div className="beginner-hint hint-shell relative w-full max-w-xl rounded-3xl border-[3px] border-sky-200 bg-emerald-50/70 px-4 py-4 sm:px-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-foreground">💡 Superlätt ledtråd</span>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={undo} disabled={won || guessHistory.length === 0}
            aria-label="Ångra senaste bokstaven"
            className="rounded-full border-2 border-purple-200 bg-white px-4 py-2 font-extrabold text-purple-950 disabled:opacity-40">
            ↶ Ångra
          </button>
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={handleNewWord}
                aria-label={newWordUndo.canUndo ? "Ångra nytt ord" : "Nytt ord"}
                className="h-10 sm:h-11 px-3.5 rounded-full border border-teal-400/50 gap-1.5 transition-all duration-200"
                style={{ background: 'linear-gradient(to right, #5BC0BE, #3A9E9B)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'linear-gradient(to right, #4aafad, #2f8d8a)'}
                onMouseLeave={e => e.currentTarget.style.background = 'linear-gradient(to right, #5BC0BE, #3A9E9B)'}
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <RotateCcw className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white" strokeWidth={3} />
                </div>
                <span className="font-extrabold text-white text-xs sm:text-sm">{newWordUndo.canUndo ? "↶ Ångra" : "Nytt ord"}</span>
              </Button>
        </div>
      </div>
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

    <div className="beginner-answer answer-and-mistakes flex flex-wrap items-end justify-center gap-4">
      <WordDisplay language={language} word={answer} guessedLetters={displayGuesses} gameOver={won} />
      <div className="flex flex-col items-center gap-1 text-xs font-bold text-red-500">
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
        onNewGame={next}
        fullPage
        onReplayWord={hearAnswer}
        replayIssue={audioIssue}
      />
    )}

    <div className="beginner-keyboard w-full">
      <Keyboard language={language} guessedLetters={displayGuesses} correctLetters={correctLetters}
        onGuess={guess} disabled={won} letterSize={1} rowCount={rowCount} onRowCountChange={setRowCount}
        userSetRowCount={true} visibleLetters={choices} />
    </div>

  </section>;
}

