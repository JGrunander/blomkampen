import { useEffect, useState } from "react";
import { ArrowRight, Check, Volume2 } from "lucide-react";
import WordDisplay from "@/components/WordDisplay";
import { cancelSpeech, speakText } from "@/utils/speechHelper";
import FlowerDisplay, { type FlowerType, type PotType } from "@/components/FlowerDisplay";
import { Button } from "@/components/ui/button";

import { soundPlayPictures as pictures, soundPlayRoundsByMode } from "@/content/swedishSoundPlayWords";
import SoundPlayModePicker, { type SoundPlayMode } from "@/components/SoundPlayModePicker";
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

type GameProps = { muted?: boolean; flowerType?: FlowerType; potType?: PotType };

export default function SwedishSoundPlay({ mode, onModeChange, ...props }: GameProps & {
  mode?: SoundPlayMode;
  onModeChange?: (mode: SoundPlayMode) => void;
}) {
  const [localMode, setLocalMode] = useState<SoundPlayMode>("mixed");
  const selected = mode ?? localMode;
  return <SoundGame key={selected} {...props} mode={selected} onModeChange={onModeChange ?? setLocalMode} />;
}

function SoundGame({ mode, onModeChange, muted, flowerType, potType }: GameProps & {
  mode: SoundPlayMode;
  onModeChange: (mode: SoundPlayMode) => void;
}) {
  const rounds = soundPlayRoundsByMode[mode];
  const [index, setIndex] = useState(-1);
  const [feedback, setFeedback] = useState("");
  const [solved, setSolved] = useState(false);
  useEffect(() => () => cancelSpeech(), []);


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

  const round = rounds[index];
  function choose(word: Word) {
    const correct = word === round[1];
    const reply = correct ? "Rätt! " + word + "." : "Det är " + word + ". Försök igen.";
    setSolved(correct);
    setFeedback(reply);
    say(reply);
  }

  return <section lang="sv" aria-label="Bornholmslek" className="mx-auto w-full max-w-md flex flex-col items-center gap-3 px-2 text-center">
      <header className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center sm:-mt-12">
        <div className="justify-self-end">
          {solved && <p role="status" className="flex flex-wrap items-center justify-center gap-1 rounded-2xl bg-green-100 px-2 py-1 font-bold text-green-900">
            <Check size={18} aria-hidden="true" />Rätt!<span className="sr-only"> {round[1]}.</span>
          </p>}
        </div>
      <FlowerDisplay flowerType={flowerType} potType={potType} wrongGuesses={0} maxWrong={6} gameWon={solved} scale={0.65} />
        <div className="justify-self-start">
          {solved && <Button onClick={next} className="h-auto min-h-11 max-w-full flex-wrap gap-1 whitespace-normal rounded-2xl px-2 py-2 font-bold">
            {index === rounds.length - 1 ? "Spela igen" : "Nästa lek"}<ArrowRight size={18} aria-hidden="true" />
          </Button>}
        </div>
      </header>
      <SoundPlayModePicker value={mode} onChange={onModeChange} />
      {round ? <>
        <h2 className="text-xl font-bold">{round[0]}</h2>
        <button type="button" aria-label="Lyssna igen" title="Lyssna igen" onClick={() => say(round[0])}
          className="hint-read-aloud flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-gradient-to-br from-sky-400 to-blue-500 text-white shadow-md hover:shadow-lg">
          <Volume2 aria-hidden="true" className="h-5 w-5" />
        </button>
        {!pictureIndices.has(round[1]) && <WordDisplay word={round[1].toLocaleUpperCase("sv")} guessedLetters={new Set<string>()} gameOver={solved} />}
        <div className="grid grid-cols-3 gap-2 w-full">{round[2].map(word =>
          <button key={word} disabled={solved} onClick={() => choose(word)} className="rounded-2xl border bg-card p-2 shadow-sm">
            <Picture word={word} />
            <span className="block [overflow-wrap:anywhere]">{word}</span>
          </button>)}</div>
        {!solved && <p role="status">{feedback}</p>}
      </> : <>
        <p>Lyssna på frågan och tryck på bilden som passar.</p>
        <Button onClick={next}>Starta Bornholmslek</Button>
      </>}
  </section>;
}

