import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import FlowerDisplay from "@/components/FlowerDisplay";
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

export default function SwedishSoundPlay() {
  const [index, setIndex] = useState(-1);
  const [feedback, setFeedback] = useState("");
  const [solved, setSolved] = useState(false);
  const speech = window.speechSynthesis;
  useEffect(() => () => speech?.cancel(), [speech]);

  function say(text: string) {
    if (!speech) return;
    speech.cancel();
    const message = new SpeechSynthesisUtterance(text);
    message.lang = "sv-SE";
    message.rate = 0.88;
    speech.speak(message);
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

  return <main lang="sv" className="min-h-screen bg-background text-foreground p-4">
    <div className="mx-auto max-w-md flex flex-col items-center gap-4 text-center">
      <Link className="self-start underline" to="/?lang=sv">Tillbaka till ordspelet</Link>
      <h1 className="text-3xl font-extrabold">Bornholmalek</h1>
      <FlowerDisplay wrongGuesses={0} maxWrong={6} gameWon={solved} scale={0.65} />
      {round ? <>
        <h2 className="text-xl font-bold">{round[0]}</h2>
        {speech && <Button variant="outline" onClick={() => say(round[0])}>🔊 Lyssna igen</Button>}
        <div className="grid grid-cols-3 gap-2 w-full">{round[2].map(word =>
          <button key={word} disabled={solved} onClick={() => choose(word)} className="rounded-2xl border bg-card p-2 shadow-sm">
            <span aria-hidden="true" className="block text-4xl">{pictures[word]}</span>
            <span>{word}</span>
          </button>)}</div>
        <p role="status">{feedback}</p>
        {solved && <Button onClick={next}>{index === rounds.length - 1 ? "Spela igen" : "Nästa lek"}</Button>}
      </> : <>
        <p>Lyssna på frågan och tryck på bilden som passar.</p>
        <Button onClick={next}>Starta Bornholmalek</Button>
      </>}
    </div>
  </main>;
}
