import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Volume2 } from "lucide-react";
import WordDisplay from "@/components/WordDisplay";
import { cancelSpeech, speakText } from "@/utils/speechHelper";
import FlowerDisplay, { type FlowerType, type PotType } from "@/components/FlowerDisplay";
import { Button } from "@/components/ui/button";

import { soundPlayPictures as pictures, soundPlayRounds as allRounds, soundPlayRoundMode, soundPlayText, type SoundPlayMode } from "@/content/swedishSoundPlayWords";
import listeningPictures from "@/content/swedishListeningPictures.json";

const pictureIndices = new Map(listeningPictures.map(([name], index) => [name, index]));
const sheets = import.meta.glob<string>("/src/assets/bornholmslek/bilder-*.webp", {
  eager: true, import: "default", query: "?url",
});

function Picture({ word }: { word: string }) {
  const index = pictureIndices.get(word);
  if (index === undefined) return <span aria-hidden="true" className="block text-4xl">{pictures[word]}</span>;
  const sheet = sheets[`/src/assets/bornholmslek/bilder-${Math.floor(index / 100)}.webp`];
  const tile = index % 100;
  return <span aria-hidden="true" className="mx-auto block h-12 w-12 sm:h-16 sm:w-16" style={{
    backgroundImage: `url("${sheet}")`,
    backgroundSize: "1000% 1000%",
    backgroundPosition: `${(tile % 10) * 100 / 9}% ${Math.floor(tile / 10) * 100 / 9}%`,
  }} />;
}
type Word = string;

export default function SwedishSoundPlay({ muted, flowerType, potType, trainingMode = "all" }: { muted?: boolean; flowerType?: FlowerType; potType?: PotType; trainingMode?: SoundPlayMode }) {
  const rounds = useMemo(() => trainingMode === "all" ? allRounds : allRounds.filter(round => soundPlayRoundMode(round[0]) === trainingMode), [trainingMode]);
  const previousMode = useRef(trainingMode);
  const [index, setIndex] = useState(-1);
  const [feedback, setFeedback] = useState("");
  const [solved, setSolved] = useState(false);
  useEffect(() => () => cancelSpeech(), []);
  useEffect(() => {
    if (previousMode.current === trainingMode) return;
    previousMode.current = trainingMode;
    cancelSpeech();
    setIndex(index < 0 ? -1 : 0);
    setFeedback("");
    setSolved(false);
    if (index >= 0 && !muted) void speakText(rounds[0][0], "sv");
  }, [trainingMode, rounds, muted, index]);


  function say(text: string) {
    if (!muted) void speakText(text, "sv");
  }

  function next() {
    const nextIndex = (index + 1) % rounds.length;
    setIndex(nextIndex);
    setFeedback("");
    setSolved(false);
    say(rounds[nextIndex][0]);
  }

  const round = index < 0 ? undefined : previousMode.current !== trainingMode ? rounds[0] : rounds[index];
  function choose(word: Word) {
    const correct = word === round[1];
    const reply = soundPlayText(correct ? "Rätt! " + word + "." : "Det är " + word + ". Försök igen.");
    setSolved(correct);
    setFeedback(reply);
    say(reply);
  }

  return <section lang="sv" aria-label="Bornholmslek" className="mx-auto w-full max-w-md flex flex-col items-center gap-3 px-2 text-center">
      <header className="sound-play-signs grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center sm:-mt-12">
        <div className="sound-play-sign-slot justify-self-end">
          {solved && <p role="status" className="sound-play-correct">
            <Check size={28} strokeWidth={4} aria-hidden="true" /><span>Rätt!</span><span className="sr-only"> {soundPlayText(round[1])}.</span>
          </p>}
        </div>
      <div className="sound-play-flower"><div><FlowerDisplay flowerType={flowerType} potType={potType} wrongGuesses={0} maxWrong={6} gameWon={solved} scale={0.82} /></div></div>
        <div className="sound-play-sign-slot justify-self-start">
          {solved && <Button onClick={next} className="sound-play-forward h-auto min-h-11 max-w-full whitespace-normal">
            <span>{index === rounds.length - 1 ? "Spela igen" : "Nästa lek"}</span><span className="sound-play-next-hand" aria-hidden="true">👉</span>
          </Button>}
        </div>
      </header>
      {round ? <>
        <h2 className="text-xl font-bold">{round[0]}</h2>
        <button type="button" aria-label="Spela upp frågan" title="Spela upp frågan" onClick={() => say(round[0])}
          className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/30 bg-gradient-to-br from-sky-400 to-blue-500 px-4 py-2 text-white font-bold shadow-md hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
          <Volume2 aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>Spela upp</span>
        </button>
        {!pictureIndices.has(round[1]) && <WordDisplay word={round[1].toLocaleUpperCase("sv")} guessedLetters={new Set<string>()} gameOver={solved} />}
        <div className="grid grid-cols-3 gap-2 w-full">{round[2].map(word =>
          <button key={word} disabled={solved} onClick={() => choose(word)} className="rounded-2xl border bg-card p-2 shadow-sm"
            aria-label={solved && word === round[1] ? soundPlayText(word) + ", rätt svar" : soundPlayText(word)}
            style={solved && word === round[1] ? {
              color: "#14532d",
              background: "linear-gradient(155deg, #ecfccb, #bbf7d0)",
              borderColor: "#68b876",
              boxShadow: "0 3px 0 #68b876, 0 5px 10px #16653422",
            } : undefined}>
            <Picture word={word} />
            <span className="block [overflow-wrap:anywhere]">{soundPlayText(word)}</span>
          </button>)}</div>
        {!solved && <p role="status">{feedback}</p>}
      </> : <>
        <p>Lyssna på frågan och tryck på bilden som passar.</p>
        <Button onClick={next}>Starta Bornholmslek</Button>
      </>}
  </section>;
}

