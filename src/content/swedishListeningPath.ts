import { soundPlayPictures, type SoundPlayMode, type SoundPlayRound } from "./swedishSoundPlayWords";

export const swedishPracticeModes = [
  { value: "course", label: "Öva stegvis" },
  { value: "all", label: "Alla lägen" },
  { value: "listen", label: "Känn igen ljudet" },
  { value: "rhyme", label: "Rim" },
  { value: "sentence", label: "Räkna orden" },
  { value: "syllables", label: "Klappa stavelser" },
  { value: "compounds", label: "Sätt ihop två ord" },
  { value: "onset", label: "Första ljudet" },
  { value: "ending", label: "Sista ljudet" },
  { value: "phonemes", label: "Ljuda ihop" },
  { value: "memory", label: "Separat lek · Lyssningsminne" },
] as const;

export type PracticeMode = SoundPlayMode | typeof swedishPracticeModes[number]["value"];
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
    ["Vilket ord får du av skol och väska?", "skolväska", "räv", "trumma"],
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

const sentences = [
  "Hunden sover", "Jag ser dig", "Vi går till skolan", "Solen skiner",
  "Katten dricker vatten", "Min mössa är blå", "Fågeln flyger", "En häst springer",
  "Vi bakar en kaka", "Snön faller", "Jag hittar nyckeln", "Min hund vill leka",
  "Bollen studsar", "Isen smälter", "Ekorren klättrar",
  "Löven prasslar", "Pappa läser", "Lampan lyser",
  "Glassen smälter", "Barnen dansar", "Fisken simmar",
  "Klockan ringer", "Vinden viner", "Ankan dyker",
  "Bussen stannar", "Soppan kokar", "Bebisen ler",
  "Nyckeln glittrar", "Vi målar moln", "Du håller paraplyet",
  "De plockar blåbär", "Nu kommer tåget", "Fjärilen vilar här",
  "Min strumpa saknas", "Där ligger boken", "Sam vill rita",
  "Någon knackar försiktigt", "Alva skalar moroten", "En groda kväker",
  "Två båtar gungar", "Jag knyter skorna", "Kim matar katten",
  "Vi delar äpplet", "Vattnet känns kallt", "En spindel spinner tråd",
  "Jag kan hoppa högt", "Tre myror bär mat", "Vi gömmer oss här",
  "Din tomma hink flyter", "Din boll ligger ute", "Katten smyger bakom stolen",
  "Hästen äter sitt hö", "Min cykel har ringklocka", "Solen värmer min kind",
  "På taket sitter skatan", "Jag hör ett tåg", "Morfar sopar bort löven",
  "Små droppar blir is", "Fåret står vid grinden", "Mitt torn föll omkull",
  "En liten krabba går sidledes", "Vi delar päronet i mitten", "Jag rullar bollen till dig",
  "Två små fåglar bygger bo", "Min röda vante är blöt", "En vit fjäder svävar ner",
  "Vi går över den bron", "Min syster planterar ett frö", "En skalbagge kryper under stenen",
  "Jag lägger skeden bredvid tallriken", "Vi tar med egen matsäck", "Vi hittar spår i leran",
];
const syllableGroups = [
  [
    "sol", "mus", "bil", "sko", "katt",
    "hus", "stol", "fisk", "räv", "glas",
    "träd", "snö", "bro", "moln", "sked",
    "skål", "hand", "fot", "gren", "tå",
  ],
  [
    "banan", "kanin", "raket", "apa", "lampa",
    "penna", "trumma", "spade", "klocka", "kudde",
    "jacka", "mössa", "gurka", "morot", "snigel",
    "anka", "fluga", "myra", "soffa", "cykel",
  ],
  [
    "elefant", "apelsin", "potatis", "tomater", "ekorre",
    "krokodil", "tulpaner", "ballonger", "nyckelring", "kamera",
    "paraply", "telefon", "paprika", "pelikan", "ananas",
    "badbyxor", "jordgubbe", "skolväska", "sköldpadda", "kastanjer",
  ],
  [
    "krokodiler", "elefanter", "papegoja", "motorcykel", "nyckelpiga",
    "helikopter", "vattenmelon", "avokado", "lokomotiv", "salamander",
    "termometer", "bibliotek", "apelsiner", "astronauter", "apoteket",
    "tulpanerna", "kaninerna", "melodier", "ballongerna", "tomaterna",
  ],
];

export function tapRounds(mode: "sentence" | "syllables"): SoundPlayRound[] {
  if (mode === "sentence") return sentences.map(sentence => {
    const count = sentence.split(" ").length;
    return [sentence + ".", String(count), [], { taps: count, unit: "ord" }];
  });
  const rounds: SoundPlayRound[] = [];
  const longestGroup = Math.max(...syllableGroups.map(words => words.length));
  for (let position = 0; position < longestGroup; position++) {
    for (const [index, words] of syllableGroups.entries()) {
      const word = words[position];
      const count = index + 1;
      if (word) rounds.push([word + ".", String(count), [], { taps: count, unit: "stavelser" }]);
    }
  }
  return rounds;
}

export function guidedRounds(mode: GuidedMode): SoundPlayRound[] {
  const rows = examples[mode];
  const activity = (answer: string) => mode === "listen" || mode === "phonemes" ? { clip: clips[answer] } : undefined;
  const rounds: SoundPlayRound[] = rows.map(([question, answer, other, third], index) => {
    const choices = [other, third];
    choices.splice(index % 3, 0, answer);
    return [question, answer, choices, activity(answer)];
  });
  // For this reviewed pool the last written character distinguishes the target endings.
  // Exclude matching distractors before placing the correct picture.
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
        if (mode === "ending" && choices.some(word => word.slice(-1) === answer.slice(-1))) continue;
        choices.splice(rounds.length % 3, 0, answer);
        const icons = choices.map(word => soundPlayPictures[word]);
        const key = question + choices.slice().sort().join("|");
        if (icons.some(icon => !icon) || new Set(icons).size < 3 || seen.has(key)) continue;
        seen.add(key);
        rounds.push([question, answer, choices, activity(answer)]);
        if (rounds.length === rows.length + 1000) return rounds;
      }
    }
  }
  throw new Error("För få bildalternativ i " + mode);
}

