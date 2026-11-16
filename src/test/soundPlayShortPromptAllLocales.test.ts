import {describe,it,expect} from "vitest";
import type {ContentLanguage} from "../content/validation";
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
 ["sv",swedishOddOnsetRounds,16],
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
});
