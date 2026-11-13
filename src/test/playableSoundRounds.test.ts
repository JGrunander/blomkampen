import {objectSound, objectSoundRounds} from "../content/objectSoundPlay";
import { describe, expect, it } from "vitest";
import {germanSentenceSource,germanSyllableSource,germanModes} from "../content/germanListeningPath";
import {serbianSentenceSource,serbianSyllableSource,serbianModes} from "../content/serbianListeningPath";
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from "../content/soundRoundQueue";
import { languageOptions } from "../content/languages";
import { playableSoundRounds } from "../content/playableSoundRounds";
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
      const combined: string[] = [];
      for (const mode of ["rhyme", "onset", "blend", "first", "middle", "last"] as const) {
        const base = code === "sv" ? soundPlayRounds.filter(round => soundPlayRoundMode(round[0]) === mode)
          : code === "en" ? englishRounds(mode) : localRounds(code, mode);
        const rounds = playableSoundRounds(code, mode);
        const keys = rounds.map(key);
        const distinct = new Set(keys);
        const previous = new Set(base.map(key));
        expect(rounds.length - base.length).toBe(1000);
        expect(distinct.size - previous.size).toBe(1000);
        expect([...previous].every(k => distinct.has(k))).toBe(true);
        expect(rounds.every(([, answer, options]) =>
          options.length === 3 && new Set(options).size === 3 && options.includes(answer)
          && options.every(word => Boolean(pictures[word])))).toBe(true);
        combined.push(...keys);
      }
      if (code === "sv") {
        const path = playableSoundRounds(code, "all");
        const stages = ["listen", "rhyme", "sentence", "syllables", "compounds", "onset", "ending", "phonemes"] as const;
        for (const [index, stage] of stages.entries()) {
          const bank = playableSoundRounds(code, stage);
          const course = playableSoundRounds(code, "course");
          expect(course.slice(index * 3, index * 3 + 3)).toEqual(bank.slice(0, 3));
          if (stage === "sentence" || stage === "syllables") {
            expect(bank.every(([, answer, choices, activity]) => activity?.taps === Number(answer) && choices.length === 0)).toBe(true);
          } else {
            expect(new Set(bank.map(key)).size).toBeGreaterThanOrEqual(stage === "listen" ? 10 : 1000);
            expect(bank.every(([, answer, choices]) => choices.includes(answer) && choices.every(word => pictures[word] || (stage === "listen" && objectSound(code, word))))).toBe(true);
          }
          expect(path.filter((_, i) => i % stages.length === index)).toEqual(Array.from({length: path.length / stages.length}, (_, i) => bank[i % bank.length]));
        }
        expect(playableSoundRounds(code, "memory").map(key).sort()).toEqual((["first", "middle", "last"] as const).flatMap(stage => playableSoundRounds(code, stage).map(key)).sort());
        return;
      }
      if (code === "en") {
        const path = (["listen","rhyme","sentence","syllables","compounds","onset","ending"] as const).flatMap(stage => playableSoundRounds(code, stage));
        expect(playableSoundRounds(code, "all").map(key)).toEqual(path.map(key));
        return;
      }
      if(code === "nb" || code === "da" || code === "es" || code === "fr" || code === "de" || code === "sr") {
        const main=(["listen","rhyme","sentence","syllables","blend","onset"] as const).flatMap(stage=>playableSoundRounds(code,stage));
        expect(playableSoundRounds(code,"all").map(key)).toEqual(main.map(key));
        expect(playableSoundRounds(code,"memory").map(key)).toEqual((["first","middle","last"] as const).flatMap(stage=>playableSoundRounds(code,stage)).map(key));
        return;
      }
      if(code === "zh-Hans") {
        const main=(["listen","rhyme","blend","onset"] as const)
          .flatMap(stage=>playableSoundRounds(code,stage));
        const memory=(["first","middle","last"] as const)
          .flatMap(stage=>playableSoundRounds(code,stage));
        expect(main).toHaveLength(3322);
        expect(memory).toHaveLength(5306);
        expect(playableSoundRounds(code,"all").map(key)).toEqual(main.map(key));
        expect(playableSoundRounds(code,"course").map(key)).toEqual(main.map(key));
        expect(playableSoundRounds(code,"memory").map(key)).toEqual(memory.map(key));
        const deck=createSoundPlayDeck(main,"all",()=>0.39);
        expect(deck).toHaveLength(322);
        expect(new Set(deck.map(soundRoundIdentity)).size).toBe(322);
        expect(deck.every(round=>soundRoundStage(round)!=="memory")).toBe(true);
        return;
      }
      if(code === "fi") {
        const path=(["listen","rhyme","sentence","syllables","quantity","blend","onset"]as const).flatMap(stage=>playableSoundRounds(code,stage));
        expect(playableSoundRounds(code,"all").map(key)).toEqual(path.map(key));
        expect(playableSoundRounds(code,"memory").map(key)).toEqual((["first","middle","last"]as const).flatMap(stage=>playableSoundRounds(code,stage)).map(key));
        return;
      }
      expect(playableSoundRounds(code, "all").map(key).sort()).toEqual([...combined, ...objectSoundRounds(code).map(key)].sort());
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
  expect(mixed).toHaveLength(3418);
  expect(memory).toHaveLength(5306);
  const deck=createSoundPlayDeck(mixed,"all",()=>0.39);
  expect(deck).toHaveLength(418);
  expect(new Set(deck.map(soundRoundIdentity)).size).toBe(418);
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
  expect(new Set(serbianSyllableSource.map(row=>row.word)).size).toBe(36);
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
  expect(main).toHaveLength(3434);
  expect(memory).toHaveLength(5306);
  const deck=createSoundPlayDeck(main,"all",()=>0.39);
  expect(deck).toHaveLength(434);
  expect(new Set(deck.map(soundRoundIdentity)).size).toBe(434);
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
