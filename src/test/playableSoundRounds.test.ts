import { isEnglishAddedRound } from "@/content/englishSoundPlayAdditions";
import { isSwedishAddedRound } from "@/content/swedishSoundPlayAdditions";
import { APPROVED_OBJECT_SOUND_CLIPS } from "./approvedObjectSoundClips";
import {objectSound} from "../content/objectSoundPlay";
import { describe, expect, it } from "vitest";
import {germanSentenceSource,germanSyllableSource,germanModes} from "../content/germanListeningPath";
import {serbianSentenceSource,serbianSyllableSource,serbianModes} from "../content/serbianListeningPath";
import {chineseSentenceSource,chineseSyllableSource} from "../content/chineseListeningPath";
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from "../content/soundRoundQueue";
import { languageOptions } from "../content/languages";
import { playableSoundRounds } from "../content/playableSoundRounds";
import { reviewedSwedishMemoryRounds } from "../content/swedishMemoryReviewed";
import { reviewedSwedishRhymeRounds } from "../content/swedishRhymeReviewed";
import { localRounds, localSoundPlay } from "../content/localSoundPlay";
import { englishPictures, englishRounds } from "../content/englishSoundPlay";
import { soundPlayPictures, soundPlayRounds, soundPlayRoundMode, type SoundPlayRound } from "../content/swedishSoundPlayWords";

function key([question, answer, options]: SoundPlayRound) {
  return JSON.stringify([question, answer, [...options].sort()]);
}
describe("the playable sound game", () => {
  for (const { code } of languageOptions) {
    it(`preserves every base round and adds 1000 distinct variants per category in ${code}`, () => {
      const pictures = localSoundPlay(code)?.pictures ?? (code === "en" ? englishPictures : soundPlayPictures);
      for (const mode of ["rhyme", "onset", "blend", "first", "middle", "last"] as const) {
        const base = code === "sv" ? [...soundPlayRounds.filter(round => soundPlayRoundMode(round[0]) === mode), ...(mode === "rhyme" ? reviewedSwedishRhymeRounds() : mode === "first" || mode === "middle" || mode === "last" ? reviewedSwedishMemoryRounds(mode) : [])]
          : code === "en" ? englishRounds(mode) : localRounds(code, mode);
        const rounds = playableSoundRounds(code, mode).filter(round => !isEnglishAddedRound(round) && !isSwedishAddedRound(round));
        const keys = rounds.map(key);
        const distinct = new Set(keys);
        const previous = new Set(base.map(key));
        expect(rounds.length - base.length).toBe(1000);
        expect(distinct.size - previous.size).toBe(1000);
        expect([...previous].every(k => distinct.has(k))).toBe(true);
        expect(rounds.every(([, answer, options]) =>
          options.length === 3 && new Set(options).size === 3 && options.includes(answer)
          && options.every(word => Boolean(pictures[word])))).toBe(true);
      }
      if (code === "sv") {
        const earlier = (mode: Parameters<typeof playableSoundRounds>[1]) => playableSoundRounds(code, mode).filter(round => !isSwedishAddedRound(round));
        const path = earlier("all");
        const stages = ["listen", "rhyme", "sentence", "syllables", "compounds", "removePart", "onset", "oddOnset", "ending", "phonemes"] as const;
        for (const [index, stage] of stages.entries()) {
          const bank = earlier(stage);
          const course = playableSoundRounds(code, "course");
          expect(course.slice(index * 3, index * 3 + 3)).toEqual(bank.slice(0, 3));
          if (stage === "sentence" || stage === "syllables") {
            expect(bank.every(([, answer, choices, activity]) => activity?.taps === Number(answer) && choices.length === 0)).toBe(true);
          } else {
            if (stage === "listen") {
              // User-approved exclusion of door, rain, snowstorm and ticking;
              // do not restore an ambiguous clip to satisfy an obsolete count.
              const activeClips = APPROVED_OBJECT_SOUND_CLIPS;
              expect(bank.map(round => round[3]?.clip).sort()).toEqual([...activeClips].sort());
              expect(new Set(bank.map(key)).size).toBe(activeClips.length);
              expect(bank.every(round => round[2].every(word => Boolean(objectSound(code, word))))).toBe(true);
            } else {
              expect(new Set(bank.map(key)).size).toBeGreaterThanOrEqual(stage === "removePart" ? 18 : stage === "oddOnset" ? 16 : 1000);
            }
            expect(bank.every(([, answer, choices]) => choices.includes(answer) && choices.every(word => pictures[word] || (stage === "listen" && objectSound(code, word))))).toBe(true);
          }
          expect(path.filter((_, i) => i % stages.length === index)).toEqual(Array.from({length: path.length / stages.length}, (_, i) => bank[i % bank.length]));
        }
        expect(playableSoundRounds(code, "memory").map(key).sort()).toEqual((["first", "middle", "last"] as const).flatMap(stage => playableSoundRounds(code, stage).map(key)).sort());
        return;
      }
      // The mixed path and course include the two independently reviewed challenge
      // banks. Positional listening memory is an independent game; Japanese
      // counts morae, not sentences; Korean has its own final-sound practice.
      const stages = code === "en"
        ? (["listen","rhyme","sentence","syllables","compounds","removePart","onset","oddOnset","ending"] as const)
        : code === "fi"
        ? (["listen","rhyme","sentence","syllables","quantity","blend","removePart","onset","oddOnset"] as const)
        : code === "ja"
        ? (["listen","rhyme","syllables","blend","removePart","onset","oddOnset"] as const)
        : code === "ko"
        ? (["listen","rhyme","sentence","syllables","blend","removePart","onset","oddOnset","ending"] as const)
        : (["listen","rhyme","sentence","syllables","blend","removePart","onset","oddOnset"] as const);
      const expected = stages.flatMap(stage => playableSoundRounds(code, stage));
      for (const mode of ["all","course"] as const) {
        expect(playableSoundRounds(code, mode)).toEqual(expected);
        const deck = createSoundPlayDeck(playableSoundRounds(code, mode), mode, () => 0.39);
        const identities = new Set(expected.map(soundRoundIdentity));
        expect(deck).toHaveLength(identities.size);
        expect(new Set(deck.map(soundRoundIdentity))).toEqual(identities);
        expect(deck.every(round => soundRoundStage(round) !== "memory")).toBe(true);
      }
      const memory = (["first","middle","last"] as const).flatMap(stage => playableSoundRounds(code,stage));
      expect(playableSoundRounds(code,"memory")).toEqual(memory);
      const clips = APPROVED_OBJECT_SOUND_CLIPS;
      expect(playableSoundRounds(code,"listen").map(round=>round[3]?.clip).sort()).toEqual([...clips].sort());
      for (const mode of ["removePart","oddOnset"] as const) {
        const bank = playableSoundRounds(code,mode);
        expect(bank.length).toBeGreaterThan(0);
        expect(new Set(bank.map(round=>round[3]?.oralTaskId)).size).toBe(bank.length);
        expect(bank.every(round=>round[3]?.stage===mode && Boolean(round[3]?.oralTaskId))).toBe(true);
      }
    });
  }
});


it("preserves explicit German word and syllable oral facit and de-DE mode selection", () => {
  expect(germanSentenceSource).toHaveLength(48);
  expect(germanSyllableSource).toHaveLength(48);
  expect(new Set(germanSentenceSource.map(row=>row.text)).size).toBe(48);
  expect(new Set(germanSyllableSource.map(row=>row.word)).size).toBe(48);
  for (const row of germanSentenceSource) {
    expect(row.text).toBe(row.words.join(" "));
    expect(row.count).toBe(row.words.length);
  }
  for (const row of germanSyllableSource) {
    expect(row.word).toBe(row.segments.join(""));
    expect(row.count).toBe(row.segments.length);
  }
  expect(germanSyllableSource.find(row=>row.word==="Haus")?.count).toBe(1);
  expect(germanSyllableSource.find(row=>row.word==="Auto")?.count).toBe(2);
  expect(germanSyllableSource.find(row=>row.word==="Schokolade")?.count).toBe(4);
  expect(germanSyllableSource.find(row=>row.word==="Regenbogen")?.count).toBe(4);
  expect(germanModes.some(mode=>mode.value==="memory")).toBe(true);
  const mixed=playableSoundRounds("de","all");
  const memory=playableSoundRounds("de","memory");
  expect(mixed).toHaveLength(3470);
  expect(memory).toHaveLength(5306);
  const deck=createSoundPlayDeck(mixed,"all",()=>0.39);
  expect(deck).toHaveLength(470);
  expect(new Set(deck.map(soundRoundIdentity)).size).toBe(470);
  expect(deck.every(row=>soundRoundStage(row)!=="memory")).toBe(true);
  for (const mode of ["sentence","syllables"] as const) {
    const bank=playableSoundRounds("de",mode);
    expect(bank).toHaveLength(48);
    expect(bank.every(row=>row[2].length===0&&row[3]?.taps===Number(row[1])&&row[3]?.unit===(mode==="sentence"?"words":"syllables"))).toBe(true);
  }
});

it("checks explicit Serbian Cyrillic speech counts and distinct memory vs main tasks", () => {
  expect(serbianSentenceSource).toHaveLength(48);
  expect(serbianSyllableSource).toHaveLength(64);
  expect(new Set(serbianSentenceSource.map(row=>row.text)).size).toBe(48);
  expect(new Set(serbianSyllableSource.map(row=>row.word)).size).toBe(64);
  for(const row of serbianSentenceSource){
    expect(row.words.join(" ")).toBe(row.text);
    expect(row.words).toHaveLength(row.count);
  }
  for(const row of serbianSyllableSource){
    expect(row.segments.join("")).toBe(row.word);
    expect(row.segments).toHaveLength(row.count);
  }
  for(const [word,count] of [["пас",1],["мама",2],["банана",3],["поморанџа",4]] as const){
    expect(serbianSyllableSource.find(row=>row.word===word)?.count).toBe(count);
  }
  // Serbian syllabic р is a syllable nucleus without a written vowel.
  // Compare with ordinary vowel-adjacent р; syllabification is oral, not letter-counting.
  for(const [word,segments] of [
    ["прст",["прст"]],["врх",["врх"]],["трг",["трг"]],["крв",["крв"]],
    ["срце",["ср","це"]],["дрво",["др","во"]],["први",["пр","ви"]],
    ["Србија",["Ср","би","ја"]],["држати",["др","жа","ти"]],
    ["трговина",["тр","го","ви","на"]],
    ["трава",["тра","ва"]],["крава",["кра","ва"]]
  ] as const){
    expect(serbianSyllableSource.find(row=>row.word===word)?.segments).toEqual([...segments]);
  }
  expect(serbianModes.some(mode=>mode.value==="memory")).toBe(true);
  const main=playableSoundRounds("sr","all");
  const memory=playableSoundRounds("sr","memory");
  expect(main).toHaveLength(3481);
  expect(memory).toHaveLength(5306);
  const deck=createSoundPlayDeck(main,"all",()=>0.39);
  expect(deck).toHaveLength(481);
  expect(new Set(deck.map(soundRoundIdentity)).size).toBe(481);
  expect(deck.every(round=>soundRoundStage(round)!=="memory")).toBe(true);
  for(const mode of ["sentence","syllables"] as const){
    const rows=playableSoundRounds("sr",mode);
    expect(rows).toHaveLength(mode==="sentence"?48:64);
    expect(rows.every(round=>round[2].length===0
      && round[3]?.taps===Number(round[1])
      && round[3]?.unit===(mode==="sentence"?"words":"syllables"))).toBe(true);
  }
});

it("uses unmixed Serbian Cyrillic picture labels and distinct images in listening memory", () => {
  const pictures=localSoundPlay("sr")!.pictures;
  const labels=Object.keys(pictures);
  expect(labels).toHaveLength(1300);
  expect(labels.some(label=>/[A-Za-z]/u.test(label) && /[\u0400-\u052f]/u.test(label))).toBe(false);
  expect(pictures["патлиџан"]).toBe("🍆");
  for(const round of playableSoundRounds("sr","memory")){
    expect(round[2]).toHaveLength(3);
    const images=round[2].map(option=>pictures[option]?.replace(/\uFE0F/g,""));
    expect(images.every(Boolean)).toBe(true);
    expect(new Set(images).size).toBe(3);
  }
});


it("checks explicitly grouped Mandarin finals and initials, avoids near-rhyme distractors and fixes rocking-horse picture", () => {
  // Source-level pinyin mapping: final grouping ignores lexical tones for the
  // rhyme task. It does NOT replace native speaker or real zh-CN TTS QA.
  const rhymeCueGroups: Record<string, string> = {
    ao: "猫 包 刀 高", u: "猪 湖 鼓 路",
    ang: "羊 房 王 光", i: "鸡 皮 西 衣",
    ai: "海 台 白 麦", ing: "冰 晴 铃 庭",
  };
  const rhymeAnswerGroups: Record<string, string> = {
    "桃": "ao", "书": "u", "糖": "ang", "梨": "i",
    "白菜": "ai", "星星": "ing",
  };
  const rhymeCues = new Map<string, string>();
  for (const [final, words] of Object.entries(rhymeCueGroups))
    for (const word of words.split(" ")) rhymeCues.set(word, final);
  const rhymeSeeds = localRounds("zh-Hans", "rhyme");
  expect(rhymeSeeds).toHaveLength(24);
  for (const [question, answer] of rhymeSeeds) {
    const cue = question.match(/“([^”]+)”/u)?.[1] ?? "";
    expect(rhymeCues.get(cue)).toBe(rhymeAnswerGroups[answer]);
  }
  const onsetCueGroups: Record<string, string> = {
    m: "米 门 面 木 马 慢 美 毛 妈 明 忙",
    d: "灯 地 读 豆 冬 东 动 低 多 等 电",
    t: "桃 天 太 糖 塔 听 田 同 台 头 图",
    b: "八 白 百 北 半 把 班 笔 比 变 本",
    f: "风 分 方 飞 发 饭 放 翻 房 非 福",
    sh: "山 水 诗 深 身 闪 上 少 声 生 手",
  };
  const onsetAnswerGroups: Record<string, string> = {
    m: "猫 帽子 蜜蜂 梅花", d: "大象 袋子 刀 地球",
    t: "兔 桃子 太阳 梯子", b: "杯子 冰 菠菜 包子",
    f: "飞机 风筝 蜂蜜 斧头", sh: "书 狮子 树 勺子",
  };
  const cueInitials = new Map<string, string>();
  const answerInitials = new Map<string, string>();
  for (const [initial, words] of Object.entries(onsetCueGroups))
    for (const word of words.split(" ")) cueInitials.set(word, initial);
  for (const [initial, words] of Object.entries(onsetAnswerGroups))
    for (const word of words.split(" ")) answerInitials.set(word, initial);
  const onsetSeeds = localRounds("zh-Hans", "onset");
  expect(onsetSeeds).toHaveLength(264);
  for (const [question, answer] of onsetSeeds) {
    const cue = question.match(/“([^”]+)”/u)?.[1] ?? "";
    expect(cueInitials.get(cue)).toBe(answerInitials.get(answer));
  }
  // 香蕉 xiang1jiao1 and 桃 tao2 both have -ao as their last spoken final:
  // 香蕉 cannot be presented as an unambiguous non-rhyme picture here.
  const rhymeRounds = playableSoundRounds("zh-Hans", "rhyme");
  expect(rhymeRounds).toHaveLength(1024);
  expect(rhymeRounds.every(([, answer, options]) =>
    answer !== "桃" || !options.includes("香蕉"))).toBe(true);
  const blend = localRounds("zh-Hans", "blend");
  expect(blend).toHaveLength(24);
  expect(blend.some(([, answer]) => answer === "木马")).toBe(true);
  expect(localSoundPlay("zh-Hans")!.pictures["木马"]).toBe("🎠");
  // The previous plain horse icon 🐴 was not the toy/ride meant by 木马.
});

it("checks Mandarin explicit word tokens and pinyin syllables",()=>{
 expect(chineseSentenceSource).toHaveLength(36);
 expect(chineseSyllableSource).toHaveLength(42);
 expect(new Set(chineseSentenceSource.map(r=>r.text)).size).toBe(36);
 expect(new Set(chineseSyllableSource.map(r=>r.word)).size).toBe(42);
 for(const r of chineseSentenceSource){expect(r.words.join("")).toBe(r.text);expect(r.count).toBe(r.words.length);}
 for(const r of chineseSyllableSource){expect(r.units.join("")).toBe(r.word);expect(r.pinyin.length).toBe(r.count);}
 expect(chineseSyllableSource.find(r=>r.word==="妈妈")?.pinyin).toEqual(["mā","ma"]);
 expect(chineseSyllableSource.find(r=>r.word==="巧克力")?.count).toBe(3);
 for(const mode of ["sentence","syllables"] as const){
  const bank=playableSoundRounds("zh-Hans",mode);
  expect(bank).toHaveLength(mode==="sentence"?36:42);
  expect(bank.every(r=>r[2].length===0&&r[3]?.taps===Number(r[1])&&r[3]?.stage===mode)).toBe(true);
 }
 expect(playableSoundRounds("zh-Hans","all")).toHaveLength(3473);
 expect(createSoundPlayDeck(playableSoundRounds("zh-Hans","all"),"all",()=>0.39)).toHaveLength(473);
 expect(playableSoundRounds("zh-Hans","memory")).toHaveLength(5306);
});
