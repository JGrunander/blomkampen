import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import WordDisplay from "@/components/WordDisplay";
import { cancelSpeech, speakText } from "@/utils/speechHelper";
import FlowerDisplay, { type FlowerType, type PotType } from "@/components/FlowerDisplay";
import { Button } from "@/components/ui/button";

const pictures = { stol: "🪑", bil: "🚗", katt: "🐈", hatt: "🎩", hus: "🏠", mus: "🐭", sol: "☀️", sko: "👟", fisk: "🐟", får: "🐑", banan: "🍌", raket: "🚀", apa: "🐒" };
type Word = keyof typeof pictures;
type Round = [question: string, answer: Word, options: Word[]];
const rounds: Round[] = [
  ["Vad rimmar på sol?", "stol", ["bil", "stol", "katt"]],
  ["Vilket ord börjar med samma ljud som fot?", "fisk", ["hus", "sol", "fisk"]],
  ["Vilket ord hör du? Ba … nan.", "banan", ["banan", "mus", "sko"]],
  ["Vad rimmar på katt?", "hatt", ["hatt", "får", "bil"]],
  ["Vilket ord börjar med samma ljud som saft?", "sol", ["mus", "sol", "bil"]],
  ["Vilket ord hör du? Ra … ket.", "raket", ["katt", "hus", "raket"]],
  ["Vad rimmar på hus?", "mus", ["sol", "mus", "sko"]],
  ["Vilket ord börjar med samma ljud som boll?", "bil", ["bil", "får", "katt"]],
  ["Vilket ord hör du? A … pa.", "apa", ["raket", "sol", "apa"]],
];

export default function SwedishSoundPlay({ muted, flowerType, potType, onMixedNext }: { onMixedNext?: () => void; muted?: boolean; flowerType?: FlowerType; potType?: PotType }) {
  const [index, setIndex] = useState(() => onMixedNext ? Math.floor(Math.random() * rounds.length) : -1);
  const [feedback, setFeedback] = useState("");
  const [solved, setSolved] = useState(false);
  useEffect(() => () => cancelSpeech(), []);

  const mixed = !!onMixedNext;
  useEffect(() => {
    if (mixed && !muted) void speakText(rounds[index][0], "sv");
    return () => cancelSpeech();
  }, [mixed, index, muted]);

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

  return <section lang="sv" aria-label="Bornholmalek" className="mx-auto w-full max-w-md flex flex-col items-center gap-3 px-2 text-center">
      <FlowerDisplay flowerType={flowerType} potType={potType} wrongGuesses={0} maxWrong={6} gameWon={solved} scale={0.65} />
      {round ? <>
        <h2 className="text-xl font-bold">{round[0]}</h2>
        <button type="button" aria-label="Lyssna igen" title="Lyssna igen" onClick={() => say(round[0])}
          className="hint-read-aloud flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-gradient-to-br from-sky-400 to-blue-500 text-white shadow-md hover:shadow-lg">
          <Volume2 aria-hidden="true" className="h-5 w-5" />
        </button>
        <WordDisplay word={round[1].toLocaleUpperCase("sv")} guessedLetters={new Set<string>()} gameOver={solved} />
        <div className="grid grid-cols-3 gap-2 w-full">{round[2].map(word =>
          <button key={word} disabled={solved} onClick={() => choose(word)} className="rounded-2xl border bg-card p-2 shadow-sm">
            <span aria-hidden="true" className="block text-4xl">{pictures[word]}</span>
            <span>{word}</span>
          </button>)}</div>
        <p role="status">{feedback}</p>
        {(solved || mixed) && <Button onClick={onMixedNext ?? next}>{mixed ? "Nytt ord" : index === rounds.length - 1 ? "Spela igen" : "Nästa lek"}</Button>}
      </> : <>
        <p>Lyssna på frågan och tryck på bilden som passar.</p>
        <Button onClick={next}>Starta Bornholmalek</Button>
      </>}
  </section>;
}
