import chinesePictures from "./soundPlay/zh-Hans.json";
import type { SoundPlayRound } from "./swedishSoundPlayWords";

/** 普通话 oral challenges: pinyin 声母, NOT the first Hanzi, tone, or syllable count.
 * Images below are provisional glyphs; no native voice/child/browser/iPad acceptance is implied.
 * A real zh-CN TTS listen-through is required before final pedagogical acceptance.
 */
export const chineseChallengePictureOverrides: Record<string, string> = {
  "衣": "👕", "车": "🚗", "人": "🧍", "花": "🌸",
  "包": "👜", "店": "🏬", "牛": "🐄", "壶": "🫖",
  "灯": "💡", "杯": "🥤", "星": "⭐", "奶": "🥛", "鞋": "👟",
};
const pictures: Record<string,string> = chinesePictures as Record<string,string>;
export const chineseChallengePicture = (word: string): string | undefined =>
  chineseChallengePictureOverrides[word] ?? pictures[word];

// Explicit spoken pinyin INITIALS (shengmu), irrespective of tone.
// For example 书 shū / 树 shù share sh even though their tones differ.
const initialGroups: Record<string, readonly string[]> = {
  m: ["猫","马","蜜蜂","米饭","面包","木马","帽子"],
  n: ["鸟","奶牛","闹钟"],
  l: ["梨","狼","老虎","龙","鹿"],
  g: ["狗","公鸡","鼓"],
  h: ["河马","猴子","黑猫","火车","花朵"],
  p: ["葡萄","排球","披萨"],
  t: ["桃子","兔","糖","太阳"],
  f: ["飞机","风筝","蜂蜜","飞盘"],
  sh: ["书","树","蛇","狮子","书包","手表"],
  x: ["西瓜","香蕉","熊猫","星星"],
  q: ["气球","企鹅"],
  ch: ["茶壶","船","车站","铲"],
  zh: ["蜘蛛","直升机"],
  b: ["白菜","包子","冰","白花"],
  d: ["刀","地球","袋子","大象"],
  c: ["草莓","彩虹","仓鼠"],
  j: ["鸡","姜","吉他","鲸鱼"],
  s: ["松树","伞"],
};
const initialOf: Record<string,string> = Object.fromEntries(
  Object.entries(initialGroups).flatMap(([initial,words]) => words.map(word=>[word,initial]))
);
// Every row is a separate reviewed trio, never a shuffled copy of another row.
// [two with the same first spoken consonant, the odd word, shared initial, odd initial]
const onsetRows = [
  ["猫","马","鸟","m","n"],
  ["蜜蜂","米饭","狗","m","g"],
  ["面包","木马","鸡","m","j"],
  ["帽子","马","鹿","m","l"],
  ["鸟","奶牛","猫","n","m"],
  ["鸟","闹钟","狗","n","g"],
  ["梨","狼","猫","l","m"],
  ["老虎","龙","飞机","l","f"],
  ["鹿","梨","狗","l","g"],
  ["狗","公鸡","兔","g","t"],
  ["鼓","狗","花朵","g","h"],
  ["河马","猴子","狗","h","g"],
  ["黑猫","火车","马","h","m"],
  ["花朵","河马","鹿","h","l"],
  ["葡萄","排球","猫","p","m"],
  ["披萨","葡萄","太阳","p","t"],
  ["桃子","兔","狗","t","g"],
  ["糖","太阳","飞机","t","f"],
  ["飞机","风筝","鸟","f","n"],
  ["蜂蜜","飞盘","河马","f","h"],
  ["书","树","太阳","sh","t"],
  ["蛇","狮子","狗","sh","g"],
  ["书包","手表","鸟","sh","n"],
  ["西瓜","香蕉","猫","x","m"],
  ["熊猫","星星","马","x","m"],
  ["气球","企鹅","火车","q","h"],
  ["茶壶","船","鸟","ch","n"],
  ["车站","铲","狗","ch","g"],
  ["蜘蛛","直升机","狗","zh","g"],
  ["白菜","包子","花朵","b","h"],
  ["冰","白花","鸟","b","n"],
  ["刀","地球","猫","d","m"],
  ["袋子","大象","鸡","d","j"],
  ["草莓","彩虹","狗","c","g"],
  ["仓鼠","草莓","书","c","sh"],
  ["鸡","姜","书","j","sh"],
  ["吉他","鲸鱼","猫","j","m"],
  ["松树","伞","猫","s","m"],
] as const;

// Whole, spoken removed part, picturable remainder, two independently chosen
// wrong pictures. Exact Chinese word boundaries are authored, not calculated
// from text length or character count.
const removalRows = [
  ["雨伞","雨","伞","猫","船"],
  ["雨衣","雨","衣","兔","梨"],
  ["冰山","冰","山","鸟","猫"],
  ["火山","火","山","狗","船"],
  ["火车","火","车","兔","书"],
  ["黑猫","黑","猫","鹿","飞机"],
  ["河马","河","马","鸟","熊"],
  ["熊猫","熊","猫","鸡","鹿"],
  ["雪人","雪","人","书","狮子"],
  ["雪花","雪","花","狗","马"],
  ["书包","书","包","猫","熊"],
  ["书店","书","店","鹿","兔"],
  ["水牛","水","牛","鸟","老虎"],
  ["茶壶","茶","壶","船","狗"],
  ["电灯","电","灯","鹿","兔"],
  ["纸杯","纸","杯","狗","伞"],
  ["纸飞机","纸","飞机","猫","葡萄"],
  ["菜刀","菜","刀","兔","花朵"],
  ["海马","海","马","熊","鸡"],
  ["海星","海","星","兔","树"],
  ["山洞","山","洞","猫","书"],
  ["海盐","海","盐","鸟","马"],
  ["木马","木","马","狗","鸟"],
  ["木门","木","门","狮子","鸡"],
  ["皮鞋","皮","鞋","书","蛇"],
  ["牛奶","牛","奶","鹿","飞机"],
] as const;

export const chineseOddOnsetRounds: SoundPlayRound[] = onsetRows.map(
  ([a,b,odd,shared,other],index):SoundPlayRound => [
    "哪个词的声母不一样？", odd, [a,b,odd],
    {stage:"oddOnset",oralTaskId:"zh-odd-onset-"+String(index+1).padStart(3,"0"),
      answerExplanation:"“"+a+"”和“"+b+"”的声母都是 "+shared+"；“"+odd+"”的声母是 "+other+"。"}
  ]
);
export const chineseRemovePartRounds: SoundPlayRound[] = removalRows.map(
  ([whole,removed,remaining,wrong1,wrong2],index):SoundPlayRound => [
    "去掉一部分，还剩哪个词？",remaining,[remaining,wrong1,wrong2],
    {stage:"removePart",oralTaskId:"zh-remove-part-"+String(index+1).padStart(3,"0"),
      compoundWord:whole,removedPart:removed,
      answerExplanation:"从“"+whole+"”中去掉“"+removed+"”，还剩下“"+remaining+"”。"}
  ]
);

export function chineseChallengeSpokenPrompt(round: SoundPlayRound): string | undefined {
  const meta = round[3];
  if(meta?.stage === "oddOnset")
    return "听这三个词："+round[2].join("……")+"。哪个词的声母不一样？";
  if(meta?.stage === "removePart")
    return "听这个词：“"+meta.compoundWord+"”。去掉“"+meta.removedPart+"”，还剩下哪个词？";
  return undefined;
}

export function chineseChallengeSourceIntegrity() {
  const ids = new Set<string>();
  const triples = new Set<string>();
  for(const row of onsetRows) {
    const [a,b,c,shared,odd] = row;
    const key = [a,b].sort().join("|")+"|"+c;
    if(triples.has(key) || initialOf[a]!==shared || initialOf[b]!==shared ||
        initialOf[c]!==odd || shared===odd) throw Error("Invalid Mandarin initial");
    triples.add(key);
  }
  for(const [whole,removed,remaining] of removalRows)
    if(whole !== removed+remaining) throw Error("Invalid Mandarin compound boundary");
  for(const round of [...chineseOddOnsetRounds,...chineseRemovePartRounds]) {
    const [,answer,choices,meta] = round;
    if(choices.length!==3 || new Set(choices).size!==3 ||
       !choices.includes(answer) || !choices.every(w=>Boolean(chineseChallengePicture(w))) ||
       new Set(choices.map(chineseChallengePicture)).size!==3 ||
       !meta?.oralTaskId || ids.has(meta.oralTaskId) ||
       !meta.answerExplanation || !chineseChallengeSpokenPrompt(round))
      throw Error("Invalid Mandarin oral exercise");
    ids.add(meta.oralTaskId);
  }
  return {odd:chineseOddOnsetRounds.length, removal:chineseRemovePartRounds.length};
}
