import {describe,it,expect} from "vitest";
import {koreanSyllableSource,koreanSyllableRounds} from "../content/koreanListeningPath";
import {koreanEojeolSource,koreanSentenceRounds} from "../content/koreanSentenceListening";
import {createSoundPlayDeck,soundRoundStage,soundRoundIdentity} from "../content/soundRoundQueue";
import {localSoundPlay} from "../content/localSoundPlay";
import {playableSoundRounds} from "../content/playableSoundRounds";

function initialJamo(word:string) {
 const code=word.codePointAt(0)!;
 return code>=0xac00&&code<=0xd7a3?Math.floor((code-0xac00)/588):-1;
}

describe("Korean explicitly spoken syllables and separate memory",()=>{
 it("has 50 individually segmented Korean syllable-count tasks",()=>{
   expect(koreanSyllableSource).toHaveLength(50);
   expect(new Set(koreanSyllableSource.map(([word])=>word)).size).toBe(50);
   const d:Record<number,number>={};
   for(const [word,segments] of koreanSyllableSource){
     expect(segments.join("")).toBe(word);
     expect(segments.every(x=>/^[가-힣]$/u.test(x))).toBe(true);
     d[segments.length]=(d[segments.length]??0)+1;
   }
   expect(d).toEqual({1:6,2:22,3:14,4:8});
   expect(koreanSyllableRounds().every(r=>r[3]?.stage==="syllables" && r[3]?.unit==="syllables")).toBe(true);
 });
 it("has 48 explicitly authored Korean eojeol sentence tasks, not mechanically derived lexical words",()=>{
   expect(koreanEojeolSource).toHaveLength(48);
   expect(new Set(koreanEojeolSource.map(([sentence])=>sentence)).size).toBe(48);
   const d:Record<number,number>={};
   for(const [sentence,units] of koreanEojeolSource){
     expect(sentence).toBe(units.join(" ") + ".");
     expect(units.every(unit=>/^[가-힣]+$/u.test(unit))).toBe(true);
     d[units.length]=(d[units.length]??0)+1;
   }
   expect(d).toEqual({2:12,3:12,4:12,5:12});
   expect(koreanSentenceRounds().every(r=>r[3]?.stage==="sentence" && r[3]?.unit==="words" && r[3]?.taps===Number(r[1]))).toBe(true);
 });
 it("preserves the existing 312 oral Korean relations using initial consonants",()=>{
   const source=localSoundPlay("ko")!;
   expect(source.exercise.map(xs=>xs.length)).toEqual([24,264,24]);
   for(const [cue,answer] of source.exercise[0])expect(cue.at(-1)).toBe(answer.at(-1));
   for(const [cue,answer] of source.exercise[1])expect(initialJamo(cue)).toBe(initialJamo(answer));
   for(const [parts,answer] of source.exercise[2])expect(parts.replace(/[\s…]/gu,"")).toBe(answer);
 });
 it("counts 420 main fundamentals and excludes 5306 separate memory variants",()=>{
   const all=playableSoundRounds("ko","all"),memory=playableSoundRounds("ko","memory");
   expect(all).toHaveLength(3420);
   expect(memory).toHaveLength(5306);
   expect(all.filter(round=>round[3]?.stage==="listen")).toHaveLength(10);
   expect(all.filter(round=>round[3]?.unit==="syllables")).toHaveLength(50);
   expect(all.filter(round=>round[3]?.unit==="words")).toHaveLength(48);
   const course=createSoundPlayDeck(all,"course",()=>0.38);
   expect(new Set(course.map(soundRoundIdentity)).size).toBe(course.length);
   expect(course.filter(round=>soundRoundStage(round)==="sentence")).toHaveLength(48);
   expect(course.filter(round=>soundRoundStage(round)==="syllables")).toHaveLength(50);
   const counted=course.filter(round=>["sentence","syllables"].includes(soundRoundStage(round)));
   const sentenceTaps=counted.filter(round=>soundRoundStage(round)==="sentence").map(round=>round[3]!.taps);
   expect(sentenceTaps).toEqual([...sentenceTaps].sort((a,b)=>a!-b!));
   expect(all.some(round=>round[3]?.stage==="memory")).toBe(false);
   expect(memory.every(round=>round[3]?.stage==="memory")).toBe(true);
   expect(all.some(round=>["rain","snowstorm","ticking"].includes(round[3]?.clip??""))).toBe(false);
 });
});
