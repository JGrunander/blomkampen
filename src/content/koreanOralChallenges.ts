import koreanPictures from "./soundPlay/ko.json";
import type {SoundPlayRound} from "./swedishSoundPlayWords";

/** Korean spoken first-consonant contrasts and audible compound part-removal.
 * Manually authored triples, not generic Hangul syllable or spelling counts.
 * ko-KR live voice, native phonetics, child image and licensing QA remain OPEN.
 */
export const koreanChallengePictureOverrides:Record<string,string>={
  "강아지": "🐶",
  "가방": "🎒",
  "주스": "🧃"
};
const bank:Record<string,string>=koreanPictures as Record<string,string>;
export const koreanChallengePicture=(word:string):string|undefined=>koreanChallengePictureOverrides[word]??bank[word];

// First two share an explicitly selected spoken onset; third differs.
// Initial jamo are a structural check only; they do not prove Korean TTS.
const onsetRows=[
  [
    "고양이",
    "고래",
    "나비",
    "ㄱ",
    "ㄴ"
  ],
  [
    "나무",
    "나비",
    "기차",
    "ㄴ",
    "ㄱ"
  ],
  [
    "바다",
    "바나나",
    "토끼",
    "ㅂ",
    "ㅌ"
  ],
  [
    "사과",
    "사슴",
    "모기",
    "ㅅ",
    "ㅁ"
  ],
  [
    "모기",
    "물고기",
    "고구마",
    "ㅁ",
    "ㄱ"
  ],
  [
    "토끼",
    "토마토",
    "바다",
    "ㅌ",
    "ㅂ"
  ],
  [
    "기차",
    "기린",
    "달걀",
    "ㄱ",
    "ㄷ"
  ],
  [
    "다리",
    "당근",
    "고래",
    "ㄷ",
    "ㄱ"
  ],
  [
    "소금",
    "소나무",
    "바나나",
    "ㅅ",
    "ㅂ"
  ],
  [
    "하마",
    "햄버거",
    "기차",
    "ㅎ",
    "ㄱ"
  ],
  [
    "물고기",
    "물방울",
    "나무",
    "ㅁ",
    "ㄴ"
  ],
  [
    "가지",
    "가수",
    "사슴",
    "ㄱ",
    "ㅅ"
  ],
  [
    "비누",
    "비행기",
    "사과",
    "ㅂ",
    "ㅅ"
  ],
  [
    "고구마",
    "고래",
    "토끼",
    "ㄱ",
    "ㅌ"
  ],
  [
    "나팔",
    "나무",
    "버스",
    "ㄴ",
    "ㅂ"
  ],
  [
    "산",
    "사과",
    "나무",
    "ㅅ",
    "ㄴ"
  ],
  [
    "수박",
    "수달",
    "가지",
    "ㅅ",
    "ㄱ"
  ],
  [
    "장미",
    "장갑",
    "고양이",
    "ㅈ",
    "ㄱ"
  ],
  [
    "새우",
    "새싹",
    "기차",
    "ㅅ",
    "ㄱ"
  ],
  [
    "차",
    "창문",
    "다리",
    "ㅊ",
    "ㄷ"
  ],
  [
    "초밥",
    "초승달",
    "포도",
    "ㅊ",
    "ㅍ"
  ],
  [
    "포도",
    "풍선",
    "산",
    "ㅍ",
    "ㅅ"
  ],
  [
    "딸기",
    "땀",
    "사과",
    "ㄸ",
    "ㅅ"
  ],
  [
    "강아지",
    "감자",
    "돼지",
    "ㄱ",
    "ㄷ"
  ]
] as const;
// [spoken compound, removed first part, standalone remainder, wrong1, wrong2]
const removalRows=[
  [
    "눈사람",
    "눈",
    "사람",
    "토끼",
    "나무"
  ],
  [
    "학교버스",
    "학교",
    "버스",
    "고래",
    "나비"
  ],
  [
    "장미꽃",
    "장미",
    "꽃",
    "기차",
    "사과"
  ],
  [
    "눈구름",
    "눈",
    "구름",
    "바다",
    "기린"
  ],
  [
    "비구름",
    "비",
    "구름",
    "토끼",
    "사과"
  ],
  [
    "별빛",
    "별",
    "빛",
    "수박",
    "나무"
  ],
  [
    "빵집",
    "빵",
    "집",
    "고양이",
    "토끼"
  ],
  [
    "국수집",
    "국수",
    "집",
    "사슴",
    "바나나"
  ],
  [
    "치즈피자",
    "치즈",
    "피자",
    "고래",
    "토끼"
  ],
  [
    "딸기우유",
    "딸기",
    "우유",
    "수달",
    "기차"
  ],
  [
    "고기만두",
    "고기",
    "만두",
    "토끼",
    "나무"
  ],
  [
    "사과파이",
    "사과",
    "파이",
    "고래",
    "나비"
  ],
  [
    "겨울코트",
    "겨울",
    "코트",
    "사과",
    "기차"
  ],
  [
    "손목시계",
    "손목",
    "시계",
    "고양이",
    "꽃"
  ],
  [
    "포도주스",
    "포도",
    "주스",
    "토끼",
    "기린"
  ],
  [
    "사과주스",
    "사과",
    "주스",
    "고래",
    "바나나"
  ],
  [
    "강아지집",
    "강아지",
    "집",
    "나무",
    "기린"
  ],
  [
    "물안경",
    "물",
    "안경",
    "사과",
    "버스"
  ],
  [
    "학교가방",
    "학교",
    "가방",
    "토끼",
    "사슴"
  ],
  [
    "가죽가방",
    "가죽",
    "가방",
    "나비",
    "기차"
  ],
  [
    "땅콩",
    "땅",
    "콩",
    "사과",
    "기린"
  ],
  [
    "마늘빵",
    "마늘",
    "빵",
    "꽃",
    "버스"
  ],
  [
    "책가방",
    "책",
    "가방",
    "고래",
    "포도"
  ]
] as const;
export const koreanOddOnsetRounds:SoundPlayRound[]=onsetRows.map(([a,b,odd],i):SoundPlayRound=>[
 "첫소리가 다른 낱말은 무엇일까요?",odd,[a,b,odd],
 {stage:"oddOnset",oralTaskId:"ko-odd-onset-"+String(i+1).padStart(3,"0"),
 answerExplanation:"「"+a+"」와 「"+b+"」는 같은 첫소리로 시작해요. 「"+odd+"」는 다른 첫소리로 시작해요."}
]);
export const koreanRemovePartRounds:SoundPlayRound[]=removalRows.map(([whole,removed,remaining,a,b],i):SoundPlayRound=>[
 "낱말의 한 부분을 빼면 무엇이 남을까요?",remaining,[remaining,a,b],
 {stage:"removePart",oralTaskId:"ko-remove-part-"+String(i+1).padStart(3,"0"),
 compoundWord:whole,removedPart:removed,
 answerExplanation:"「"+whole+"」에서 「"+removed+"」를 빼면 「"+remaining+"」가 남아요."}
]);
export function koreanChallengeSpokenPrompt(round:SoundPlayRound):string|undefined{
 const activity=round[3];
 if(activity?.stage==="oddOnset")
  return "세 단어를 들어 보세요. "+round[2].join("……")+". 첫소리가 다른 낱말은 무엇일까요?";
 if(activity?.stage==="removePart")
  return "「"+activity.compoundWord+"」에서 「"+activity.removedPart+"」를 빼면 어떤 낱말이 남을까요?";
 return undefined;
}
export function koreanChallengeSourceIntegrity(){
 const letters="ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
 const initial=(word:string)=>letters[Math.floor((word.codePointAt(0)!-0xAC00)/588)];
 const seen=new Set<string>(),trios=new Set<string>();
 for(const [a,b,odd,same,other] of onsetRows){
  const key=[a,b].sort().join("|")+"|"+odd;
  if(initial(a)!==same||initial(b)!==same||initial(odd)!==other||same===other||trios.has(key))
   throw Error("Invalid Korean first-onset task");
  trios.add(key);
 }
 for(const [whole,part,remaining] of removalRows)
  if(whole!==part+remaining)throw Error("Invalid spoken Korean compound subtraction");
 for(const r of [...koreanOddOnsetRounds,...koreanRemovePartRounds]){
  const [,answer,options,meta]=r;
  if(options.length!==3||new Set(options).size!==3||!options.includes(answer)||
   !options.every(w=>Boolean(koreanChallengePicture(w)))||
   new Set(options.map(koreanChallengePicture)).size!==3||
   !meta?.oralTaskId||seen.has(meta.oralTaskId)||!meta.answerExplanation||
   !koreanChallengeSpokenPrompt(r))throw Error("Invalid Korean oral challenge");
  seen.add(meta.oralTaskId);
 }
 return {odd:koreanOddOnsetRounds.length,removal:koreanRemovePartRounds.length};
}
