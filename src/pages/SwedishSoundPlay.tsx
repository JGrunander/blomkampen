import { localSoundPlay } from "@/content/localSoundPlay";
import type { ContentLanguage } from "@/content/validation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Volume2 } from "lucide-react";
import { cancelSpeech, speakText } from "@/utils/speechHelper";
import FlowerDisplay, { type FlowerType, type PotType } from "@/components/FlowerDisplay";
import { Button } from "@/components/ui/button";

import { soundPlayPictures as pictures, soundPlayText } from "@/content/swedishSoundPlayWords";
import type { PracticeMode as SoundPlayMode } from "@/content/swedishListeningPath";
import { playableSoundRounds } from "@/content/playableSoundRounds";
import listeningPictures from "@/content/swedishListeningPictures.json";

import { englishPictures } from "@/content/englishSoundPlay";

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

export default function SwedishSoundPlay({ language = 'sv', muted, flowerType, potType, trainingMode = "all" }: { language?: ContentLanguage; muted?: boolean; flowerType?: FlowerType; potType?: PotType; trainingMode?: SoundPlayMode }) {
  const swedish = language === "sv";
  const english = language === "en";
  const local = localSoundPlay(language);
  const correctLabel = local?.ui[0] ?? (english ? "Correct!" : "Rätt!");
  const playLabel = local?.ui[2] ?? (english ? "Play the question" : "Spela upp frågan");
  const rounds = useMemo(() => playableSoundRounds(language, trainingMode), [language, trainingMode]);
  const previousMode = useRef<SoundPlayMode | null>(null);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [solved, setSolved] = useState(false);
  useEffect(() => () => cancelSpeech(), []);
  useEffect(() => {
    if (previousMode.current === trainingMode) return;
    previousMode.current = trainingMode;
    cancelSpeech();
    setIndex(0);
    setFeedback("");
    setSolved(false);
    if (!muted) void speakText(rounds[0][0], language);
  }, [trainingMode, rounds, muted, index, language]);


  function say(text: string) {
    if (!muted) void speakText(text, language);
  }

  function next() {
    const nextIndex = (index + 1) % rounds.length;
    setIndex(nextIndex);
    setFeedback("");
    setSolved(false);
    say(rounds[nextIndex][0]);
  }

  const round = previousMode.current !== trainingMode ? rounds[0] : rounds[index];
  function choose(word: Word) {
    const correct = word === round[1];
    const comparison = swedish && correct ? round[0].match(/^(Vad rimmar på|Vilket ord börjar med samma ljud som|Vilket ord slutar med samma ljud som) (.+)\?$/u) : null;
    const explanation = comparison ? (comparison[1] === "Vad rimmar på"
      ? `${word} rimmar på ${comparison[2]}.`
      : `${word} och ${comparison[2]} ${comparison[1].includes("börjar") ? "börjar" : "slutar"} med samma ljud.`) : word + ".";
    const reply = soundPlayText(correct ? correctLabel + " " + explanation : local ? word + ". " + local.ui[1] : english ? "That is " + word + ". Try again." : "Det är " + word + ". Försök igen.");
    setSolved(correct);
    setFeedback(reply);
    say(reply);
  }

  return <section lang={language} aria-label={local?.name ?? (english ? "Sound Games" : "Bornholmslek")} className="mx-auto w-full max-w-md flex flex-col items-center gap-3 px-2 text-center">
      <header className="sound-play-signs grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center sm:-mt-12">
        <div className="sound-play-sign-slot justify-self-end">
          {solved && <p role="status" className="sound-play-correct">
            <Check size={28} strokeWidth={4} aria-hidden="true" /><span>{correctLabel}</span><span className="sr-only"> {soundPlayText(round[1])}.</span>
          </p>}
        </div>
      <div className="sound-play-flower"><div><FlowerDisplay flowerType={flowerType} potType={potType} wrongGuesses={0} maxWrong={6} gameWon={solved} scale={0.82} /></div></div>
        <div className="sound-play-sign-slot justify-self-start">
          {solved && <Button onClick={next} className="sound-play-forward h-auto min-h-11 max-w-full whitespace-normal">
            <span>{index === rounds.length - 1 ? (local?.ui[4] ?? (english ? "Play again" : "Spela igen")) : (local?.ui[3] ?? (english ? "Next game" : "Nästa lek"))}</span><span className="sound-play-next-hand" aria-hidden="true">👉</span>
          </Button>}
        </div>
      </header>
      <>
        <h2 className="text-xl font-bold">{swedish && !solved ? "Lyssna och välj en bild" : round[0]}</h2>
        <button type="button" aria-label={playLabel} title={playLabel} onClick={() => swedish ? void speakText(round[0], language) : say(round[0])}
          className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/30 bg-gradient-to-br from-sky-400 to-blue-500 px-4 py-2 text-white font-bold shadow-md hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
          <Volume2 aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>{local?.ui[2] ?? (english ? "Listen again" : "Spela igen")}</span>
        </button>
        <div className="grid grid-cols-3 gap-2 w-full">{round[2].map((word, position) =>
          <div key={word} className="flex flex-col gap-1">
          <button disabled={solved} onClick={() => choose(word)} className="flex-1 rounded-2xl border bg-card p-2 shadow-sm"
            aria-label={solved && word === round[1] ? soundPlayText(word) + (local ? ", " + correctLabel : english ? ", correct answer" : ", rätt svar") : soundPlayText(word)}
            style={solved && word === round[1] ? {
              color: "#14532d",
              background: "linear-gradient(155deg, #ecfccb, #bbf7d0)",
              borderColor: "#68b876",
              boxShadow: "0 3px 0 #68b876, 0 5px 10px #16653422",
            } : undefined}>
            {language !== "sv" ? <span aria-hidden="true" className="block text-4xl">{local?.pictures[word] ?? englishPictures[word]}</span> : <Picture word={word} />}
            {(!swedish || solved) && <span className="block [overflow-wrap:anywhere]">{soundPlayText(word)}</span>}
          </button>
          {swedish && !solved && <button type="button" aria-label={`Lyssna på bild ${position + 1}`} onClick={() => void speakText(soundPlayText(word), language)} className="mx-auto grid min-h-11 min-w-11 place-items-center rounded-full border bg-card">
            <Volume2 aria-hidden="true" size={20} />
          </button>}
          </div>)}</div>
        {!solved && <p role="status">{swedish && feedback ? "Försök igen" : feedback}</p>}
      </>
  </section>;
}

