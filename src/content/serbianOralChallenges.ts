import serbianPictures from "./soundPlay/sr.json";
import type {SoundPlayRound} from "./swedishSoundPlayWords";
// Serbian Cyrillic oral source; first spoken phoneme, not letter-count, is the
// criterion. Distinct /tʃ/ ч, /tɕ/ ћ and /dʒ/ џ require real sr-RS voice QA.
// Provisional pictures are not child/rights approved, nor is live iPad/browser play.
export const serbianChallengePictureOverrides:Record<string,string>={
  "пут": "🛣️",
  "острво": "🏝️",
  "херој": "🦸",
  "сукња": "👗",
  "књига": "📖",
  "позив": "📞",
  "камера": "📷",
  "месец": "🌙",
  "игра": "🎮",
  "чаша": "🥛",
  "чамац": "🛶",
  "ћебе": "🛌",
  "џем": "🫙"
};
const pictures:Record<string,string>=serbianPictures as Record<string,string>;
export const serbianChallengePicture=(word:string):string|undefined=>serbianChallengePictureOverrides[word]??pictures[word];
const phonemes:Record<string,string>={
  "мачка": "m",
  "мајмун": "m",
  "риба": "r",
  "мама": "m",
  "море": "m",
  "лимун": "l",
  "пас": "p",
  "пуж": "p",
  "лав": "l",
  "пиле": "p",
  "панда": "p",
  "слон": "s",
  "рука": "r",
  "жаба": "ʒ",
  "рак": "r",
  "ружа": "r",
  "сунце": "s",
  "сова": "s",
  "сир": "s",
  "тигар": "t",
  "кућа": "k",
  "капа": "k",
  "крава": "k",
  "коса": "k",
  "лисица": "l",
  "ланац": "l",
  "жена": "ʒ",
  "жирафа": "ʒ",
  "вук": "v",
  "чаша": "tʃ",
  "чамац": "tʃ",
  "ћурка": "tɕ",
  "ћебе": "tɕ",
  "џак": "dʒ",
  "џем": "dʒ",
  "шаргарепа": "ʃ",
  "школа": "ʃ",
  "зец": "z",
  "зуб": "z",
  "вода": "v",
  "во": "v",
  "врата": "v",
  "трава": "t",
  "телефон": "t",
  "трешња": "t",
  "банана": "b",
  "беба": "b",
  "нос": "n",
  "нога": "n",
  "јагода": "j",
  "јаје": "j"
};
const onsetRows=[
  [
    "мачка",
    "мајмун",
    "риба",
    "m",
    "r"
  ],
  [
    "мама",
    "море",
    "лимун",
    "m",
    "l"
  ],
  [
    "пас",
    "пуж",
    "лав",
    "p",
    "l"
  ],
  [
    "пиле",
    "панда",
    "слон",
    "p",
    "s"
  ],
  [
    "риба",
    "рука",
    "жаба",
    "r",
    "ʒ"
  ],
  [
    "рак",
    "ружа",
    "мачка",
    "r",
    "m"
  ],
  [
    "сунце",
    "сова",
    "жаба",
    "s",
    "ʒ"
  ],
  [
    "сир",
    "слон",
    "тигар",
    "s",
    "t"
  ],
  [
    "кућа",
    "капа",
    "пас",
    "k",
    "p"
  ],
  [
    "крава",
    "коса",
    "лисица",
    "k",
    "l"
  ],
  [
    "лав",
    "лисица",
    "кућа",
    "l",
    "k"
  ],
  [
    "лимун",
    "ланац",
    "рука",
    "l",
    "r"
  ],
  [
    "жаба",
    "жена",
    "мајмун",
    "ʒ",
    "m"
  ],
  [
    "жирафа",
    "жаба",
    "вук",
    "ʒ",
    "v"
  ],
  [
    "чаша",
    "чамац",
    "пас",
    "tʃ",
    "p"
  ],
  [
    "ћурка",
    "ћебе",
    "мачка",
    "tɕ",
    "m"
  ],
  [
    "џак",
    "џем",
    "мајмун",
    "dʒ",
    "m"
  ],
  [
    "шаргарепа",
    "школа",
    "кућа",
    "ʃ",
    "k"
  ],
  [
    "зец",
    "зуб",
    "лав",
    "z",
    "l"
  ],
  [
    "вода",
    "вук",
    "мајмун",
    "v",
    "m"
  ],
  [
    "во",
    "врата",
    "школа",
    "v",
    "ʃ"
  ],
  [
    "тигар",
    "трава",
    "кућа",
    "t",
    "k"
  ],
  [
    "телефон",
    "трешња",
    "панда",
    "t",
    "p"
  ],
  [
    "банана",
    "беба",
    "кућа",
    "b",
    "k"
  ],
  [
    "нос",
    "нога",
    "лав",
    "n",
    "l"
  ],
  [
    "јагода",
    "јаје",
    "зец",
    "j",
    "z"
  ]
] as const;
const removalRows=[
  [
    "аутопут",
    "ауто",
    "пут",
    "лав",
    "мачка"
  ],
  [
    "полуострво",
    "полу",
    "острво",
    "панда",
    "зец"
  ],
  [
    "суперхерој",
    "супер",
    "херој",
    "миш",
    "крава"
  ],
  [
    "минисукња",
    "мини",
    "сукња",
    "лав",
    "кућа"
  ],
  [
    "аудиокњига",
    "аудио",
    "књига",
    "сова",
    "капа"
  ],
  [
    "видеопозив",
    "видео",
    "позив",
    "пуж",
    "пиле"
  ],
  [
    "видеокамера",
    "видео",
    "камера",
    "пас",
    "зец"
  ],
  [
    "аутошкола",
    "ауто",
    "школа",
    "банана",
    "мачка"
  ],
  [
    "полумесец",
    "полу",
    "месец",
    "жаба",
    "сунце"
  ],
  [
    "суперзвезда",
    "супер",
    "звезда",
    "рука",
    "рак"
  ],
  [
    "видео-игра",
    "видео",
    "игра",
    "пас",
    "зуб"
  ],
  [
    "фотокњига",
    "фото",
    "књига",
    "слон",
    "риба"
  ]
] as const;
export const serbianOddOnsetRounds:SoundPlayRound[]=onsetRows.map(([a,b,different,sameSound,otherSound],index):SoundPlayRound=>[
 "Која реч почиње другим гласом?",different,[a,b,different],
 {stage:"oddOnset",oralTaskId:"sr-odd-onset-"+String(index+1).padStart(3,"0"),
 answerExplanation:"„"+a+"“ и „"+b+"“ почињу гласом /"+sameSound+"/. „"+different+"“ почиње гласом /"+otherSound+"/."}
]);
export const serbianRemovePartRounds:SoundPlayRound[]=removalRows.map(([whole,removed,remaining,wrong1,wrong2],index):SoundPlayRound=>[
 "Уклони део речи",remaining,[remaining,wrong1,wrong2],
 {stage:"removePart",oralTaskId:"sr-remove-part-"+String(index+1).padStart(3,"0"),
 compoundWord:whole,removedPart:removed,
 answerExplanation:"Од речи „"+whole+"“ уклањамо „"+removed+"“. Остаје „"+remaining+"“."}
]);
export function serbianChallengeSpokenPrompt(round:SoundPlayRound):string|undefined{
 if(round[3]?.stage==="oddOnset")return "Слушај речи: "+round[2].join(" … ")+". Која реч почиње другим гласом?";
 if(round[3]?.stage==="removePart")return "Слушај сложену реч „"+round[3].compoundWord+"“. Уклони део „"+round[3].removedPart+"“. Која реч остаје?";
 return undefined;
}
export function serbianChallengeSourceIntegrity(){
 const ids=new Set<string>();
 for(const round of [...serbianOddOnsetRounds,...serbianRemovePartRounds]){
  const [,answer,options,meta]=round;
  if(options.length!==3||new Set(options).size!==3||!options.includes(answer)||
     !options.every(w=>Boolean(serbianChallengePicture(w)))||
     new Set(options.map(serbianChallengePicture)).size!==3||
     !meta?.oralTaskId||ids.has(meta.oralTaskId)||!meta.answerExplanation||!serbianChallengeSpokenPrompt(round))
     throw Error("Invalid Serbian oral source");
  ids.add(meta.oralTaskId);
  if(meta.stage==="removePart"&&meta.compoundWord!==meta.removedPart+answer&&meta.compoundWord!==meta.removedPart+"-"+answer)throw Error("Invalid Serbian part deletion");
 }
 for(const [a,b,c,s,d] of onsetRows)if(phonemes[a]!==s||phonemes[b]!==s||phonemes[c]!==d||s===d)throw Error("Invalid Serbian onset");
 return {odd:serbianOddOnsetRounds.length,removal:serbianRemovePartRounds.length};
}
