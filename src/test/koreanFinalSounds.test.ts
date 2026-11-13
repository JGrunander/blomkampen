import {describe,expect,it} from "vitest";
import pictures from "../content/soundPlay/ko.json";
import {koreanEndingSource,koreanEndingRounds,koreanReviewedFinalSound} from "../content/koreanFinalSounds";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";

const seeded=()=>{let n=947;return()=>{n=(n*16807)%2147483647;return n/2147483647;};};

describe("Bornholmslek Korean final consonant contrasts",()=>{
  it("keeps 22 individually authored cue/answer tasks across seven audible coda classes",()=>{
    expect(koreanEndingSource).toHaveLength(22);
    expect(new Set(koreanEndingSource.map(([g])=>g)).size).toBe(7);
    const unique=new Set<string>();
    for(const [coda,cue,answer,wrong1,wrong2] of koreanEndingSource){
      expect(koreanReviewedFinalSound(cue)).toBe(coda);
      expect(koreanReviewedFinalSound(answer)).toBe(coda);
      expect(koreanReviewedFinalSound(wrong1)).not.toBe(coda);
      expect(koreanReviewedFinalSound(wrong2)).not.toBe(coda);
      const key=cue+"|"+answer;
      expect(unique.has(key)).toBe(false);
      unique.add(key);
      expect(new Set([answer,wrong1,wrong2]).size).toBe(3);
      const images=[answer,wrong1,wrong2].map(word=>pictures[word as keyof typeof pictures]);
      expect(images.every(Boolean)).toBe(true);
      expect(new Set(images).size).toBe(3);
    }
  });

  it("keeps actual source rounds in ending/mixed/course but not memory",()=>{
    const rounds=koreanEndingRounds();
    expect(rounds).toHaveLength(22);
    for(const [question,answer,choices,meta] of rounds){
      expect(question).toContain("끝 받침 소리");
      expect(choices.filter(word=>word===answer)).toHaveLength(1);
      expect(soundRoundStage([question,answer,choices,meta])).toBe("ending");
    }
    for(const mode of ["ending","all","course"] as const){
      const bank=playableSoundRounds("ko",mode);
      const ending=bank.filter(row=>soundRoundStage(row)==="ending");
      expect(ending).toHaveLength(22);
      const deck=createSoundPlayDeck(bank,mode,seeded());
      expect(deck.filter(row=>soundRoundStage(row)==="ending")).toHaveLength(22);
    }
    expect(playableSoundRounds("ko","memory").some(row=>soundRoundStage(row)==="ending")).toBe(false);
  });
});
