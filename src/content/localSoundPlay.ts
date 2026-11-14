import {finnishMemoryWords,finnishModes,finnishPictures} from "./finnishListeningPath";
import {norwegianModes} from "./norwegianListeningPath";
import {danishModes} from "./danishListeningPath";
import {spanishModes} from "./spanishListeningPath";
import {frenchModes} from "./frenchListeningPath";
import {germanModes} from "./germanListeningPath";
import {serbianModes} from "./serbianListeningPath";
import type { ContentLanguage } from "./validation";
import type { SoundPlayMode, SoundPlayRound } from "./swedishSoundPlayWords";
import activities from "./soundPlay/activities.json";
import pictures0 from "./soundPlay/fi.json";
import pictures1 from "./soundPlay/nb.json";
import pictures2 from "./soundPlay/da.json";
import pictures3 from "./soundPlay/de.json";
import pictures4 from "./soundPlay/es.json";
import pictures5 from "./soundPlay/fr.json";
import pictures6 from "./soundPlay/sr.json";
import pictures7 from "./soundPlay/zh-Hans.json";
import pictures8 from "./soundPlay/ja.json";
import pictures9 from "./soundPlay/ko.json";

const pictures: Record<keyof typeof activities, Record<string, string>> = {
  "fi": finnishPictures,
  "nb": pictures1,
  "da": pictures2,
  "de": pictures3,
  "es": pictures4,
  "fr": pictures5,
  "sr": pictures6,
  "zh-Hans": pictures7,
  "ja": pictures8,
  "ko": pictures9,
};
const modes = ["all", "rhyme", "onset", "blend", "first", "middle", "last"] as const;
// Mandarin oral training and listening memory are distinct. These labels
// refer to the spoken-language concepts, not written-character counting.
export const chineseModes = [
  {value:"course",label:"循序练习"},{value:"all",label:"混合练习"},
  {value:"listen",label:"辨认声音"},{value:"rhyme",label:"找韵脚"},
  {value:"sentence",label:"数一数听到的词"},{value:"syllables",label:"拍拍音节"},
  {value:"onset",label:"找声母"},{value:"oddOnset",label:"哪个词的声母不一样？"},
  {value:"blend",label:"合成词语"},{value:"removePart",label:"去掉词语的一部分"},
  {value:"memory",label:"听觉记忆"},
  {value:"first",label:"听一听：第一个"},
  {value:"middle",label:"听一听：中间"},
  {value:"last",label:"听一听：最后一个"}
] as const;

export const japaneseModes = [
  {value:"course",label:"じゅんばんにれんしゅう"},
  {value:"all",label:"いろいろな音あそび"},
  {value:"listen",label:"音をききわける"},
  {value:"rhyme",label:"おわりの拍をきく"},
  {value:"syllables",label:"拍（モーラ）をたたく"},
  {value:"blend",label:"音をつなげる"},
  {value:"onset",label:"はじめの音をきく"},
  {value:"oddOnset",label:"はじめの音がちがうのは？"},
  {value:"removePart",label:"ことばの一部をとろう"},
  {value:"memory",label:"べつのあそび・きくきおく"},
  {value:"first",label:"さいしょにきいたことば"},
  {value:"middle",label:"まんなかにきいたことば"},
  {value:"last",label:"さいごにきいたことば"},
] as const;
export const koreanModes = [
  {value:"course",label:"차근차근 연습"},
  {value:"all",label:"소리 놀이 모두"},
  {value:"listen",label:"물건 소리 듣기"},
  {value:"rhyme",label:"끝음절 찾기"},
  {value:"sentence",label:"말 덩어리 세기"},
  {value:"syllables",label:"음절 박수치기"},
  {value:"blend",label:"음절 이어 말하기"},
  {value:"onset",label:"첫 자음 찾기"},
  {value:"oddOnset",label:"첫소리가 다른 낱말 찾기"},
  {value:"removePart",label:"말의 한 부분 빼기"},
  {value:"ending",label:"끝 받침 소리 찾기"},
  {value:"memory",label:"따로 하는 듣기 기억"},
  {value:"first",label:"첫 번째 말 기억"},
  {value:"middle",label:"가운데 말 기억"},
  {value:"last",label:"마지막 말 기억"},
] as const;

// All supported local packs have their own reviewed mode list. Keep the mapping
// exhaustive so adding a language cannot silently inherit another pack's modes.
const localizedModes = {
  fi: finnishModes, nb: norwegianModes, da: danishModes,
  es: spanishModes, fr: frenchModes, de: germanModes,
  sr: serbianModes, "zh-Hans": chineseModes,
  ja: japaneseModes, ko: koreanModes,
} satisfies Record<Exclude<ContentLanguage, "sv" | "en">,
  readonly {value: string; label: string}[]>;

export function localSoundPlay(language: ContentLanguage) {
  if (language === "sv" || language === "en") return undefined;
  const activity = activities[language];
  return { ...activity, pictures: pictures[language], modes: localizedModes[language] };
}

export function localRounds(language: ContentLanguage, mode: SoundPlayMode): SoundPlayRound[] {
  const pack = localSoundPlay(language);
  if (!pack) return [];
  const lessons: SoundPlayRound[] = [];
  for (const [kind, bank] of pack.exercise.entries()) {
    if (mode !== "all" && mode !== modes[kind + 1]) continue;
    for (const [i, [cue, answer]] of bank.entries()) {
      const options = [bank[(i + 1) % bank.length][1], bank[(i + 2) % bank.length][1]];
      options.splice((kind + i) % 3, 0, answer);
      lessons.push([pack.questions[kind].replace("%", cue), answer, options]);
    }
  }
  const words = language === "fi" ? finnishMemoryWords : Object.keys(pack.pictures);
  const separator = " … ";
  const listeningCount = 2618 - pack.exercise.reduce((n, bank) => n + bank.length, 0);
  for (let i = 0; i < listeningCount; i++) {
    const position = i % 3;
    if (mode !== "all" && mode !== modes[position + 4]) continue;
    const target = i * 137 % words.length;
    const cycle = Math.floor(i / words.length);
    const answer = words[target];
    const others = [words[(target + 151 + cycle * 23) % words.length], words[(target + 613 + cycle * 47) % words.length]];
    const sequence = [...others];
    sequence.splice(position, 0, answer);
    const options = others.reverse();
    options.splice(Math.floor(i / 3) % 3, 0, answer);
    const round:SoundPlayRound=[pack.questions[position + 3] + " " + sequence.join(separator), answer, options];
    if(language === "fi" || language === "da" || language === "es" || language === "fr" || language === "sr" || language === "ja" || language === "ko") round[3]={sequence,position:position as 0|1|2,stage:"memory"};
    lessons.push(round);
  }
  return lessons;
}
