import type {ContentLanguage} from "./validation";
import type {SoundPlayRound} from "./swedishSoundPlayWords";

// Stable concept order: names are localized explicitly, never inferred from pictures.
const concepts = [
  ["knock", "🚪"], ["phone", "☎️"], ["piano", "🎹"], ["drum", "🥁"],
  ["clock", "⏰"], ["flute", "🪈"], ["siren", "🚑"], ["engine", "🏍️"],
  ["rain", "🌧️"], ["guitar", "🎸"], ["ticking", "🕰️"], ["dog", "🐕"],
  ["snowstorm", "🌨️💨"],
] as const;
const labels: Record<ContentLanguage, string[]> = {
  sv: ["Dörr","Telefon","Piano","Trumma","Väckarklocka","Flöjt","Ambulans","Motorcykel","Regn","Gitarr","Klocka","Hund","Snöstorm"],
  en: ["Door","Telephone","Piano","Drum","Alarm clock","Flute","Ambulance","Motorcycle","Rain","Guitar","Clock","Dog","Snowstorm"],
  fi: ["Ovi","Puhelin","Piano","Rumpu","Herätyskello","Huilu","Ambulanssi","Moottoripyörä","Sade","Kitara","Kello","Koira","Lumimyrsky"],
  nb: ["Dør","Telefon","Piano","Tromme","Vekkerklokke","Fløyte","Ambulanse","Motorsykkel","Regn","Gitar","Klokke","Hund","Snøstorm"],
  da: ["Dør","Telefon","Klaver","Tromme","Vækkeur","Fløjte","Ambulance","Motorcykel","Regn","Guitar","Ur","Hund","Snestorm"],
  de: ["Tür","Telefon","Klavier","Trommel","Wecker","Flöte","Krankenwagen","Motorrad","Regen","Gitarre","Uhr","Hund","Schneesturm"],
  es: ["Puerta","Teléfono","Piano","Tambor","Despertador","Flauta","Ambulancia","Motocicleta","Lluvia","Guitarra","Reloj","Perro","Tormenta de nieve"],
  fr: ["Porte","Téléphone","Piano","Tambour","Réveil","Flûte","Ambulance","Moto","Pluie","Guitare","Horloge","Chien","Tempête de neige"],
  sr: ["Врата","Телефон","Клавир","Бубањ","Будилник","Флаута","Хитна помоћ","Мотоцикл","Киша","Гитара","Сат","Пас","Снежна олуја"],
  "zh-Hans": ["门","电话","钢琴","鼓","闹钟","长笛","救护车","摩托车","雨","吉他","时钟","狗","暴风雪"],
  ja: ["ドア","電話","ピアノ","太鼓","目覚まし時計","フルート","救急車","オートバイ","雨","ギター","時計","犬","吹雪"],
  ko: ["문","전화기","피아노","북","알람 시계","플루트","구급차","오토바이","비","기타","시계","개","눈보라"],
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
};
// Candidate pools: keep alarms apart and avoid similar motor sounds.
const variedDistractorClips: Record<string, readonly string[]> = {
  phone: ["drum", "engine", "dog", "guitar"],
  piano: ["dog", "engine", "siren", "clock"],
  drum: ["flute", "guitar", "dog", "engine"],
  clock: ["guitar", "engine", "dog", "flute"],
  flute: ["engine", "dog", "drum", "clock"],
  siren: ["piano", "drum", "dog", "guitar"],
  engine: ["flute", "dog", "piano", "drum"],
  guitar: ["dog", "engine", "siren", "clock"],
  dog: ["piano", "engine", "flute", "drum"],
};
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
  return active.map(({clip, index}, position) => {
    const names = labels[language];
    const safe = random ? shuffled(variedDistractorClips[clip], random).slice(0, 2) : distractorClips[clip];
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
