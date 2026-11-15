import type {ContentLanguage} from "./validation";
import type {SoundPlayRound} from "./swedishSoundPlayWords";

// Stable concept order: names are localized explicitly, never inferred from pictures.
const concepts = [
  ["knock", "🚪"], ["phone", "☎️"], ["piano", "🎹"], ["drum", "🥁"],
  ["clock", "⏰"], ["flute", "🪈"], ["siren", "🚑"], ["engine", "🏍️"],
  ["rain", "🌧️"], ["guitar", "🎸"], ["ticking", "🕰️"], ["shutter", "📷"],
  ["snowstorm", "🌨️💨"],
] as const;
const labels: Record<ContentLanguage, string[]> = {
  sv: ["Dörr","Telefon","Piano","Trumma","Väckarklocka","Flöjt","Ambulans","Motorcykel","Regn","Gitarr","Klocka","Kamera","Snöstorm"],
  en: ["Door","Telephone","Piano","Drum","Alarm clock","Flute","Ambulance","Motorcycle","Rain","Guitar","Clock","Camera","Snowstorm"],
  fi: ["Ovi","Puhelin","Piano","Rumpu","Herätyskello","Huilu","Ambulanssi","Moottoripyörä","Sade","Kitara","Kello","Kamera","Lumimyrsky"],
  nb: ["Dør","Telefon","Piano","Tromme","Vekkerklokke","Fløyte","Ambulanse","Motorsykkel","Regn","Gitar","Klokke","Kamera","Snøstorm"],
  da: ["Dør","Telefon","Klaver","Tromme","Vækkeur","Fløjte","Ambulance","Motorcykel","Regn","Guitar","Ur","Kamera","Snestorm"],
  de: ["Tür","Telefon","Klavier","Trommel","Wecker","Flöte","Krankenwagen","Motorrad","Regen","Gitarre","Uhr","Kamera","Schneesturm"],
  es: ["Puerta","Teléfono","Piano","Tambor","Despertador","Flauta","Ambulancia","Motocicleta","Lluvia","Guitarra","Reloj","Cámara","Tormenta de nieve"],
  fr: ["Porte","Téléphone","Piano","Tambour","Réveil","Flûte","Ambulance","Moto","Pluie","Guitare","Horloge","Appareil photo","Tempête de neige"],
  sr: ["Врата","Телефон","Клавир","Бубањ","Будилник","Флаута","Хитна помоћ","Мотоцикл","Киша","Гитара","Сат","Фотоапарат","Снежна олуја"],
  "zh-Hans": ["门","电话","钢琴","鼓","闹钟","长笛","救护车","摩托车","雨","吉他","时钟","照相机","暴风雪"],
  ja: ["ドア","電話","ピアノ","太鼓","目覚まし時計","フルート","救急車","オートバイ","雨","ギター","時計","カメラ","吹雪"],
  ko: ["문","전화기","피아노","북","알람 시계","플루트","구급차","오토바이","비","기타","시계","카메라","눈보라"],
};
export const objectSoundCopy: Record<ContentLanguage, {mode: string; play: string; question: string; error: string; muted: string}> = {
  sv: {mode:"Lyssna på ljud",play:"Spela",question:"Vad hör du?",error:"Ljudet kunde inte spelas. Tryck på Spela igen.",muted:"Ljudet är avstängt. Slå på ljudet och tryck på Spela igen."},
  en: {mode:"Recognise sounds",play:"Play",question:"What can you hear?",error:"The sound could not play. Press Play again.",muted:"Sound is off. Turn it on and press Play again."},
  fi: {mode:"Tunnista ääni",play:"Toista",question:"Mitä kuulet?",error:"Ääntä ei voitu toistaa. Paina Toista uudelleen.",muted:"Ääni on pois päältä. Laita ääni päälle ja paina Toista uudelleen."},
  nb: {mode:"Kjenn igjen lyden",play:"Spill av",question:"Hva hører du?",error:"Lyden kunne ikke spilles av. Trykk Spill av igjen.",muted:"Lyden er slått av. Slå den på og trykk Spill av igjen."},
  da: {mode:"Genkend lyden",play:"Afspil",question:"Hvad hører du?",error:"Lyden kunne ikke afspilles. Tryk Afspil igen.",muted:"Lyden er slået fra. Slå den til, og tryk Afspil igen."},
  de: {mode:"Geräusche erkennen",play:"Abspielen",question:"Was hörst du?",error:"Das Geräusch konnte nicht abgespielt werden. Drücke erneut auf Abspielen.",muted:"Der Ton ist ausgeschaltet. Schalte ihn ein und drücke erneut auf Abspielen."},
  es: {mode:"Reconoce el sonido",play:"Reproducir",question:"¿Qué oyes?",error:"No se pudo reproducir el sonido. Pulsa Reproducir otra vez.",muted:"El sonido está desactivado. Actívalo y pulsa Reproducir otra vez."},
  fr: {mode:"Reconnaître les sons",play:"Écouter",question:"Qu’entends-tu ?",error:"Le son n’a pas pu être lu. Appuie à nouveau sur Écouter.",muted:"Le son est coupé. Active-le et appuie à nouveau sur Écouter."},
  sr: {mode:"Препознај звук",play:"Пусти",question:"Шта чујеш?",error:"Звук није могао да се пусти. Поново притисни Пусти.",muted:"Звук је искључен. Укључи звук и поново притисни Пусти."},
  "zh-Hans": {mode:"辨认声音",play:"播放",question:"你听到了什么？",error:"无法播放声音。请再次按播放。",muted:"声音已关闭。请打开声音，再按播放。"},
  ja: {mode:"音を聞き分けよう",play:"再生",question:"何の音が聞こえる？",error:"音を再生できませんでした。もう一度「再生」を押してください。",muted:"音がオフです。音をオンにして、もう一度「再生」を押してください。"},
  ko: {mode:"소리 알아맞히기",play:"재생",question:"무슨 소리가 들리나요?",error:"소리를 재생할 수 없어요. 다시 재생을 눌러 주세요.",muted:"소리가 꺼져 있어요. 소리를 켜고 재생을 다시 눌러 주세요."},
};
// Natural sounds lack a reliably recognisable source for young children.
// Keep only one clock task; ticking and alarm-clock pictures are too easy to confuse.
const excludedListeningClips = new Set<string>(["rain", "snowstorm", "ticking"]);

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
  knock: ["guitar", "engine"],
  phone: ["drum", "engine"],
  piano: ["knock", "engine"],
  drum: ["flute", "guitar"],
  clock: ["guitar", "engine"],
  flute: ["engine", "shutter"],
  siren: ["piano", "drum"],
  engine: ["flute", "shutter"],
  guitar: ["knock", "engine"],
  shutter: ["piano", "engine"],
};
export function objectSoundRounds(language: ContentLanguage): SoundPlayRound[] {
  // Filter before choosing distractors: excluded sounds must never remain as answer options.
  const active = concepts.map(([clip], index) => ({clip, index}))
    .filter(({clip}) => !excludedListeningClips.has(clip));
  return active.map(({clip, index}, position) => {
    const names = labels[language];
    const safe = distractorClips[clip];
    if (!safe) throw new Error(`Missing reviewed sound distractors for ${clip}`);
    const choices = safe.map(otherClip => {
      const other = active.find(entry => entry.clip === otherClip);
      if (!other) throw new Error(`Unavailable sound distractor: ${otherClip}`);
      return names[other.index];
    });
    choices.splice(position % 3, 0, names[index]);
    return [objectSoundCopy[language].question, names[index], choices, {clip, stage:"listen"}];
  });
}
