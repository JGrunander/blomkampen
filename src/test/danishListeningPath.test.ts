import {expect,it} from "vitest";
import {danishSentenceSource,danishSyllableSource,danishModes} from "@/content/danishListeningPath";
import {playableSoundRounds} from "@/content/playableSoundRounds";
import {localSoundPlay} from "@/content/localSoundPlay";
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from "@/content/soundRoundQueue";
it("checks explicitly written Danish word and syllable boundaries",()=>{
 expect(danishSentenceSource).toHaveLength(36);expect(danishSyllableSource).toHaveLength(36);
 expect(new Set(danishSentenceSource.map(r=>r.text)).size).toBe(36);
 expect(new Set(danishSyllableSource.map(r=>r.word)).size).toBe(36);
 for(const r of danishSentenceSource){expect(r.words.join(" ")).toBe(r.text);expect(r.words).toHaveLength(r.count);}
 for(const r of danishSyllableSource){expect(r.segments.join("")).toBe(r.word);expect(r.segments).toHaveLength(r.count);}
 for(const mode of ["sentence","syllables"] as const){const rows=playableSoundRounds("da",mode);
  expect(rows).toHaveLength(36);expect(rows.every(r=>r[2].length===0&&r[3]?.taps===Number(r[1])&&r[3]?.unit===(mode==="sentence"?"words":"syllables"))).toBe(true);
 }
});
it("uses distinct Danish exercises, separate listening memory, and gradual stages",()=>{
 const all=playableSoundRounds("da","all"),memory=playableSoundRounds("da","memory");
 expect(all).toHaveLength(3397);expect(memory).toHaveLength(5306);
 const deck=createSoundPlayDeck(all,"all",()=>0.37);expect(deck).toHaveLength(397);
 expect(new Set(deck.map(soundRoundIdentity)).size).toBe(397);
 expect(deck.every(r=>soundRoundStage(r)!=="memory")).toBe(true);
 const course=createSoundPlayDeck(playableSoundRounds("da","course"),"course",()=>0.37);
 expect(course.map(soundRoundStage).filter((stage,i,rows)=>!i||stage!==rows[i-1])).toEqual(["listen","rhyme","sentence","syllables","compounds","onset"]);
 for(const mode of ["sentence","syllables"] as const){const counts=course.filter(r=>soundRoundStage(r)===mode).map(r=>r[3]!.taps!);expect(counts).toEqual([...counts].sort((a,b)=>a-b));}
 expect(new Set(danishModes.map(m=>m.value))).toContain("memory");
 expect(localSoundPlay("da")?.modes.some(m=>m.value==="sentence")).toBe(true);
});
