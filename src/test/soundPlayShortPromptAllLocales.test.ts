import {describe,it,expect} from "vitest";
import type {ContentLanguage} from "../content/validation";
import {localRounds} from "../content/localSoundPlay";
import activities from "../content/soundPlay/activities.json";
import type {SoundPlayRound} from "../content/swedishSoundPlayWords";
import {shortSoundPrompt} from "../content/soundPlayAdaptive";
import {swedishOddOnsetRounds} from "../content/swedishOralChallenges";
import {englishOddOnsetRounds} from "../content/englishOralChallenges";
import {finnishOddOnsetRounds} from "../content/finnishOralChallenges";
import {norwegianOddOnsetRounds} from "../content/norwegianOralChallenges";
import {danishOddOnsetRounds} from "../content/danishOralChallenges";
import {spanishOddOnsetRounds} from "../content/spanishOralChallenges";
import {frenchOddOnsetRounds} from "../content/frenchOralChallenges";
import {germanOddOnsetRounds} from "../content/germanOralChallenges";
import {serbianOddOnsetRounds} from "../content/serbianOralChallenges";
import {chineseOddOnsetRounds} from "../content/chineseOralChallenges";
import {japaneseOddOnsetRounds} from "../content/japaneseOralChallenges";
import {koreanOddOnsetRounds} from "../content/koreanOralChallenges";
// Regional English source-only drafts inherit the en sound flow;
// passing these tests is not en-US/en-CA/en-AU voice acceptance.
const banks: ReadonlyArray<readonly [ContentLanguage, SoundPlayRound[], number]> = [
 ["sv",swedishOddOnsetRounds,113],
 ["en",englishOddOnsetRounds,16],
 ["fi",finnishOddOnsetRounds,16],
 ["nb",norwegianOddOnsetRounds,16],
 ["da",danishOddOnsetRounds,16],
 ["es",spanishOddOnsetRounds,16],
 ["fr",frenchOddOnsetRounds,22],
 ["de",germanOddOnsetRounds,24],
 ["sr",serbianOddOnsetRounds,26],
 ["zh-Hans",chineseOddOnsetRounds,38],
 ["ja",japaneseOddOnsetRounds,31],
 ["ko",koreanOddOnsetRounds,24],
];
describe("Bornholmslek: short listening cues and visible picture order",()=>{
 for(const [language,rounds,expected] of banks){
  it(`${language}: does not repeat the whole question after category introduction`,()=>{
   expect(rounds).toHaveLength(expected);
   for(const source of rounds){
    const reordered=[source[2][2],source[2][0],source[2][1]];
    const round:SoundPlayRound=[source[0],source[1],reordered,source[3]];
    expect(shortSoundPrompt(round,language)).toBe(reordered.join(" … "));
    expect(shortSoundPrompt(source,language)).toBe(source[2].join(" … "));
   }
  });
 }
 it("ignores stale source order but safely declines malformed choices",()=>{
  const source=banks[0][1][0];
  const visible=[source[2][2],source[2][0],source[2][1]];
  const withStaleSequence:SoundPlayRound=[source[0],source[1],visible,{...source[3],sequence:[...source[2]]}];
  expect(shortSoundPrompt(withStaleSequence,"sv")).toBe(visible.join(" … "));
  const invalid:SoundPlayRound=[source[0],source[1],[source[2][0],source[2][0],source[2][2]],source[3]];
  expect(shortSoundPrompt(invalid,"sv")).toBeUndefined();
 });

 it.each(["fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"] as const)
 ("onset source-word replay is short in %s",language=>{
   const rounds=localRounds(language,"onset");
   const source=activities[language].exercise[1];
   expect(rounds).toHaveLength(264);
   for(let i=0;i<rounds.length;i++){
     const round=rounds[i];
     expect(shortSoundPrompt(round,language)).toBe(source[i][0]);
     const staged:SoundPlayRound=[round[0],round[1],round[2],{...round[3],stage:"onset"}];
     expect(shortSoundPrompt(staged,language)).toBe(source[i][0]);
     const malformed:SoundPlayRound=[round[0]+" EXTRA",round[1],round[2],{stage:"onset"}];
     expect(shortSoundPrompt(malformed,language)).toBeUndefined();
   }
 });
 it("retains only the spoken source in Swedish and English onset prompts",()=>{
   const sv:SoundPlayRound=["Vilket ord börjar med samma ljud som katt?","ko",["ko","sol","fisk"],{stage:"onset"}];
   const en:SoundPlayRound=["Which word starts with the same sound as cat?","cow",["cow","sun","fish"],{stage:"onset"}];
   expect(shortSoundPrompt(sv,"sv")).toBe("katt");
   expect(shortSoundPrompt(en,"en")).toBe("cat");
 });

 it.each(["sv","en","fi","nb","da","de","es","fr","sr","zh-Hans","ja","ko"] as const)
 ("replays memory words in original spoken order for %s", language=>{
   const sequence=["hund","katt","ko"];
   for (const position of [0,1,2] as const) {
     const answer=sequence[position];
     const round:SoundPlayRound=["Remember the sequence",answer,["ko","hund","katt"],{stage:"memory",sequence,position}];
     expect(shortSoundPrompt(round,language)).toBe(sequence.join(" … "));
     const invalid:SoundPlayRound=[round[0],answer,round[2],{stage:"memory",sequence,position:((position+1)%3) as 0|1|2}];
     expect(shortSoundPrompt(invalid,language)).toBeUndefined();
   }
 });
});
