import type {ContentLanguage} from "./validation";
import type {SoundPlayRound} from "./swedishSoundPlayWords";
import {recordedEffect} from "@/utils/privateAudio";
import additions from "./objectSoundAdditions.json";

// Stable concept order: names are localized explicitly, never inferred from pictures.
const reviewedConcepts = [
  ["knock", "🚪"], ["phone", "☎️"], ["piano", "🎹"], ["drum", "🥁"],
  ["clock", "⏰"], ["flute", "🪈"], ["siren", "🚑"], ["engine", "🏍️"],
  ["rain", "🌧️"], ["guitar", "🎸"], ["ticking", "🕰️"], ["dog", "🐕"],
  ["snowstorm", "🌨️💨"],
  ["cat", "🐈"],
  ["cow", "🐄"],
  ["sheep", "🐑"],
  ["horse", "🐎"],
  ["duck", "🦆"],
  ["bird", "🐦"],
  ["waves", "🌊"],
  ["keys", "🔑"],
  ["clap", "👏"],
  ["bee", "🐝"],
  // From here on: only in languages with names below, and only when the build has the
  // recording (content/audio/private-audio.json), so a question can always be heard.
  ["airplane", "✈️"],
  ["bus", "🚌"],
  ["cricket", "🦗"],
  ["elephant", "🐘"],
  ["frog", "🐸"],
  ["goat", "🐐"],
  ["goose", "🪿"],
  ["helicopter", "🚁"],
  ["hen", "🐔"],
  ["lion", "🦁"],
  ["owl", "🦉"],
  ["pig", "🐖"],
  ["pigeon", "🕊️"],
  ["rooster", "🐓"],
  ["toilet", "🚽"],
  ["toothbrush", "🪥"],
  ["train", "🚆"],
  ["violin", "🎻"],
  ["mouse-animal", "🐁"],
  ["shower", "🚿"],
  ["blocks", "🧱"],
  ["book-pages", "📖"],
  ["chalkboard", "🖍️"],
  ["children-laughing", "😂"],
  ["drinking", "🥤"],
  ["football-kick", "⚽"],
  ["keyboard-mouse", "⌨️"],
  ["pencil-writing", "✏️"],
  ["snow-footsteps", "👣"],
  ["water-drops", "💧"],
  ["frying", "🍳"],
  ["washing-hands", "🧼"],
  ["washing-machine", "🧺"],
  ["coffee-maker", "☕"],
  ["kettle", "🫖"],
  ["whisk", "🥣"],
  ["chopping", "🥕"],
  ["cutlery", "🍴"],
  ["fridge", "🧊"],
  ["opening-can", "🥫"],
  ["popcorn", "🍿"],
  ["pouring-milk", "🥛"],
  ["toaster", "🍞"],
  ["motorboat", "🚤"],
  ["accordion", "🪗"],
  ["bicycle-bell", "🔔"],
  ["crow", "🐦‍⬛"],
  ["cuckoo", "🐤"],
  ["donkey", "🫏"],
  ["doorbell", "🛎️"],
  ["leaves", "🍂"],
  ["maracas", "🪇"],
  ["seagull", "🕊️"],
  ["stream", "🏞️"],
  ["tractor", "🚜"],
  ["trumpet", "🎺"],
  ["vacuum", "🧹"],
  ["wind", "🌬️"],
  ["woodpecker", "🪵"],
  ["bouncing-ball", "🏀"],
  ["xylophone", "🎶"],
  ["harmonica", "🎵"],
  ["tambourine", "🥁"],
  ["ukulele", "🎸"],
  ["truck", "🚚"],
  ["car-pass", "🚗"],
  ["fire", "🔥"],
  ["wolf", "🐺"],
  ["monkey", "🐒"],
  ["turkey", "🦃"],
  ["saxophone", "🎷"],
  ["car-horn", "🚗"],
  ["sneeze", "🤧"],
  ["snoring", "😴"],
  ["baby-crying", "👶"],
  ["church-bell", "⛪"],
] as const;
// Later effects are plain rows in objectSoundAdditions.json, approved by the owner in his sound list.
type AddedSound = { clip: string; symbol: string; sv: string; en: string; distractors: [string, string]; alike: string[] };
const added = additions as unknown as AddedSound[];
const concepts: readonly (readonly [string, string])[] = [...reviewedConcepts, ...added.map(row => [row.clip, row.symbol] as const)];
// Household and faint scratching sounds were too hard for children and have no recording in the
// build any more (owner decision 26 December): fridge, coffee-maker, kettle, frying, whisk, toaster, cutlery, opening-can, pouring-milk, chopping, washing-machine, washing-hands, chalkboard, pencil-writing, book-pages, blocks.
const BUNDLED = concepts.findIndex(([clip]) => clip === "airplane");
// The old bundled rain and knock stay excluded; their new recordings (26 December) may be used.
const available = (language: ContentLanguage, index: number) => index < BUNDLED && !excludedListeningClips.has(concepts[index][0])
  || index < labels[language].length && labels[language].length > BUNDLED && !!recordedEffect(concepts[index][0]);
const labels: Record<ContentLanguage, string[]> = {
  sv: ["Dörr","Telefon","Piano","Trumma","Väckarklocka","Flöjt","Ambulans","Motorcykel","Regn","Gitarr","Klocka","Hund","Snöstorm","Katt", "Ko", "Får", "Häst", "Anka", "Fågel", "Hav", "Nycklar", "Handklappning", "Bi",
    "Flygplan", "Buss", "Syrsa", "Elefant", "Groda", "Get", "Gås", "Helikopter", "Höna", "Lejon", "Uggla", "Gris", "Duva", "Tupp", "Toalett", "Tandborste", "Tåg", "Fiol", "Mus", "Dusch", "Klossar", "Bok", "Krita", "Skratt", "Dricka", "Fotboll", "Tangentbord", "Penna", "Steg i snö", "Vattendroppar", "Stekpanna", "Tvätta händer", "Tvättmaskin", "Kaffebryggare", "Vattenkokare", "Visp", "Hacka morot", "Bestick", "Kylskåp", "Burk", "Popcorn", "Mjölk", "Brödrost", "Motorbåt", "Dragspel", "Ringklocka", "Kråka", "Gök", "Åsna", "Dörrklocka", "Löv", "Maracas", "Mås", "Bäck", "Traktor", "Trumpet", "Dammsugare", "Vind", "Hackspett", "Boll", "Xylofon", "Munspel", "Tamburin", "Ukulele", "Lastbil", "Bil", "Eld", "Varg", "Apa", "Kalkon", "Saxofon", "Biltuta", "Nysning", "Snarkning", "Gråtande bebis", "Kyrkklocka"],
  en: ["Door","Telephone","Piano","Drum","Alarm clock","Flute","Ambulance","Motorcycle","Rain","Guitar","Clock","Dog","Snowstorm","Cat", "Cow", "Sheep", "Horse", "Duck", "Bird", "Sea", "Keys", "Clapping", "Bee",
    "Aeroplane", "Bus", "Cricket", "Elephant", "Frog", "Goat", "Goose", "Helicopter", "Hen", "Lion", "Owl", "Pig", "Pigeon", "Cockerel", "Toilet", "Toothbrush", "Train", "Violin", "Mouse", "Shower", "Blocks", "Book", "Chalk", "Laughter", "Drinking", "Football", "Keyboard", "Pencil", "Steps in snow", "Water drops", "Frying pan", "Washing hands", "Washing machine", "Coffee maker", "Kettle", "Whisk", "Chopping", "Cutlery", "Fridge", "Can", "Popcorn", "Milk", "Toaster", "Motorboat", "Accordion", "Bicycle bell", "Crow", "Cuckoo", "Donkey", "Doorbell", "Leaves", "Maracas", "Seagull", "Stream", "Tractor", "Trumpet", "Vacuum cleaner", "Wind", "Woodpecker", "Ball", "Xylophone", "Harmonica", "Tambourine", "Ukulele", "Lorry", "Car", "Fire", "Wolf", "Monkey", "Turkey", "Saxophone", "Car horn", "Sneezing", "Snoring", "Crying baby", "Church bell"],
  fi: ["Ovi","Puhelin","Piano","Rumpu","Herätyskello","Huilu","Ambulanssi","Moottoripyörä","Sade","Kitara","Kello","Koira","Lumimyrsky","Kissa", "Lehmä", "Lammas", "Hevonen", "Ankka", "Lintu", "Meri", "Avaimet", "Taputus", "Mehiläinen"],
  nb: ["Dør","Telefon","Piano","Tromme","Vekkerklokke","Fløyte","Ambulanse","Motorsykkel","Regn","Gitar","Klokke","Hund","Snøstorm","Katt", "Ku", "Sau", "Hest", "And", "Fugl", "Hav", "Nøkler", "Klapping", "Bie"],
  da: ["Dør","Telefon","Klaver","Tromme","Vækkeur","Fløjte","Ambulance","Motorcykel","Regn","Guitar","Ur","Hund","Snestorm","Kat", "Ko", "Får", "Hest", "And", "Fugl", "Hav", "Nøgler", "Håndklap", "Bi"],
  de: ["Tür","Telefon","Klavier","Trommel","Wecker","Flöte","Krankenwagen","Motorrad","Regen","Gitarre","Uhr","Hund","Schneesturm","Katze", "Kuh", "Schaf", "Pferd", "Ente", "Vogel", "Meer", "Schlüssel", "Händeklatschen", "Biene"],
  es: ["Puerta","Teléfono","Piano","Tambor","Despertador","Flauta","Ambulancia","Motocicleta","Lluvia","Guitarra","Reloj","Perro","Tormenta de nieve","Gato", "Vaca", "Oveja", "Caballo", "Pato", "Pájaro", "Mar", "Llaves", "Aplausos", "Abeja"],
  fr: ["Porte","Téléphone","Piano","Tambour","Réveil","Flûte","Ambulance","Moto","Pluie","Guitare","Horloge","Chien","Tempête de neige","Chat", "Vache", "Mouton", "Cheval", "Canard", "Oiseau", "Mer", "Clés", "Applaudissements", "Abeille"],
  sr: ["Врата","Телефон","Клавир","Бубањ","Будилник","Флаута","Хитна помоћ","Мотоцикл","Киша","Гитара","Сат","Пас","Снежна олуја","Мачка", "Крава", "Овца", "Коњ", "Патка", "Птица", "Море", "Кључеви", "Пљескање", "Пчела"],
  "zh-Hans": ["门","电话","钢琴","鼓","闹钟","长笛","救护车","摩托车","雨","吉他","时钟","狗","暴风雪","猫", "牛", "绵羊", "马", "鸭子", "鸟", "大海", "钥匙", "拍手", "蜜蜂"],
  ja: ["ドア","電話","ピアノ","太鼓","目覚まし時計","フルート","救急車","オートバイ","雨","ギター","時計","犬","吹雪","猫", "牛", "羊", "馬", "アヒル", "鳥", "海", "鍵", "拍手", "ハチ"],
  ko: ["문","전화기","피아노","북","알람 시계","플루트","구급차","오토바이","비","기타","시계","개","눈보라","고양이", "소", "양", "말", "오리", "새", "바다", "열쇠", "박수", "벌"],
};
for (const row of added) { labels.sv.push(row.sv); labels.en.push(row.en); }
export const objectSoundCopy: Record<ContentLanguage, {mode: string; play: string; question: string; error: string; muted: string}> = {
  sv: {mode:"Lyssna på ljud",play:"Hör ljudet",question:"Vad hör du?",error:"Ljudet kunde inte spelas. Tryck på Hör ljudet igen.",muted:"Ljudet är avstängt. Slå på ljudet och tryck på Hör ljudet igen."},
  en: {mode:"Recognise sounds",play:"Listen to the sound",question:"What can you hear?",error:"The sound could not play. Press Listen to the sound again.",muted:"Sound is off. Turn it on and press Listen to the sound again."},
  fi: {mode:"Tunnista ääni",play:"Kuuntele ääni",question:"Mitä kuulet?",error:"Ääntä ei voitu toistaa. Paina Kuuntele ääni uudelleen.",muted:"Ääni on pois päältä. Laita ääni päälle ja paina Kuuntele ääni uudelleen."},
  nb: {mode:"Kjenn igjen lyden",play:"Hør lyden",question:"Hva hører du?",error:"Lyden kunne ikke spilles av. Trykk Hør lyden igjen.",muted:"Lyden er slått av. Slå den på og trykk Hør lyden igjen."},
  da: {mode:"Genkend lyden",play:"Hør lyden",question:"Hvad hører du?",error:"Lyden kunne ikke afspilles. Tryk Hør lyden igen.",muted:"Lyden er slået fra. Slå den til, og tryk Hør lyden igen."},
  de: {mode:"Geräusche erkennen",play:"Hör das Geräusch",question:"Was hörst du?",error:"Das Geräusch konnte nicht abgespielt werden. Drücke erneut auf Hör das Geräusch.",muted:"Der Ton ist ausgeschaltet. Schalte ihn ein und drücke erneut auf Hör das Geräusch."},
  es: {mode:"Reconoce el sonido",play:"Escucha el sonido",question:"¿Qué oyes?",error:"No se pudo reproducir el sonido. Pulsa Escucha el sonido otra vez.",muted:"El sonido está desactivado. Actívalo y pulsa Escucha el sonido otra vez."},
  fr: {mode:"Reconnaître les sons",play:"Écoute le son",question:"Qu’entends-tu ?",error:"Le son n’a pas pu être lu. Appuie à nouveau sur Écoute le son.",muted:"Le son est coupé. Active-le et appuie à nouveau sur Écoute le son."},
  sr: {mode:"Препознај звук",play:"Слушај звук",question:"Шта чујеш?",error:"Звук није могао да се пусти. Поново притисни Слушај звук.",muted:"Звук је искључен. Укључи звук и поново притисни Слушај звук."},
  "zh-Hans": {mode:"辨认声音",play:"听声音",question:"你听到了什么？",error:"声音无法播放。请再次点击“听声音”。",muted:"声音已关闭。请开启声音后再次点击“听声音”。"},
  ja: {mode:"音を聞き分けよう",play:"音を聞く",question:"何の音が聞こえる？",error:"音声を再生できませんでした。もう一度「音を聞く」を押してください。",muted:"音がオフです。音をオンにして、もう一度「音を聞く」を押してください。"},
  ko: {mode:"소리 알아맞히기",play:"소리 듣기",question:"무슨 소리가 들리나요?",error:"소리를 재생할 수 없어요. ‘소리 듣기’를 다시 눌러 주세요.",muted:"소리가 꺼져 있어요. 소리를 켠 뒤 ‘소리 듣기’를 다시 눌러 주세요."},
};
// Natural sounds lack a reliably recognisable source for young children.
// Keep only one clock task; ticking and alarm-clock pictures are too easy to confuse.
const excludedListeningClips = new Set<string>(["rain", "snowstorm", "ticking", "knock"]);

export function objectSound(language: ContentLanguage, word: string) {
  const index = labels[language].indexOf(word);
  if (index < 0 || !available(language, index)) return undefined;
  return {clip: concepts[index][0], picture: concepts[index][1]};
}
// Children should not need to distinguish a telephone bell from an alarm or
// siren in one question. These distractor pairs are stable across all locales
// and avoid both ambiguous clock/phone choices and similar percussive sources.
// Audio acceptance is separate; these are source-level semantic safeguards.
const distractorClips: Record<string, readonly [string, string]> = {
  phone: ["drum", "engine"],
  piano: ["dog", "engine"],
  drum: ["flute", "guitar"],
  clock: ["guitar", "engine"],
  flute: ["engine", "dog"],
  siren: ["piano", "drum"],
  engine: ["flute", "dog"],
  guitar: ["dog", "engine"],
  dog: ["piano", "engine"],
  cat: ["dog", "guitar"],
  cow: ["dog", "guitar"],
  sheep: ["dog", "guitar"],
  horse: ["dog", "guitar"],
  duck: ["dog", "guitar"],
  bird: ["dog", "guitar"],
  waves: ["dog", "guitar"],
  keys: ["dog", "guitar"],
  clap: ["dog", "guitar"],
  bee: ["dog", "guitar"],
  airplane: ["cat", "violin"],
  bus: ["owl", "toothbrush"],
  cricket: ["drum", "train"],
  elephant: ["guitar", "shower"],
  frog: ["train", "violin"],
  goat: ["piano", "helicopter"],
  goose: ["engine", "drum"],
  helicopter: ["cow", "piano"],
  hen: ["violin", "bus"],
  lion: ["keys", "flute"],
  owl: ["train", "drum"],
  pig: ["phone", "violin"],
  pigeon: ["engine", "piano"],
  rooster: ["drum", "waves"],
  toilet: ["dog", "guitar"],
  toothbrush: ["duck", "piano"],
  train: ["frog", "clap"],
  violin: ["horse", "bus"],
  "mouse-animal": ["drum", "train"],
  shower: ["sheep", "phone"],
  blocks: ["cat", "flute"],
  "book-pages": ["cow", "train"],
  chalkboard: ["rooster", "engine"],
  "children-laughing": ["piano", "bus"],
  drinking: ["violin", "dog"],
  "football-kick": ["sheep", "flute"],
  "keyboard-mouse": ["lion", "violin"],
  "pencil-writing": ["duck", "drum"],
  "snow-footsteps": ["cat", "phone"],
  "water-drops": ["guitar", "goat"],
  frying: ["violin", "bus"],
  "washing-hands": ["dog", "piano"],
  "washing-machine": ["owl", "violin"],
  "coffee-maker": ["cat", "drum"],
  kettle: ["rooster", "guitar"],
  whisk: ["cow", "train"],
  chopping: ["flute", "cat"],
  cutlery: ["frog", "waves"],
  fridge: ["duck", "children-laughing"],
  "opening-can": ["lion", "piano"],
  popcorn: ["horse", "violin"],
  "pouring-milk": ["phone", "goat"],
  toaster: ["sheep", "flute"],
  motorboat: ["bird", "piano"],
  accordion: ["rooster", "engine"],
  "bicycle-bell": ["cow", "drum"],
  crow: ["piano", "train"],
  cuckoo: ["bus", "guitar"],
  donkey: ["violin", "keys"],
  doorbell: ["dog", "waves"],
  leaves: ["phone", "lion"],
  maracas: ["cat", "train"],
  seagull: ["guitar", "bus"],
  stream: ["rooster", "violin"],
  tractor: ["cat", "clap"],
  trumpet: ["keys", "pig"],
  vacuum: ["bird", "drum"],
  wind: ["cow", "guitar"],
  woodpecker: ["waves", "horse"],
  "bouncing-ball": ["elephant", "violin"],
  xylophone: ["dog", "train"],
  harmonica: ["cow", "drum"],
  tambourine: ["cat", "bus"],
  ukulele: ["rooster", "engine"],
  truck: ["owl", "violin"],
  "car-pass": ["sheep", "drum"],
  fire: ["horse", "flute"],
  wolf: ["guitar", "train"],
  monkey: ["piano", "shower"],
  turkey: ["violin", "engine"],
  saxophone: ["dog", "helicopter"],
  "car-horn": ["cat", "piano"],
  sneeze: ["guitar", "horse"],
  snoring: ["flute", "duck"],
  "baby-crying": ["drum", "tractor"],
  "church-bell": ["cow", "train"],
  rain: ["dog", "guitar"],
  knock: ["cow", "flute"],
};
for (const row of added) distractorClips[row.clip] = row.distractors;
// Apply exclusions between every pair, including the two wrong answers.
const confusable: string[][] = [
  ["phone", "clock", "siren"], ["engine", "bee"], ["clap", "drum"],
  ["flute", "bird"], ["guitar", "piano"], ["keys", "phone", "clock"],
  ["bird", "duck", "goose", "hen", "rooster", "pigeon", "owl", "cricket", "mouse-animal", "frog", "crow", "cuckoo", "seagull", "turkey", "monkey"],
  ["sheep", "goat", "cow", "donkey"], ["lion", "pig", "elephant", "horse", "donkey"], ["elephant", "goose", "trumpet"],
  ["bicycle-bell", "doorbell", "phone", "clock", "siren", "keys"], ["cuckoo", "flute", "owl"],
  ["engine", "bee", "bus", "train", "airplane", "helicopter", "siren", "motorboat", "washing-machine", "fridge",
    "vacuum", "tractor", "wind", "truck", "car-pass"],
  ["waves", "shower", "toilet", "water-drops", "drinking", "airplane", "rain", "frying", "washing-hands", "kettle",
    "coffee-maker", "pouring-milk", "motorboat", "washing-machine", "stream", "wind", "vacuum"],
  ["frying", "popcorn", "rain"],
  ["wolf", "dog", "owl", "siren", "wind"], ["turkey", "sheep", "goat", "donkey"], ["monkey", "children-laughing", "seagull", "donkey"],
  ["car-horn", "car-pass", "truck", "bus", "siren", "phone", "trumpet", "goose", "saxophone", "bicycle-bell", "doorbell"],
  ["snoring", "pig", "lion", "engine", "motorboat"], ["baby-crying", "cat", "goat", "sheep", "children-laughing", "seagull"],
  ["sneeze", "snoring"], ["church-bell", "doorbell", "phone", "clock", "bicycle-bell", "piano", "xylophone"],
  ["violin", "guitar", "piano", "flute", "accordion", "trumpet", "xylophone", "harmonica", "ukulele", "saxophone"],
  ["maracas", "tambourine", "keys", "clap", "bicycle-bell"], ["xylophone", "bicycle-bell", "doorbell", "phone", "clock"], ["fire", "popcorn", "rain", "leaves", "stream", "wind"],
  ["pencil-writing", "chalkboard", "toothbrush", "book-pages", "snow-footsteps",
    "leaves", "maracas"],
  ["clap", "drum", "football-kick", "blocks", "keyboard-mouse", "snow-footsteps", "keys", "knock", "chopping",
    "whisk", "cutlery", "toaster", "opening-can", "popcorn", "fridge",
    "woodpecker", "bouncing-ball", "maracas", "leaves"],
];
const alikeAdded = (a: string, b: string) => added.some(row => row.clip === a && row.alike.includes(b));
function compatible(a: string, b: string) {
  return a !== b && !alikeAdded(a, b) && !alikeAdded(b, a) && !confusable.some(group => group.includes(a) && group.includes(b));
}
function chooseOthers(clip: string, pool: string[], uses: Map<string, number>, random: () => number) {
  const candidates = shuffled(pool.filter(other => compatible(clip, other)), random)
    .sort((a, b) => (uses.get(a) ?? 0) - (uses.get(b) ?? 0));
  const first = candidates[0];
  const second = candidates.find(other => compatible(first, other));
  if (!second) throw new Error("Missing distinct sound choices");
  for (const id of [first, second]) uses.set(id, (uses.get(id) ?? 0) + 1);
  return [first, second];
}
function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
// Opt-in randomness: callers must retain the generated round for replay/retry.
export function objectSoundRounds(language: ContentLanguage, random?: () => number): SoundPlayRound[] {
  // Filter before choosing distractors: excluded sounds must never remain as answer options.
  const active = concepts.map(([clip], index) => ({clip, index}))
    .filter(({index}) => available(language, index));
  const uses = new Map<string, number>();
  const pool = active.map(entry => entry.clip);
  return active.map(({clip, index}, position) => {
    const names = labels[language];
    const safe = random ? chooseOthers(clip, pool, uses, random) : distractorClips[clip];
    if (!safe) throw new Error(`Missing reviewed sound distractors for ${clip}`);
    const choices = safe.map(otherClip => {
      const other = active.find(entry => entry.clip === otherClip);
      if (!other) throw new Error(`Unavailable sound distractor: ${otherClip}`);
      return names[other.index];
    });
    choices.splice(random ? Math.floor(random() * 3) : position % 3, 0, names[index]);
    return [objectSoundCopy[language].question, names[index], choices, {clip, stage:"listen"}];
  });
}
