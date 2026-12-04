import {reviewedSwedishEndingRounds} from "./swedishEndingReviewed";
import {swedishFinalSound} from "./swedishFinalSounds";
import {objectSoundRounds} from "./objectSoundPlay";
import {additionalSwedishSentences, additionalSwedishSyllables} from "./swedishListeningExpansion20261112";
import {swedishCountingExpansion} from "./swedishCountingExpansion";
import { soundPlayPictures, type SoundPlayMode, type SoundPlayRound } from "./swedishSoundPlayWords";

export const swedishPracticeModes = [
  { value: "course", label: "Öva stegvis" },
  { value: "all", label: "Alla lägen" },
  { value: "listen", label: "Känn igen ljudet" },
  { value: "rhyme", label: "Rim" },
  { value: "sentence", label: "Räkna orden" },
  { value: "syllables", label: "Klappa stavelser" },
  { value: "compounds", label: "Sätt ihop två ord" },
  { value: "removePart", label: "Ta bort en del" },
  { value: "onset", label: "Första ljudet" },
  { value: "oddOnset", label: "Vilket ord börjar annorlunda?" },
  { value: "ending", label: "Sista ljudet" },
  { value: "phonemes", label: "Ljuda ihop" },
  { value: "memory", label: "Separat lek · Lyssningsminne" },
] as const;

export type PracticeMode = "beginner" | "quantity" | SoundPlayMode | typeof swedishPracticeModes[number]["value"];
type GuidedMode = "listen" | "phonemes" | "compounds" | "ending";

// The answer sits between two reviewed distractors in each authored row.
// Rotate the displayed position independently of the kind of question.
type Example = [prompt: string, answer: string, other: string, third: string];
const examples: Record<GuidedMode, Example[]> = {
  listen: [
    ["Vad hör du?", "dörr", "telefon", "piano"],
    ["Vad hör du?", "telefon", "trumma", "flöjt"],
    ["Vad hör du?", "piano", "dörr", "väckarklocka"],
    ["Vad hör du?", "trumma", "flöjt", "telefon"],
    ["Vad hör du?", "väckarklocka", "piano", "dörr"],
    ["Vad hör du?", "flöjt", "telefon", "trumma"],
    ["Vad hör du?", "ambulans", "piano", "dörr"],
    ["Vad hör du?", "motorcykel", "flöjt", "trumma"],
    ["Vad hör du?", "regn", "telefon", "piano"],
    ["Vad hör du?", "gitarr", "piano", "dörr"],
    ["Vad hör du?", "klocka", "flöjt", "trumma"],
    ["Vad hör du?", "kamera", "telefon", "piano"],
  ],
  phonemes: [
    ["Vilket ord bildar ljuden?", "sol", "mus", "säl"],
    ["Vilket ord bildar ljuden?", "mus", "sol", "lamm"],
    ["Vilket ord bildar ljuden?", "säl", "svan", "sol"],
    ["Vilket ord bildar ljuden?", "svan", "lamm", "säl"],
    ["Vilket ord bildar ljuden?", "lamm", "mus", "svan"],
    ["Vilket ord bildar ljuden?", "löv", "sol", "säl"],
    ["Vilket ord bildar ljuden?", "val", "sol", "mus"],
    ["Vilket ord bildar ljuden?", "snö", "säl", "svan"],
    ["Vilket ord bildar ljuden?", "ren", "lamm", "löv"],
    ["Vilket ord bildar ljuden?", "ris", "sol", "mus"],
    ["Vilket ord bildar ljuden?", "ros", "säl", "svan"],
    ["Vilket ord bildar ljuden?", "mun", "lamm", "löv"],
    ["Vilket ord bildar ljuden?", "lama", "sol", "mus"],
    ["Vilket ord bildar ljuden?", "måne", "säl", "svan"],
  ],
  compounds: [
    ["Vilket ord får du av vatten och melon?", "vattenmelon", "banan", "päron"],
    ["Vilket ord får du av tvätt och björn?", "tvättbjörn", "ko", "häst"],
    ["Vilket ord får du av kokos och nöt?", "kokosnöt", "melon", "päron"],
    ["Vilket ord får du av fladder och mus?", "fladdermus", "tiger", "ko"],
    ["Vilket ord får du av flod och häst?", "flodhäst", "kanin", "elefant"],
    ["Vilket ord får du av blå och bär?", "blåbär", "äpple", "citron"],
    ["Vilket ord får du av te och kopp?", "tekopp", "skål", "glass"],
    ["Vilket ord får du av jord och nöt?", "jordnöt", "bröd", "ost"],
    ["Vilket ord får du av sol och ros?", "solros", "stol", "banan"],
    ["Vilket ord får du av jord och gubbe?", "jordgubbe", "räv", "trumma"],
    ["Vilket ord får du av vin och druva?", "vindruva", "boll", "apa"],
    ["Vilket ord får du av vit och lök?", "vitlök", "gris", "piano"],
    ["Vilket ord får du av bläck och fisk?", "bläckfisk", "stol", "banan"],
    ["Vilket ord får du av sköld och padda?", "sköldpadda", "räv", "trumma"],
    ["Vilket ord får du av svamp och korg?", "svampkorg", "boll", "apa"],
    ["Vilket ord får du av bad och kar?", "badkar", "gris", "piano"],
    ["Vilket ord får du av tand och borste?", "tandborste", "stol", "banan"],
    ["Vilket ord får du av skola och väska?", "skolväska", "räv", "trumma"],
    ["Vilket ord får du av tennis och boll?", "tennisboll", "katt", "flöjt"],
    ["Vilket ord får du av basket och boll?", "basketboll", "katt", "flöjt"],
    ["Vilket ord får du av flyg och drake?", "flygdrake", "stol", "banan"],
    ["Vilket ord får du av flyg och plan?", "flygplan", "räv", "trumma"],
    ["Vilket ord får du av last och bil?", "lastbil", "boll", "apa"],
    ["Vilket ord får du av brand och bil?", "brandbil", "gris", "piano"],
    ["Vilket ord får du av polis och bil?", "polisbil", "stol", "banan"],
    ["Vilket ord får du av motor och cykel?", "motorcykel", "räv", "trumma"],
    ["Vilket ord får du av spark och cykel?", "sparkcykel", "boll", "apa"],
    ["Vilket ord får du av trafik och ljus?", "trafikljus", "gris", "piano"],
    ["Vilket ord får du av sjuk och hus?", "sjukhus", "stol", "banan"],
    ["Vilket ord får du av regn och båge?", "regnbåge", "räv", "trumma"],
    ["Vilket ord får du av snö och gubbe?", "snögubbe", "boll", "apa"],
    ["Vilket ord får du av jord och glob?", "jordglob", "gris", "piano"],
    ["Vilket ord får du av hals och duk?", "halsduk", "stol", "banan"],
    ["Vilket ord får du av glas och ögon?", "glasögon", "räv", "trumma"],
    ["Vilket ord får du av fot och boll?", "fotboll", "katt", "flöjt"],
    ["Vilket ord får du av bad och boll?", "badboll", "katt", "flöjt"],
    ["Vilket ord får du av sim och byxor?", "simbyxor", "stol", "banan"],
    ["Vilket ord får du av bad och dräkt?", "baddräkt", "räv", "trumma"],
    ["Vilket ord får du av guld och medalj?", "guldmedalj", "boll", "apa"],
    ["Vilket ord får du av pil och båge?", "pilbåge", "gris", "piano"],
    ["Vilket ord får du av fall och skärm?", "fallskärm", "stol", "banan"],
    ["Vilket ord får du av dyk och mask?", "dykmask", "räv", "trumma"],
    ["Vilket ord får du av jul och gran?", "julgran", "boll", "apa"],
    ["Vilket ord får du av sol och glasögon?", "solglasögon", "gris", "piano"],
    ["Vilket ord får du av snö och flinga?", "snöflinga", "stol", "banan"],
    ["Vilket ord får du av dator och mus?", "datormus", "räv", "trumma"],
    ["Vilket ord får du av post och låda?", "postlåda", "boll", "apa"],
    ["Vilket ord får du av film och kamera?", "filmkamera", "gris", "piano"],
  ],
  ending: [
    ["Vilket ord slutar med samma ljud som pil?", "sol", "ko", "gris"],
    ["Vilket ord slutar med samma ljud som vas?", "mus", "fot", "lamm"],
    ["Vilket ord slutar med samma ljud som vit?", "katt", "sol", "gris"],
    ["Vilket ord slutar med samma ljud som sol?", "bil", "mus", "hund"],
    ["Vilket ord slutar med samma ljud som hus?", "gris", "bil", "katt"],
    ["Vilket ord slutar med samma ljud som hatt?", "fot", "lamm", "sol"],
    ["Vilket ord slutar med samma ljud som tak?", "bok", "tåg", "ko"],
    ["Vilket ord slutar med samma ljud som ram?", "lamm", "hund", "mus"],
    ["Vilket ord slutar med samma ljud som natt?", "ost", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som slut?", "häst", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som buss?", "ris", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som ljus?", "buss", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som smal?", "stol", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som hjul?", "cykel", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som skal?", "skål", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som lek?", "fisk", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som sak?", "mask", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som fin?", "ren", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som ben?", "svan", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som vän?", "banan", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som kniv?", "räv", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som brev?", "löv", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som jacka?", "apa", "bi", "ö"],
    ["Vilket ord slutar med samma ljud som mössa?", "groda", "bi", "ö"],
  ],
};

const clips: Record<string, string> = {
  val: "ord-val", snö: "ord-sno", ren: "ord-ren", ris: "ord-ris", ros: "ord-ros", mun: "ord-mun", lama: "ord-lama", måne: "ord-mane",
  ambulans: "siren", motorcykel: "engine", regn: "rain", gitarr: "guitar", klocka: "ticking", kamera: "shutter",
  dörr: "knock", telefon: "phone", piano: "piano", trumma: "drum", väckarklocka: "clock", flöjt: "flute",
  sol: "sol", mus: "mus", säl: "sal-animal", svan: "svan", lamm: "lamm", löv: "lov",
};

export const swedishSentenceCounts: readonly [string, number][] = [
  ["Hunden sover", 2],
  ["Jag ser dig", 3],
  ["Vi går till skolan", 4],
  ["Solen skiner", 2],
  ["Katten dricker vatten", 3],
  ["Min mössa är blå", 4],
  ["Fågeln flyger", 2],
  ["En häst springer", 3],
  ["Vi bakar en kaka", 4],
  ["Snön faller", 2],
  ["Jag hittar nyckeln", 3],
  ["Min hund vill leka", 4],
  ["Bollen studsar", 2],
  ["Isen smälter", 2],
  ["Ekorren klättrar", 2],
  ["Löven prasslar", 2],
  ["Pappa läser", 2],
  ["Lampan lyser", 2],
  ["Glassen smälter", 2],
  ["Barnen dansar", 2],
  ["Fisken simmar", 2],
  ["Klockan ringer", 2],
  ["Vinden viner", 2],
  ["Ankan dyker", 2],
  ["Bussen stannar", 2],
  ["Soppan kokar", 2],
  ["Bebisen ler", 2],
  ["Nyckeln glittrar", 2],
  ["Vi målar moln", 3],
  ["Du håller paraplyet", 3],
  ["De plockar blåbär", 3],
  ["Nu kommer tåget", 3],
  ["Fjärilen vilar här", 3],
  ["Min strumpa saknas", 3],
  ["Där ligger boken", 3],
  ["Sam vill rita", 3],
  ["Någon knackar försiktigt", 3],
  ["Alva skalar moroten", 3],
  ["En groda kväker", 3],
  ["Två båtar gungar", 3],
  ["Jag knyter skorna", 3],
  ["Kim matar katten", 3],
  ["Vi delar äpplet", 3],
  ["Vattnet känns kallt", 3],
  ["En spindel spinner tråd", 4],
  ["Jag kan hoppa högt", 4],
  ["Tre myror bär mat", 4],
  ["Vi gömmer oss här", 4],
  ["Din tomma hink flyter", 4],
  ["Din boll ligger ute", 4],
  ["Katten smyger bakom stolen", 4],
  ["Hästen äter sitt hö", 4],
  ["Min cykel har ringklocka", 4],
  ["Solen värmer min kind", 4],
  ["På taket sitter skatan", 4],
  ["Jag hör ett tåg", 4],
  ["Morfar sopar bort löven", 4],
  ["Små droppar blir is", 4],
  ["Fåret står vid grinden", 4],
  ["Mitt torn föll omkull", 4],
  ["En liten krabba går sidledes", 5],
  ["Vi delar päronet i mitten", 5],
  ["Jag rullar bollen till dig", 5],
  ["Två små fåglar bygger bo", 5],
  ["Min röda vante är blöt", 5],
  ["En vit fjäder svävar ner", 5],
  ["Vi går över den bron", 5],
  ["Min syster planterar ett frö", 5],
  ["En skalbagge kryper under stenen", 5],
  ["Jag lägger skeden bredvid tallriken", 5],
  ["Vi tar med egen matsäck", 5],
  ["Vi hittar spår i leran", 5],
];
export const swedishSyllableCounts: readonly [string, number][] = [
  ["sol", 1],
  ["banan", 2],
  ["elefant", 3],
  ["krokodiler", 4],
  ["mus", 1],
  ["kanin", 2],
  ["apelsin", 3],
  ["elefanter", 4],
  ["bil", 1],
  ["raket", 2],
  ["potatis", 3],
  ["papegoja", 4],
  ["sko", 1],
  ["apa", 2],
  ["tomater", 3],
  ["motorcykel", 4],
  ["katt", 1],
  ["lampa", 2],
  ["ekorre", 3],
  ["nyckelpiga", 4],
  ["hus", 1],
  ["penna", 2],
  ["krokodil", 3],
  ["helikopter", 4],
  ["stol", 1],
  ["trumma", 2],
  ["tulpaner", 3],
  ["vattenmelon", 4],
  ["fisk", 1],
  ["spade", 2],
  ["ballonger", 3],
  ["avokado", 4],
  ["räv", 1],
  ["klocka", 2],
  ["nyckelring", 3],
  ["lokomotiv", 4],
  ["glas", 1],
  ["kudde", 2],
  ["kamera", 3],
  ["salamander", 4],
  ["träd", 1],
  ["jacka", 2],
  ["paraply", 3],
  ["termometer", 4],
  ["snö", 1],
  ["mössa", 2],
  ["telefon", 3],
  ["potatisen", 4],
  ["bro", 1],
  ["gurka", 2],
  ["paprika", 3],
  ["apelsiner", 4],
  ["moln", 1],
  ["morot", 2],
  ["pelikan", 3],
  ["astronauter", 4],
  ["sked", 1],
  ["snigel", 2],
  ["ananas", 3],
  ["apoteket", 4],
  ["skål", 1],
  ["anka", 2],
  ["badbyxor", 3],
  ["tulpanerna", 4],
  ["hand", 1],
  ["fluga", 2],
  ["jordgubbe", 3],
  ["kaninerna", 4],
  ["fot", 1],
  ["myra", 2],
  ["skolväska", 3],
  ["melodier", 4],
  ["gren", 1],
  ["soffa", 2],
  ["sköldpadda", 3],
  ["ballongerna", 4],
  ["tå", 1],
  ["cykel", 2],
  ["kastanjer", 3],
  ["tomaterna", 4],
];

export function tapRounds(mode: "sentence" | "syllables"): SoundPlayRound[] {
  const existing = mode === "sentence" ? swedishSentenceCounts : swedishSyllableCounts;
  const expansion = mode === "sentence" ? additionalSwedishSentences : additionalSwedishSyllables;
  const unit = mode === "sentence" ? "ord" : "stavelser";
  const keyFor = (text: string) => text.normalize("NFC").trim().toLocaleLowerCase("sv");
  // Preserve all original rounds, then append genuinely new base questions only.
  const seen = new Set(existing.map(([word]) => keyFor(word)));
  const extra = expansion.filter(([word]) => {
    const key = keyFor(word);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const rounds: SoundPlayRound[] = [...existing, ...extra].map(([text, count]) => [
    text + ".", String(count), [], { taps: count, unit },
  ]);
  const joiner = mode === "sentence" ? " " : "";
  const accepted = new Set<string>();
  for (const { id, spokenText, correctCount, spokenUnits } of swedishCountingExpansion[mode]) {
    if (accepted.has(id) || seen.has(keyFor(spokenText))) continue;
    if (!Number.isInteger(correctCount) || correctCount < 1 || spokenUnits.length !== correctCount ||
        spokenUnits.some(part => !part.trim()) ||
        spokenUnits.join(joiner).normalize("NFC") !== spokenText.normalize("NFC")) continue;
    accepted.add(id);
    seen.add(keyFor(spokenText));
    rounds.push([spokenText + ".", String(correctCount), [], {
      taps: correctCount,
      unit,
      oralTaskId: id,
    }]);
  }
  return rounds;
}

export function guidedRounds(mode: GuidedMode): SoundPlayRound[] {
  // Never serve historical regn/klocka examples or their distractors.
  // The shared object-sound source keeps 9 distinct, allowed clips.
  if (mode === "listen") return objectSoundRounds("sv");
  const rows = examples[mode];
  const activity = (answer: string) => mode === "phonemes" ? { clip: clips[answer] } : undefined;
  const rounds: SoundPlayRound[] = rows.map(([question, answer, other, third], index) => {
    const choices = [other, third];
    choices.splice(index % 3, 0, answer);
    return [question, answer, choices, activity(answer)];
  });
  // Use explicit reviewed final-sound classes; spelling is not a universal phonetic rule.
  const pool = ["ko", "apa", "bi", "banan", "päron", "räv", "hund", "groda",
    "duva", "myra", "fluga", "panda", "lama", "papegoja", "krabba", "räka",
    "kiwi", "gurka", "citron", "melon", "lejon", "svan", "ren",
    "drake", "uggla", "ö", "snö", "sko", "bro"];
  const seen = new Set(rounds.map(([q, , choices]) => q + choices.slice().sort().join("|")));
  for (let gap = 1; gap < pool.length; gap++) {
    for (let i = 0; i < pool.length; i++) {
      for (const [j, [question, answer]] of rows.entries()) {
        const left = (i + j * 7) % pool.length;
        const choices = [pool[left], pool[(left + gap) % pool.length]];
        // The spoken name "drake" is ambiguous between a dragon and a kite.
        if (mode === "compounds" && answer === "flygdrake" && choices.includes("drake")) continue;
        if (mode === "ending" && choices.some(word => swedishFinalSound(word) === swedishFinalSound(answer))) continue;
        choices.splice(rounds.length % 3, 0, answer);
        const icons = choices.map(word => soundPlayPictures[word]);
        const key = question + choices.slice().sort().join("|");
        if (icons.some(icon => !icon) || new Set(icons).size < 3 || seen.has(key)) continue;
        seen.add(key);
        rounds.push([question, answer, choices, activity(answer)]);
        if (rounds.length === rows.length + 1000) return mode === "ending" ? [...rounds, ...reviewedSwedishEndingRounds()] : rounds;
      }
    }
  }
  throw new Error("För få bildalternativ i " + mode);
}


