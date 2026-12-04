import {expect,it} from "vitest";
import {readFileSync} from "node:fs";
import {norwegianSentenceSource,norwegianSyllableSource,norwegianModes} from "@/content/norwegianListeningPath";
import {playableSoundRounds} from "@/content/playableSoundRounds";
import {localSoundPlay} from "@/content/localSoundPlay";
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from "@/content/soundRoundQueue";
it("uses explicitly edited spoken boundaries and syllable segments in Bokmål",()=>{
 expect(norwegianSentenceSource).toHaveLength(36);
 expect(norwegianSyllableSource).toHaveLength(40);
 expect(new Set(norwegianSentenceSource.map(row=>row.text)).size).toBe(36);
 expect(new Set(norwegianSyllableSource.map(row=>row.word)).size).toBe(40);
 for(const row of norwegianSentenceSource){expect(row.words.join(" ")).toBe(row.text);expect(row.words).toHaveLength(row.count);}
 for(const row of norwegianSyllableSource){expect(row.segments.join("")).toBe(row.word);expect(row.segments).toHaveLength(row.count);}
 expect(norwegianSyllableSource.find(row=>row.word==="sykkel")?.segments).toEqual(["syk","kel"]);
 expect(norwegianSyllableSource.find(row=>row.word==="sjokolade")?.segments).toEqual(["sjo","ko","la","de"]);
 for(const mode of ["sentence","syllables"] as const) {
  const rounds=playableSoundRounds("nb",mode);
  expect(rounds).toHaveLength(mode==="sentence"?36:40);
  expect(rounds.every(row=>row[3]?.taps===Number(row[1])&&row[2].length===0&&row[3]?.unit===(mode==="sentence"?"words":"syllables"))).toBe(true);
 }
});
it("separates positional listening memory and keeps Norwegian stepwise oral progression",()=>{
 const all=playableSoundRounds("nb","all"),memory=playableSoundRounds("nb","memory");
 expect(all).toHaveLength(3401);expect(memory).toHaveLength(5306);
 const deck=createSoundPlayDeck(all,"all",()=>0.37);
 expect(deck).toHaveLength(401);
 expect(new Set(deck.map(soundRoundIdentity)).size).toBe(401);
 expect(deck.every(row=>soundRoundStage(row)!=="memory")).toBe(true);
 const course=createSoundPlayDeck(playableSoundRounds("nb","course"),"course",()=>0.37);
 expect(course.map(soundRoundStage).filter((stage,i,all)=>!i||stage!==all[i-1])).toEqual(["listen","rhyme","sentence","syllables","compounds","onset"]);
 for(const mode of ["sentence","syllables"] as const) {
  const counts=course.filter(row=>soundRoundStage(row)===mode).map(row=>row[3]!.taps!);
  expect(counts).toEqual([...counts].sort((a,b)=>a-b));
 }
 expect(new Set(norwegianModes.map(mode=>mode.value))).toContain("memory");
});
it("keeps six corrected Norwegian SVG meanings tied to real assets",()=>{
 const pictures=localSoundPlay("nb")!.pictures;
 for(const [word,file] of [
  ["sjøstjerne","nb-starfish.svg"],["tannkrem","nb-toothpaste.svg"],["badeball","nb-beach-ball.svg"],
  ["bokhylle","nb-bookshelf.svg"],["snøball","nb-snowball.svg"],["blinklys","nb-turn-signal.svg"],
 ] as const) {
  expect(pictures[word]).toBe("/sound-play/"+file);
  expect(readFileSync("public/sound-play/"+file,"utf8")).toContain("<svg");
 }
});
