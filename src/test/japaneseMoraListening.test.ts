import {describe,it,expect} from "vitest";
import {japaneseMoraSource,japaneseMoraRounds} from "../content/japaneseListeningPath";
import {localSoundPlay} from "../content/localSoundPlay";
import {playableSoundRounds} from "../content/playableSoundRounds";

describe("Japanese explicit morae and separate listening memory",()=>{
  it("has 60 authored oral rhythm facit with long vowels and closures",()=>{
    expect(japaneseMoraSource).toHaveLength(60);
    expect(new Set(japaneseMoraSource.map(x=>x.word)).size).toBe(60);
    const distribution:Record<number,number>={};
    for(const item of japaneseMoraSource){
      expect(item.moras.join("")).toBe(item.word);
      expect(item.count).toBe(item.moras.length);
      expect(item.moras.every(m=>m.length>0&&!/^[ゃゅょぁぃぅぇぉャュョァィゥェォ]/u.test(m))).toBe(true);
      distribution[item.count]=(distribution[item.count]??0)+1;
    }
    expect(distribution).toEqual({1:6,2:18,3:20,4:11,5:4,6:1});
    expect(japaneseMoraSource.find(x=>x.word==="きって")?.moras).toEqual(["き","っ","て"]);
    expect(japaneseMoraSource.find(x=>x.word==="ケーキ")?.moras).toEqual(["ケ","ー","キ"]);
    expect(japaneseMoraSource.find(x=>x.word==="きゅうり")?.moras).toEqual(["きゅ","う","り"]);
    expect(japaneseMoraSource.find(x=>x.word==="しんかんせん")?.count).toBe(6);
    expect(japaneseMoraRounds().every(r=>r[3]?.stage==="syllables"&&r[3]?.unit==="mora")).toBe(true);
  });
  it("keeps main game independent of 5306 positional memory rounds",()=>{
    const pack=localSoundPlay("ja")!;
    expect(pack.exercise.map(bank=>bank.length)).toEqual([24,264,24]);
    const all=playableSoundRounds("ja","all");
    const memory=playableSoundRounds("ja","memory");
    expect(all).toHaveLength(3382);
    expect(memory).toHaveLength(5306);
    expect(all.some(r=>r[3]?.stage==="memory")).toBe(false);
    expect(memory.every(r=>r[3]?.stage==="memory")).toBe(true);
    expect(playableSoundRounds("ja","syllables")).toHaveLength(60);
  });
  it("retains 312 original sound relations and ten safe object clips",()=>{
    const pack=localSoundPlay("ja")!;
    for(const [cue,answer] of pack.exercise[0]) expect(cue.endsWith(answer.at(-1)!)).toBe(true);
    for(const [cue,answer] of pack.exercise[1]) expect(cue.startsWith(answer.at(0)!)).toBe(true);
    for(const [parts,answer] of pack.exercise[2]) expect(parts.replace(/[\s…]/gu,"")).toBe(answer);
    const all=playableSoundRounds("ja","all");
    expect(all.filter(r=>r[3]?.stage==="listen")).toHaveLength(10);
    expect(all.some(r=>["rain","snowstorm","ticking"].includes(r[3]?.clip??""))).toBe(false);
  });
});
