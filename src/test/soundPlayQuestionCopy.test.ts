import {describe,expect,it} from "vitest";
import type {ContentLanguage} from "../content/validation";
import type {SoundPlayRound} from "../content/swedishSoundPlayWords";
import {questionForSoundRound,replayLabelForSoundRound} from "../content/soundPlayQuestionCopy";

const rhyme:SoundPlayRound=["Vad rimmar på skal?","val",["flöjt","val","helikopter"],{stage:"rhyme"}];
const sentence:SoundPlayRound=["En liten katt sover.","4",[],{stage:"sentence",taps:4,unit:"ord"}];
const memory:SoundPlayRound=["Vilken bild nämns i mitten? hund … katt … ko","katt",["hund","katt","ko"],{stage:"memory",sequence:["hund","katt","ko"],position:1}];
const locales:ContentLanguage[]=["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"];

describe("Bornholmslek: short listening questions",()=>{
  it("hides the spoken cue without changing the question bank",()=>{
    expect(questionForSoundRound("sv",rhyme,"rhyme")).toBe("Vad rimmar på?");
    expect(replayLabelForSoundRound("sv",rhyme,"rhyme")).toBe("Hör ordet");
    expect(rhyme[0]).toBe("Vad rimmar på skal?");
  });
  it("counts heard words without printing the sentence",()=>{
    expect(questionForSoundRound("sv",sentence,"course")).toBe("Hur många ord hör du?");
    expect(replayLabelForSoundRound("sv",sentence,"course")).toBe("Hör meningen");
  });
  it("retains the correct first/middle/last memory question",()=>{
    expect(questionForSoundRound("sv",memory,"all")).toBe("Vilket ord hörde du i mitten?");
  });
  it("provides neutral questions and replay labels in every integrated language",()=>{
    for(const language of locales){
      expect(questionForSoundRound(language,rhyme,"rhyme")).toBeTruthy();
      expect(replayLabelForSoundRound(language,rhyme,"rhyme")).toBeTruthy();
      expect(questionForSoundRound(language,rhyme,"rhyme")).not.toContain("skal");
      expect(questionForSoundRound(language,sentence,"sentence")).not.toContain("En liten katt");
    }
  });
});
