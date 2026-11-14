import {describe,it,expect} from "vitest";
import {chineseOddOnsetRounds,chineseRemovePartRounds,chineseChallengePicture,chineseChallengeSpokenPrompt,chineseChallengeSourceIntegrity} from "../content/chineseOralChallenges";
import {chineseModes} from "../content/localSoundPlay";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundStage} from "../content/soundRoundQueue";

describe("Mandarin oral challenges with spoken initial consonants",()=>{
  it("checks 38 distinct onset triples and 26 exact compound removals",()=>{
    expect(chineseChallengeSourceIntegrity()).toEqual({odd:38,removal:26});
    expect(new Set([...chineseOddOnsetRounds,...chineseRemovePartRounds].map(r=>r[3]?.oralTaskId)).size).toBe(64);
  });
  it("compares spoken pinyin initials, not Hanzi or tone",()=>{
    expect(chineseOddOnsetRounds.find(r=>r[2][0]==="书"&&r[2][1]==="树")?.[1]).toBe("太阳");
    expect(chineseOddOnsetRounds.find(r=>r[2][0]==="茶壶"&&r[2][1]==="船")?.[1]).toBe("鸟");
    for(const round of chineseOddOnsetRounds) {
      expect(round[2]).toHaveLength(3);
      expect(new Set(round[2].map(chineseChallengePicture)).size).toBe(3);
    }
  });
  it("reads words in their current on-screen, possibly shuffled, picture order",()=>{
    for(const original of chineseOddOnsetRounds) {
      const order=[original[2][2],original[2][0],original[2][1]];
      const shuffled=[original[0],original[1],order,original[3]] as typeof original;
      const prompt=chineseChallengeSpokenPrompt(shuffled)!;
      const places=order.map(w=>prompt.indexOf(w));
      expect(places[0]).toBeGreaterThanOrEqual(0);
      expect(places[0]).toBeLessThan(places[1]);
      expect(places[1]).toBeLessThan(places[2]);
    }
  });
  it("has correct remaining words, unique answer pictures and a requested removal prompt",()=>{
    for(const round of chineseRemovePartRounds) {
      expect(round[3]!.compoundWord).toBe(round[3]!.removedPart!+round[1]);
      expect(chineseChallengeSpokenPrompt(round)).toContain("还剩下哪个词？");
      expect(new Set(round[2].map(chineseChallengePicture)).size).toBe(3);
    }
  });
  it("routes both separate choices and keeps them in mixed and staged gameplay",()=>{
    expect(chineseModes.map(x=>x.value)).toEqual(expect.arrayContaining(["oddOnset","removePart"]));
    expect(playableSoundRounds("zh-Hans","oddOnset")).toEqual(chineseOddOnsetRounds);
    expect(playableSoundRounds("zh-Hans","removePart")).toEqual(chineseRemovePartRounds);
    const mixed=createSoundPlayDeck(playableSoundRounds("zh-Hans","all"),"all",()=>0.42);
    expect(mixed.filter(r=>soundRoundStage(r)==="oddOnset")).toHaveLength(38);
    expect(mixed.filter(r=>soundRoundStage(r)==="removePart")).toHaveLength(26);
    const stages=createSoundPlayDeck(playableSoundRounds("zh-Hans","course"),"course",()=>0.42).map(soundRoundStage);
    expect(stages.indexOf("oddOnset")).toBeGreaterThan(stages.indexOf("onset"));
    expect(stages.indexOf("removePart")).toBeGreaterThan(stages.indexOf("compounds"));
  });
});
