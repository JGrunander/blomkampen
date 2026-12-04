import {describe,it,expect} from "vitest";
import {advanceBlendProgress,blendLevelForRound,initialBlendProgress,shortSoundPrompt,swedishProgressiveBlendRounds} from "../content/soundPlayAdaptive";
describe("adaptive Bornholmslek synthesis",()=>{
 it("promotes after three first-try successes but no further than hard",()=>{
  let s={...initialBlendProgress};for(let i=0;i<3;i++)s=advanceBlendProgress(s,"right");
  expect(s.level).toBe("medium");
  for(let i=0;i<6;i++)s=advanceBlendProgress(s,"right");
  expect(s.level).toBe("hard");
 });
 it("does not reward skipping, and two separate wrong questions reduce difficulty",()=>{
  let s={...initialBlendProgress};for(let i=0;i<3;i++)s=advanceBlendProgress(s,"right");
  s=advanceBlendProgress(s,"right");
  expect(advanceBlendProgress(s,"skip").streak).toBe(0);
  s=advanceBlendProgress(s,"wrong");s=advanceBlendProgress(s,"wrong");
  expect(s.level).toBe("easy");
 });
 it("uses 18 explicit distinct tasks with three different pictures",()=>{
  const rounds=swedishProgressiveBlendRounds();
  expect(rounds).toHaveLength(18);
  expect(new Set(rounds.map(r=>r[1])).size).toBe(18);
  for(const r of rounds){
   expect(r[2]).toHaveLength(3);expect(new Set(r[2]).size).toBe(3);expect(r[2]).toContain(r[1]);
   expect(r[3]?.spokenSegments?.length).toBeGreaterThanOrEqual(blendLevelForRound(r)==="hard"?3:2);
  }
 });
 it("shortens the repeat prompt without losing spoken parts",()=>{
  expect(shortSoundPrompt(swedishProgressiveBlendRounds()[0],"sv")).toBe("ka … nin");
  expect(shortSoundPrompt(["Vilket ord får du av sol och ros?","solros",["solros","bil","sko"]],"sv")).toBe("sol … ros");
 });
});
