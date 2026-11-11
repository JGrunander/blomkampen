import { soundPlayPictures, type SoundPlayMode, type SoundPlayRound } from "./swedishSoundPlayWords";

export const swedishPracticeModes = [
  { value: "all", label: "Alla lägen" },
  { value: "listen", label: "Lyssna på djurläten" },
  { value: "rhyme", label: "Rim" },
  { value: "syllables", label: "Klappa stavelser" },
  { value: "compounds", label: "Sätt ihop två ord" },
  { value: "onset", label: "Första ljudet" },
  { value: "ending", label: "Sista ljudet" },
  { value: "memory", label: "Separat lek · Lyssningsminne" },
] as const;

export type PracticeMode = SoundPlayMode | typeof swedishPracticeModes[number]["value"];
type GuidedMode = "listen" | "syllables" | "compounds" | "ending";

// The answer sits between two reviewed distractors in each authored row.
// Rotate the displayed position independently of the kind of question.
type Example = [prompt: string, answer: string, other: string, third: string];
const examples: Record<GuidedMode, Example[]> = {
  listen: [
    ["Vem låter mjau?", "katt", "ko", "hund"],
    ["Vem låter mu?", "ko", "gris", "katt"],
    ["Vem låter voff?", "hund", "häst", "ko"],
    ["Vem låter nöff?", "gris", "katt", "tupp"],
    ["Vem låter kuckeliku?", "tupp", "hund", "gris"],
  ],
  syllables: [
    ["Klappa med. Ba … nan. Vilken bild passar?", "banan", "katt", "ko"],
    ["Klappa med. E … le … fant. Vilken bild passar?", "elefant", "mus", "tiger"],
    ["Klappa med. Ra … ket. Vilken bild passar?", "raket", "bil", "tåg"],
    ["Klappa med. Ka … nin. Vilken bild passar?", "kanin", "hund", "gris"],
    ["Klappa med. A … pa. Vilken bild passar?", "apa", "häst", "ko"],
  ],
  compounds: [
    ["Vilket ord får du av vatten och melon?", "vattenmelon", "banan", "päron"],
    ["Vilket ord får du av flod och häst?", "flodhäst", "kanin", "elefant"],
    ["Vilket ord får du av blå och bär?", "blåbär", "äpple", "citron"],
    ["Vilket ord får du av te och kopp?", "tekopp", "skål", "glass"],
    ["Vilket ord får du av jord och nöt?", "jordnöt", "bröd", "ost"],
  ],
  ending: [
    ["Vilket ord slutar med samma ljud som sol?", "bil", "mus", "hund"],
    ["Vilket ord slutar med samma ljud som hus?", "gris", "bil", "katt"],
    ["Vilket ord slutar med samma ljud som hatt?", "fot", "lamm", "sol"],
    ["Vilket ord slutar med samma ljud som tak?", "bok", "tåg", "ko"],
    ["Vilket ord slutar med samma ljud som ram?", "lamm", "hund", "mus"],
  ],
};

export function guidedRounds(mode: GuidedMode): SoundPlayRound[] {
  const rows = examples[mode];
  const rounds: SoundPlayRound[] = rows.map(([question, answer, other, third], index) => {
    const choices = [other, third];
    choices.splice(index % 3, 0, answer);
    return [question, answer, choices];
  });
  // These picture names end in sounds other than /l/, /s/, /t/, /k/ and /m/,
  // so they can also be used with every reviewed final-sound question.
  const pool = ["ko", "apa", "bi", "banan", "päron", "räv", "hund", "groda",
    "duva", "myra", "fluga", "panda", "lama", "papegoja", "krabba", "räka",
    "kiwi", "mango", "gurka", "citron", "melon", "lejon", "svan", "ren",
    "drake", "uggla", "ö", "snö", "sko", "bro"];
  const seen = new Set(rounds.map(([q, , choices]) => q + choices.slice().sort().join("|")));
  for (let gap = 1; gap < pool.length; gap++) {
    for (let i = 0; i < pool.length; i++) {
      for (const [j, [question, answer]] of rows.entries()) {
        const left = (i + j * 7) % pool.length;
        const choices = [pool[left], pool[(left + gap) % pool.length]];
        choices.splice(rounds.length % 3, 0, answer);
        const icons = choices.map(word => soundPlayPictures[word]);
        const key = question + choices.slice().sort().join("|");
        if (icons.some(icon => !icon) || new Set(icons).size < 3 || seen.has(key)) continue;
        seen.add(key);
        rounds.push([question, answer, choices]);
        if (rounds.length === rows.length + 1000) return rounds;
      }
    }
  }
  throw new Error("För få bildalternativ i " + mode);
}
