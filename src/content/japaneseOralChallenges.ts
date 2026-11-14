import jpPictures from "./soundPlay/ja.json";
import type {SoundPlayRound} from "./swedishSoundPlayWords";
/** Japanese first SPOKEN mora (拍), not character or letter counts. Glyphs
 * provisional; actual ja-JP TTS, native, child-image, browser and iPad QA open. */
export const japaneseChallengePictureOverrides:Record<string,string>={
  "ねずみ": "🐭",
  "みず": "💧",
  "ふうせん": "🎈",
  "いす": "🪑",
  "きつね": "🦊",
  "かさ": "☂️",
  "たんぽぽ": "🌼",
  "まつ": "🌲",
  "まめ": "🫘",
  "ほし": "⭐",
  "ほうき": "🧹",
  "やさい": "🥕",
  "おにぎり": "🍙",
  "おちゃ": "🍵",
  "えび": "🦐",
  "えんぴつ": "✏️",
  "しお": "🧂",
  "しんぶん": "📰",
  "ケーキ": "🍰",
  "けいと": "🧶",
  "もも": "🍑",
  "もり": "🌳",
  "ふくろう": "🦉",
  "はくちょう": "🦢",
  "ひこうき": "✈️",
  "つり": "🎣",
  "ごはん": "🍚",
  "パン": "🍞",
  "ジュース": "🧃",
  "スープ": "🍲",
  "サンド": "🥪",
  "うどん": "🍜",
  "わん": "🥣",
  "しんごう": "🚦"
};
const bank:Record<string,string>=jpPictures as Record<string,string>;
export const japaneseChallengePicture=(word:string):string|undefined=>japaneseChallengePictureOverrides[word]??bank[word];
const firstMora:Record<string,string>={
  "ねこ": "ね",
  "ねずみ": "ね",
  "くま": "く",
  "くるま": "く",
  "いぬ": "い",
  "かめ": "か",
  "かに": "か",
  "りす": "り",
  "りんご": "り",
  "さる": "さ",
  "さかな": "さ",
  "はち": "は",
  "たこ": "た",
  "たまご": "た",
  "みかん": "み",
  "みず": "み",
  "ふね": "ふ",
  "はな": "は",
  "とけい": "と",
  "とら": "と",
  "ふうせん": "ふ",
  "いす": "い",
  "うし": "う",
  "うま": "う",
  "きのこ": "き",
  "きつね": "き",
  "すいか": "す",
  "すし": "す",
  "かえる": "か",
  "かさ": "か",
  "はさみ": "は",
  "はっぱ": "は",
  "さくら": "さ",
  "さつまいも": "さ",
  "くじら": "く",
  "くり": "く",
  "とまと": "と",
  "とりい": "と",
  "たんぽぽ": "た",
  "まつ": "ま",
  "まめ": "ま",
  "ほし": "ほ",
  "ほうき": "ほ",
  "やま": "や",
  "やさい": "や",
  "おにぎり": "お",
  "おちゃ": "お",
  "えび": "え",
  "えんぴつ": "え",
  "しお": "し",
  "しんぶん": "し",
  "ケーキ": "け",
  "けいと": "け",
  "もも": "も",
  "もり": "も",
  "あめ": "あ",
  "あり": "あ",
  "ふくろう": "ふ",
  "はくちょう": "は"
};
const onsetRows=[
  [
    "ねこ",
    "ねずみ",
    "くま",
    "ね",
    "く"
  ],
  [
    "くま",
    "くるま",
    "いぬ",
    "く",
    "い"
  ],
  [
    "かめ",
    "かに",
    "ねこ",
    "か",
    "ね"
  ],
  [
    "りす",
    "りんご",
    "さる",
    "り",
    "さ"
  ],
  [
    "さかな",
    "さる",
    "はち",
    "さ",
    "は"
  ],
  [
    "たこ",
    "たまご",
    "いぬ",
    "た",
    "い"
  ],
  [
    "みかん",
    "みず",
    "ふね",
    "み",
    "ふ"
  ],
  [
    "はな",
    "はち",
    "くま",
    "は",
    "く"
  ],
  [
    "とけい",
    "とら",
    "ねこ",
    "と",
    "ね"
  ],
  [
    "ふね",
    "ふうせん",
    "くま",
    "ふ",
    "く"
  ],
  [
    "いぬ",
    "いす",
    "さかな",
    "い",
    "さ"
  ],
  [
    "うし",
    "うま",
    "かに",
    "う",
    "か"
  ],
  [
    "きのこ",
    "きつね",
    "くるま",
    "き",
    "く"
  ],
  [
    "すいか",
    "すし",
    "りんご",
    "す",
    "り"
  ],
  [
    "かえる",
    "かさ",
    "とけい",
    "か",
    "と"
  ],
  [
    "はさみ",
    "はっぱ",
    "ふね",
    "は",
    "ふ"
  ],
  [
    "さくら",
    "さつまいも",
    "うし",
    "さ",
    "う"
  ],
  [
    "くじら",
    "くり",
    "はち",
    "く",
    "は"
  ],
  [
    "とまと",
    "とりい",
    "いす",
    "と",
    "い"
  ],
  [
    "たこ",
    "たんぽぽ",
    "きのこ",
    "た",
    "き"
  ],
  [
    "まつ",
    "まめ",
    "かめ",
    "ま",
    "か"
  ],
  [
    "ほし",
    "ほうき",
    "みかん",
    "ほ",
    "み"
  ],
  [
    "やま",
    "やさい",
    "ふね",
    "や",
    "ふ"
  ],
  [
    "おにぎり",
    "おちゃ",
    "きのこ",
    "お",
    "き"
  ],
  [
    "えび",
    "えんぴつ",
    "すし",
    "え",
    "す"
  ],
  [
    "しお",
    "しんぶん",
    "たこ",
    "し",
    "た"
  ],
  [
    "ケーキ",
    "けいと",
    "ねこ",
    "け",
    "ね"
  ],
  [
    "もも",
    "もり",
    "かめ",
    "も",
    "か"
  ],
  [
    "あめ",
    "あり",
    "いぬ",
    "あ",
    "い"
  ],
  [
    "ふくろう",
    "ふうせん",
    "さかな",
    "ふ",
    "さ"
  ],
  [
    "はくちょう",
    "はさみ",
    "くり",
    "は",
    "く"
  ]
] as const;
const removalRows=[
  [
    "やまねこ",
    "やま",
    "ねこ",
    "はち",
    "くま"
  ],
  [
    "しろくま",
    "しろ",
    "くま",
    "ねこ",
    "りんご"
  ],
  [
    "くるまいす",
    "くるま",
    "いす",
    "はな",
    "ふね"
  ],
  [
    "かみひこうき",
    "かみ",
    "ひこうき",
    "ふね",
    "はち"
  ],
  [
    "いろえんぴつ",
    "いろ",
    "えんぴつ",
    "はさみ",
    "とけい"
  ],
  [
    "さかなつり",
    "さかな",
    "つり",
    "かに",
    "いぬ"
  ],
  [
    "みずふうせん",
    "みず",
    "ふうせん",
    "すいか",
    "りす"
  ],
  [
    "ゆきやま",
    "ゆき",
    "やま",
    "かに",
    "ふね"
  ],
  [
    "あさごはん",
    "あさ",
    "ごはん",
    "かめ",
    "くるま"
  ],
  [
    "チョコケーキ",
    "チョコ",
    "ケーキ",
    "たこ",
    "さかな"
  ],
  [
    "チーズパン",
    "チーズ",
    "パン",
    "はな",
    "かめ"
  ],
  [
    "りんごジュース",
    "りんご",
    "ジュース",
    "ふね",
    "はち"
  ],
  [
    "やさいスープ",
    "やさい",
    "スープ",
    "うま",
    "りんご"
  ],
  [
    "たまごサンド",
    "たまご",
    "サンド",
    "かに",
    "りす"
  ],
  [
    "きつねうどん",
    "きつね",
    "うどん",
    "さかな",
    "くま"
  ],
  [
    "かみふうせん",
    "かみ",
    "ふうせん",
    "かさ",
    "とけい"
  ],
  [
    "くろねこ",
    "くろ",
    "ねこ",
    "さかな",
    "いぬ"
  ],
  [
    "いちごケーキ",
    "いちご",
    "ケーキ",
    "くま",
    "ふね"
  ],
  [
    "おちゃわん",
    "おちゃ",
    "わん",
    "ねこ",
    "さる"
  ],
  [
    "あかしんごう",
    "あか",
    "しんごう",
    "たまご",
    "りんご"
  ]
] as const;
export const japaneseOddOnsetRounds:SoundPlayRound[]=onsetRows.map(([a,b,odd,same,other],i):SoundPlayRound=>[
 "はじめの音がちがうことばはどれ？",odd,[a,b,odd],
 {stage:"oddOnset",oralTaskId:"ja-odd-onset-"+String(i+1).padStart(3,"0"),
  answerExplanation:"「"+a+"」と「"+b+"」は「"+same+"」ではじまるよ。「"+odd+"」は「"+other+"」ではじまるよ。"}
]);
export const japaneseRemovePartRounds:SoundPlayRound[]=removalRows.map(([whole,removed,remaining,a,b],i):SoundPlayRound=>[
 "ことばの一部をとると、なにがのこる？",remaining,[remaining,a,b],
 {stage:"removePart",oralTaskId:"ja-remove-part-"+String(i+1).padStart(3,"0"),
  compoundWord:whole,removedPart:removed,
  answerExplanation:"「"+whole+"」から「"+removed+"」をとると、「"+remaining+"」がのこるよ。"}
]);
export function japaneseChallengeSpokenPrompt(round:SoundPlayRound):string|undefined{
 const activity=round[3];
 if(activity?.stage==="oddOnset")return "三つのことばをきいてね。"+round[2].join("……")+"。はじめの音がちがうのは、どれかな？";
 if(activity?.stage==="removePart")return "「"+activity.compoundWord+"」をきいてね。「"+activity.removedPart+"」をとると、どんなことばがのこるかな？";
 return undefined;
}
export function japaneseChallengeSourceIntegrity(){
 const ids=new Set<string>(),trios=new Set<string>();
 for(const [a,b,odd,same,other] of onsetRows){
  const key=[a,b].sort().join("|")+"|"+odd;
  if(trios.has(key)||firstMora[a]!==same||firstMora[b]!==same||firstMora[odd]!==other||same===other)throw Error("Invalid first-mora task");
  trios.add(key);
 }
 for(const [whole,part,answer] of removalRows)if(whole!==part+answer)throw Error("Invalid spoken-part removal");
 for(const round of [...japaneseOddOnsetRounds,...japaneseRemovePartRounds]){
  const [,answer,options,meta]=round;
  if(options.length!==3||new Set(options).size!==3||!options.includes(answer)||
     !options.every(w=>Boolean(japaneseChallengePicture(w)))||
     new Set(options.map(japaneseChallengePicture)).size!==3||
     !meta?.oralTaskId||ids.has(meta.oralTaskId)||!meta.answerExplanation||
     !japaneseChallengeSpokenPrompt(round))throw Error("Invalid Japanese sound question");
  ids.add(meta.oralTaskId);
 }
 return {odd:japaneseOddOnsetRounds.length,removal:japaneseRemovePartRounds.length};
}
