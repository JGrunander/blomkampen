import {describe,expect,it} from "vitest";
import type {ContentLanguage} from "../content/validation";
import type {SoundPlayRound} from "../content/swedishSoundPlayWords";
import activities from "../content/soundPlay/activities.json";
import {localRounds} from "../content/localSoundPlay";
import {englishRounds} from "../content/englishSoundPlay";
import {soundPlayRounds} from "../content/swedishSoundPlayWords";
import {shortSoundPrompt} from "../content/soundPlayAdaptive";
import {questionForSoundRound,replayLabelForSoundRound} from "../content/soundPlayQuestionCopy";

describe("Bornholmslek – short rhyme cue after introduction",()=>{
 const locales=Object.keys(activities) as Exclude<ContentLanguage,"sv"|"en">[];
 for(const language of locales){
  it(language+" reads only its spoken cue",()=>{
   const bank=activities[language];
   const rounds=localRounds(language,"rhyme");
   expect(rounds).toHaveLength(bank.exercise[0].length);
   for(let i=0;i<rounds.length;i++){
    expect(shortSoundPrompt(rounds[i],language)).toBe(bank.exercise[0][i][0]);
    const staged:SoundPlayRound=[rounds[i][0],rounds[i][1],rounds[i][2],{...rounds[i][3],stage:"rhyme"}];
    expect(questionForSoundRound(language,staged,"rhyme")).not.toBe(rounds[i][0]);
    expect(replayLabelForSoundRound(language,staged,"rhyme")).toBeTruthy();
   }
  });
 }
 it("Swedish visible rhyme question never contains the audible cue",()=>{
  const rounds=soundPlayRounds.filter(r=>r[0].startsWith("Vad rimmar på "));
  expect(rounds.length).toBeGreaterThan(0);
  for(const round of rounds){
   const cue=round[0].match(/^Vad rimmar på (.+)\?$/u)?.[1];
   expect(shortSoundPrompt(round,"sv")).toBe(cue);
   expect(questionForSoundRound("sv",round,"rhyme")).toBe("Vad rimmar på?");
  }
 });
 it("English visible rhyme question remains short",()=>{
  const rounds=englishRounds("rhyme");
  expect(rounds.length).toBeGreaterThan(0);
  for(const round of rounds){
   const cue=round[0].match(/^What rhymes with (.+)\?$/u)?.[1];
   expect(shortSoundPrompt(round,"en")).toBe(cue);
   expect(questionForSoundRound("en",round,"rhyme")).toBe("What rhymes with?");
  }
 });
 it("unknown local question format is not guessed from response pictures",()=>{
  const unknown:SoundPlayRound=["Mikä rimmaa?","kissa",["kissa","talo","pallo"],{stage:"rhyme"}];
  expect(shortSoundPrompt(unknown,"fi")).toBeUndefined();
 });
  it("rejects all malformed localized rhyme instructions rather than inferring their spoken words",()=>{
    for(const language of locales){
      const rounds=localRounds(language,"rhyme");
      for(const round of rounds){
        const invalid:SoundPlayRound=[round[0]+" EXTRA",round[1],round[2],{...round[3],stage:"rhyme"}];
        expect(shortSoundPrompt(invalid,language)).toBeUndefined();
      }
    }
  });
});
