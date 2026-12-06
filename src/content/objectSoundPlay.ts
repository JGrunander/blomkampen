import type {ContentLanguage} from "./validation";
import type {SoundPlayRound} from "./swedishSoundPlayWords";

// Stable concept order: names are localized explicitly, never inferred from pictures.
const concepts = [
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
  ["train", "🚂"],
  ["carhorn", "🚗"],
  ["bubbles", "🫧"],
  ["basketball", "🏀"],
  ["scissors", "✂️"],
  ["zipper", "🧥"],
  ["bell", "🔔"],
  ["helicopter", "🚁"],
  ["frog", "🐸"],
  ["trumpet", "🎺"],
] as const;
const labels: Record<ContentLanguage, string[]> = {
  sv: ["Dörr","Telefon","Piano","Trumma","Väckarklocka","Flöjt","Ambulans","Motorcykel","Regn","Gitarr","Klocka","Hund","Snöstorm","Katt", "Ko", "Får", "Häst", "Anka", "Fågel", "Hav", "Nycklar", "Handklappning", "Bi", "Tåg", "Bil", "Bubblor", "Basketboll", "Sax", "Dragkedja", "Klockringning", "Helikopter", "Groda", "Trumpet"],
  en: ["Door","Telephone","Piano","Drum","Alarm clock","Flute","Ambulance","Motorcycle","Rain","Guitar","Clock","Dog","Snowstorm","Cat", "Cow", "Sheep", "Horse", "Duck", "Bird", "Sea", "Keys", "Clapping", "Bee", "Train", "Car", "Bubbles", "Basketball", "Scissors", "Zipper", "Bell", "Helicopter", "Frog", "Trumpet"],
  fi: ["Ovi","Puhelin","Piano","Rumpu","Herätyskello","Huilu","Ambulanssi","Moottoripyörä","Sade","Kitara","Kello","Koira","Lumimyrsky","Kissa", "Lehmä", "Lammas", "Hevonen", "Ankka", "Lintu", "Meri", "Avaimet", "Taputus", "Mehiläinen", "Juna", "Auto", "Kuplat", "Koripallo", "Sakset", "Vetoketju", "Kello soi", "Helikopteri", "Sammakko", "Trumpetti"],
  nb: ["Dør","Telefon","Piano","Tromme","Vekkerklokke","Fløyte","Ambulanse","Motorsykkel","Regn","Gitar","Klokke","Hund","Snøstorm","Katt", "Ku", "Sau", "Hest", "And", "Fugl", "Hav", "Nøkler", "Klapping", "Bie", "Tog", "Bil", "Bobler", "Basketball", "Saks", "Glidelås", "Bjelle", "Helikopter", "Frosk", "Trompet"],
  da: ["Dør","Telefon","Klaver","Tromme","Vækkeur","Fløjte","Ambulance","Motorcykel","Regn","Guitar","Ur","Hund","Snestorm","Kat", "Ko", "Får", "Hest", "And", "Fugl", "Hav", "Nøgler", "Håndklap", "Bi", "Tog", "Bil", "Bobler", "Basketbold", "Saks", "Lynlås", "Håndklokke", "Helikopter", "Frø", "Trompet"],
  de: ["Tür","Telefon","Klavier","Trommel","Wecker","Flöte","Krankenwagen","Motorrad","Regen","Gitarre","Uhr","Hund","Schneesturm","Katze", "Kuh", "Schaf", "Pferd", "Ente", "Vogel", "Meer", "Schlüssel", "Händeklatschen", "Biene", "Zug", "Auto", "Blasen", "Basketball", "Schere", "Reißverschluss", "Glocke", "Hubschrauber", "Frosch", "Trompete"],
  es: ["Puerta","Teléfono","Piano","Tambor","Despertador","Flauta","Ambulancia","Motocicleta","Lluvia","Guitarra","Reloj","Perro","Tormenta de nieve","Gato", "Vaca", "Oveja", "Caballo", "Pato", "Pájaro", "Mar", "Llaves", "Aplausos", "Abeja", "Tren", "Coche", "Burbujas", "Balón de baloncesto", "Tijeras", "Cremallera", "Campana", "Helicóptero", "Rana", "Trompeta"],
  fr: ["Porte","Téléphone","Piano","Tambour","Réveil","Flûte","Ambulance","Moto","Pluie","Guitare","Horloge","Chien","Tempête de neige","Chat", "Vache", "Mouton", "Cheval", "Canard", "Oiseau", "Mer", "Clés", "Applaudissements", "Abeille", "Train", "Voiture", "Bulles", "Ballon de basket", "Ciseaux", "Fermeture éclair", "Cloche", "Hélicoptère", "Grenouille", "Trompette"],
  sr: ["Врата","Телефон","Клавир","Бубањ","Будилник","Флаута","Хитна помоћ","Мотоцикл","Киша","Гитара","Сат","Пас","Снежна олуја","Мачка", "Крава", "Овца", "Коњ", "Патка", "Птица", "Море", "Кључеви", "Пљескање", "Пчела", "Воз", "Аутомобил", "Мехурићи", "Кошаркашка лопта", "Маказе", "Рајсфершлус", "Звоно", "Хеликоптер", "Жаба", "Труба"],
  "zh-Hans": ["门","电话","钢琴","鼓","闹钟","长笛","救护车","摩托车","雨","吉他","时钟","狗","暴风雪","猫", "牛", "绵羊", "马", "鸭子", "鸟", "大海", "钥匙", "拍手", "蜜蜂", "火车", "汽车", "气泡", "篮球", "剪刀", "拉链", "铃铛", "直升机", "青蛙", "小号"],
  ja: ["ドア","電話","ピアノ","太鼓","目覚まし時計","フルート","救急車","オートバイ","雨","ギター","時計","犬","吹雪","猫", "牛", "羊", "馬", "アヒル", "鳥", "海", "鍵", "拍手", "ハチ", "電車", "自動車", "泡", "バスケットボール", "はさみ", "ファスナー", "ベル", "ヘリコプター", "カエル", "トランペット"],
  ko: ["문","전화기","피아노","북","알람 시계","플루트","구급차","오토바이","비","기타","시계","개","눈보라","고양이", "소", "양", "말", "오리", "새", "바다", "열쇠", "박수", "벌", "기차", "자동차", "거품", "농구공", "가위", "지퍼", "종", "헬리콥터", "개구리", "트럼펫"],
};
export const objectSoundCopy: Record<ContentLanguage, {mode: string; play: string; question: string; error: string; muted: string}> = {
  sv: {mode:"Lyssna på ljud",play:"Hör ljudet",question:"Vad hör du?",error:"Ljudet kunde inte spelas. Tryck på Hör ljudet igen.",muted:"Ljudet är avstängt. Slå på ljudet och tryck på Hör ljudet igen."},
  en: {mode:"Recognise sounds",play:"Hear the sound",question:"What can you hear?",error:"The sound could not play. Press Hear the sound again.",muted:"Sound is off. Turn it on and press Hear the sound again."},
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
  if (index < 0 || excludedListeningClips.has(concepts[index][0])) return undefined;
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
  train: ["cat", "piano"],
  carhorn: ["duck", "keys"],
  bubbles: ["engine", "guitar"],
  basketball: ["cow", "flute"],
  scissors: ["sheep", "waves"],
  zipper: ["dog", "piano"],
  bell: ["horse", "cat"],
  helicopter: ["keys", "duck"],
  frog: ["guitar", "clap"],
  trumpet: ["bird", "cow"],

};
// Apply exclusions between every pair, including the two wrong answers.
const confusable = [
  ["bell","phone","clock","keys","siren"], ["carhorn","train","siren","phone","clock"],
  ["helicopter","engine","bee","train"], ["basketball","drum","clap","horse"],
  ["trumpet","carhorn","train","flute","siren"], ["scissors","zipper","keys","clap"], ["frog","duck","sheep"], ["bubbles","waves"],
  ["phone", "clock", "siren"], ["engine", "bee"], ["clap", "drum"],
  ["flute", "bird"], ["guitar", "piano"], ["keys", "phone", "clock"],
];
function compatible(a: string, b: string) {
  return a !== b && !confusable.some(group => group.includes(a) && group.includes(b));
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
    .filter(({clip}) => !excludedListeningClips.has(clip));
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
