/** Bornholmslek: individually authored Korean final-coda listening contrasts.
 * Isolated citation forms only. Korean coda neutralisation is explicit here:
 * 닭/책/국 -> final [k̚], 꽃/옷/빛 -> final [t̚].
 * This is a conservative source assessment, NOT native ko-KR or TTS approval.
 * Do not extrapolate to sandhi/liaison, multisyllabic compounds or spelling tests.
 */
import type {SoundPlayRound} from "./swedishSoundPlayWords";

export const koreanReviewedCodaGroups = {
  "n": [
    "산",
    "문",
    "연",
    "펜"
  ],
  "m": [
    "밤",
    "땀"
  ],
  "l": [
    "별",
    "말",
    "귤",
    "불",
    "굴"
  ],
  "ng": [
    "빵",
    "종",
    "양"
  ],
  "k": [
    "국",
    "책",
    "닭"
  ],
  "p": [
    "집",
    "밥",
    "입"
  ],
  "t": [
    "꽃",
    "옷",
    "빛"
  ]
} as const;
export type KoreanCodaClass = keyof typeof koreanReviewedCodaGroups;
const codaByWord:Record<string,KoreanCodaClass> = Object.fromEntries(
  Object.entries(koreanReviewedCodaGroups).flatMap(([sound,words]) =>
    words.map(word=>[word,sound as KoreanCodaClass]))
);
export function koreanReviewedFinalSound(word:string):KoreanCodaClass|undefined {
  return codaByWord[word];
}

// cue, correct answer, two individually checked words with DIFFERENT final sounds.
// Every option has a distinct source illustration in ko.json.
export const koreanEndingSource:readonly (readonly [
  coda:KoreanCodaClass,cue:string,answer:string,wrong1:string,wrong2:string
])[] = [
  [
    "n",
    "산",
    "문",
    "별",
    "빵"
  ],
  [
    "n",
    "문",
    "연",
    "밥",
    "종"
  ],
  [
    "n",
    "연",
    "펜",
    "말",
    "국"
  ],
  [
    "n",
    "펜",
    "산",
    "입",
    "꽃"
  ],
  [
    "m",
    "밤",
    "땀",
    "종",
    "별"
  ],
  [
    "m",
    "땀",
    "밤",
    "문",
    "국"
  ],
  [
    "l",
    "별",
    "말",
    "연",
    "빵"
  ],
  [
    "l",
    "말",
    "귤",
    "집",
    "국"
  ],
  [
    "l",
    "귤",
    "불",
    "문",
    "종"
  ],
  [
    "l",
    "불",
    "굴",
    "밥",
    "꽃"
  ],
  [
    "ng",
    "빵",
    "종",
    "별",
    "집"
  ],
  [
    "ng",
    "종",
    "양",
    "문",
    "국"
  ],
  [
    "ng",
    "양",
    "빵",
    "펜",
    "닭"
  ],
  [
    "k",
    "국",
    "책",
    "별",
    "밥"
  ],
  [
    "k",
    "책",
    "닭",
    "문",
    "양"
  ],
  [
    "k",
    "닭",
    "국",
    "불",
    "밤"
  ],
  [
    "p",
    "집",
    "밥",
    "문",
    "말"
  ],
  [
    "p",
    "밥",
    "입",
    "빵",
    "별"
  ],
  [
    "p",
    "입",
    "집",
    "산",
    "귤"
  ],
  [
    "t",
    "꽃",
    "옷",
    "국",
    "말"
  ],
  [
    "t",
    "옷",
    "빛",
    "입",
    "종"
  ],
  [
    "t",
    "빛",
    "꽃",
    "산",
    "땀"
  ]
];

export function koreanEndingRounds():SoundPlayRound[] {
  return koreanEndingSource.map(([,cue,answer,wrong1,wrong2],i)=>{
    const choices=[wrong1,wrong2];
    choices.splice(i%3,0,answer);
    return [`‘${cue}’와 끝 받침 소리가 같은 낱말은 무엇일까요?`,answer,choices,{stage:"ending"}];
  });
}
