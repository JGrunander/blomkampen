import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Volume2 } from "lucide-react";
import FlowerDisplay, { type FlowerType, type PotType } from "@/components/FlowerDisplay";
import RoundUndoButton from "@/components/RoundUndoButton";
import SpeechSpeedControl from "@/components/SpeechSpeedControl";
import { Button } from "@/components/ui/button";
import { expressionPicture, expressionRounds, type Expression, type ExpressionLanguage, type ExpressionRound, expressionAnswerLanguage } from "@/content/commonExpressions";
import { useNewWordUndo } from "@/hooks/useNewWordUndo";
import { useNextAsWideAsHear } from "@/hooks/useNextAsWideAsHear";
import { isAudioMuted } from "@/utils/audioMute";
import { playBornholmslekSuccessTone, stopBornholmslekSuccessTone } from "@/utils/bornholmslekSuccessTone";
import { cancelSpeech, speakText } from "@/utils/speechHelper";

const copy = {
  sv: { name: "Vanliga uttryck", question: "Vad betyder det?", hear: "Hör", next: "Nästa", undo: "Ångra", play: "Spela upp", picture: "Bild", right: "Rätt!", wrong: "Försök igen.",
    muted: "Ljudet är avstängt. Slå på ljudet och tryck på Hör igen.", failed: "Ljudet kunde inte spelas. Tryck på Hör igen." },
  en: { name: "Common phrases", question: "What does it mean?", hear: "Listen", next: "Next", undo: "Undo", play: "Play", picture: "Picture", right: "Correct!", wrong: "Try again.",
    muted: "Sound is off. Turn it on and press Listen again.", failed: "The sound could not be played. Press Listen again." },
} as const;

type State = { rounds: ExpressionRound[]; index: number; solved: boolean; wrong: string };
const start = (group?: string, last?: string): State => ({ rounds: expressionRounds(group, last), index: 0, solved: false, wrong: "" });

/** Hear a phrase and choose its picture. The words stay hidden until the answer is right, so that nobody can read the answer. */
/** As large as the box and the height of the screen allow, without splitting the longest word. */
const boxText = (text: string, largest: number) => `clamp(13px, ${Math.round(100 / (0.62 * Math.max(...text.split(" ").map(word => word.length))) * 10) / 10}cqw, max(${largest}px, min(${largest * 0.75}cqw, ${largest * 0.115}vh)))`;

export default function ExpressionPlay({ language, uiLanguage = language, answerLanguage, group, muted, flowerType, potType }: {
  language: ExpressionLanguage; uiLanguage?: ExpressionLanguage; answerLanguage?: ExpressionLanguage; group?: string; muted?: boolean; flowerType?: FlowerType; potType?: PotType;
}) {
  const t = copy[uiLanguage], other = expressionAnswerLanguage(language, answerLanguage);
  const [state, setState] = useState<State>(() => start(group));
  const [issue, setIssue] = useState("");
  const undo = useNewWordUndo<State>(language);
  const token = useRef(0);
  const hearButton = useRef<HTMLButtonElement>(null);
  useNextAsWideAsHear(hearButton);
  const { answer, choices } = state.rounds[state.index];

  const stop = useCallback(() => { token.current++; cancelSpeech(); stopBornholmslekSuccessTone(); }, []);
  const say = useCallback((phrase: Expression, asked: boolean) => {
    stop();
    if (muted || isAudioMuted()) { if (asked) setIssue(t.muted); return; }
    setIssue("");
    const current = token.current;
    void Promise.resolve(speakText(phrase[language], language)).then(result => {
      if (asked && current === token.current && (result === "unavailable" || result === "error")) setIssue(t.failed);
    });
  }, [language, muted, stop, t]);

  // A new phrase is heard at once, as in the other exercises.
  useEffect(() => {
    const timer = window.setTimeout(() => say(answer, false), 350);
    return () => { window.clearTimeout(timer); stop(); };
  }, [answer, say, stop]);

  const next = () => {
    undo.remember(state);
    setIssue("");
    setState(old => old.index + 1 < old.rounds.length ? { ...old, index: old.index + 1, solved: false, wrong: "" } : start(group, old.rounds[old.index].answer.id));
  };
  const choose = (phrase: Expression) => {
    if (state.solved) return;
    stop();
    const correct = phrase.id === answer.id;
    if (correct) playBornholmslekSuccessTone({ correct, alreadySolved: false, muted: Boolean(muted) });
    setState(old => ({ ...old, solved: correct, wrong: correct ? "" : phrase.id }));
  };

  return <section translate="no" data-sound-play="" data-expression-play={answer.id} data-answer-kind="pictures" data-round-index={state.index} data-round-count={state.rounds.length} lang={uiLanguage}
    aria-label={t.name} className="mx-auto w-full max-w-md flex flex-col items-center gap-3 px-2 text-center">
    <div className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center sm:-mt-12">
      <div className="sound-play-flower col-start-2 row-start-1 justify-self-center">
        <FlowerDisplay flowerType={flowerType} potType={potType} wrongGuesses={0} maxWrong={6} gameWon={state.solved} sad={Boolean(state.wrong)} scale={0.82} />
      </div>
    </div>
    <div className="sound-play-compact-actions mx-auto grid items-center [--hear-height:3rem] sm:[--hear-height:3.5rem]">
      <div className="relative min-w-0 w-full">
        <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {state.solved ? `${t.right} ${answer[language]}` : state.wrong ? t.wrong : ""}
        </p>
      </div>
      <div className="sound-play-hear-group">
        <button ref={hearButton} type="button" onClick={() => say(answer, true)}
          className="flex min-h-[var(--hear-height)] self-stretch items-center justify-center gap-2 rounded-full border-2 border-white bg-gradient-to-br from-sky-700 to-blue-700 min-w-0 px-5 sm:px-7 py-2.5 sm:py-3 text-white text-base sm:text-lg font-extrabold shadow-md transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
          <Volume2 aria-hidden="true" className="h-6 w-6 shrink-0" /><span>{t.hear}</span>
        </button>
        <SpeechSpeedControl language={uiLanguage} taskKey={answer.id} />
      </div>
      <div className="sound-play-next-pair grid w-full min-w-0 max-w-[216px] grid-cols-2 items-stretch self-stretch justify-self-start">
        <Button onClick={next} aria-label={t.next} className="relative mx-auto flex h-full min-h-0 w-full min-w-0 items-center justify-center gap-1 rounded-full border-0 bg-gradient-to-br from-[#c9f5ef] to-[#a4e7e0] px-1 py-1 font-extrabold leading-tight text-[#422454] shadow-sm hover:from-[#defbf5] hover:to-[#a5eae5]">
          <span aria-hidden="true" className="whitespace-nowrap text-sm font-black sm:text-base">{t.next}</span><span aria-hidden="true" className="text-base leading-none sm:text-xl">👉</span>
        </Button>
        <RoundUndoButton variant="next" available={undo.canUndo} label={t.undo} onClick={() => { const saved = undo.take(); if (saved) setState(saved); }} />
      </div>
    </div>
    {issue && <p role="status" className="sr-only">{issue}</p>}
    <h2 className="sound-play-task w-full min-w-0 break-words text-2xl font-black">{t.question}</h2>
    <div className="sound-play-answer-area sound-play-picture-grid grid gap-x-2 gap-y-1 sm:gap-x-3 sm:gap-y-1.5 w-full">
      {choices.map((phrase, place) => {
        const right = state.solved && phrase.id === answer.id, tried = !state.solved && phrase.id === state.wrong;
        return <div key={phrase.id} className="sound-play-picture-option min-w-0">
          <button type="button" data-expression={phrase.id} disabled={state.solved} onClick={() => choose(phrase)}
            aria-label={state.solved ? phrase[language] : `${t.picture} ${place + 1}`}
            className={`sound-play-picture-card relative flex min-h-32 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl border-2 px-1 py-2 text-purple-950 shadow-md transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-700 sm:min-h-40 sm:rounded-3xl ${right ? "border-[#68b876] bg-[#d6f7df]" : tried ? "border-amber-500 bg-amber-100" : "border-purple-100 bg-white hover:border-purple-300"}`}>
            {right && <Check aria-hidden="true" className="absolute right-1 top-1 z-10 h-6 w-6 rounded-full bg-green-700 p-1 text-white" />}
            <span className="sound-play-picture-art pointer-events-none grid aspect-square w-[92%] max-w-40 shrink-0 place-items-center [&>img]:h-full [&>img]:w-full [&>img]:object-contain">
              <img src={expressionPicture(phrase.id)} alt="" aria-hidden="true" />
            </span>
            {state.solved && <span className="block w-full [container-type:inline-size] [overflow-wrap:anywhere]">
              {/* First the language to learn, then the one the child knows, in a colour of its own and in every box
                  (the owner's decision 29 December 2026). */}
              <span lang={language} className="block font-black leading-tight" style={{ fontSize: boxText(phrase[language], 22) }}>{phrase[language]}</span>
              <span lang={other} data-known-language="" className="mt-1 block font-extrabold leading-tight text-[#0b5583]" style={{ fontSize: boxText(phrase[other], 19) }}>{phrase[other]}</span>
            </span>}
          </button>
          {state.solved && <button type="button" aria-label={`${t.play}: ${phrase[language]}`} onClick={() => say(phrase, true)}
            className="sound-play-picture-replay mx-auto flex min-h-12 sm:min-h-14 max-w-full items-center justify-center gap-1.5 rounded-full border-2 border-purple-100 bg-white/90 px-3 sm:px-4 text-xs font-extrabold text-purple-950 shadow-sm sm:text-sm">
            <Volume2 aria-hidden="true" size={18} className="shrink-0" /><span>{t.play}</span>
          </button>}
        </div>;
      })}
    </div>
  </section>;
}
