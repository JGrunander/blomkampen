import {describe,expect,it} from "vitest";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {soundRoundStage} from "../content/soundRoundQueue";
describe("Keep Swedish positional memory separate",()=>{
 it("keeps all/course independent and the standalone menu's first/middle/last positions",()=>{
  for(const mode of ["all","course"] as const)expect(playableSoundRounds("sv",mode).some(r=>r[3]?.sequence&&soundRoundStage(r)==="memory")).toBe(false);
  const memory=playableSoundRounds("sv","memory");
  expect(memory).toHaveLength(5559);
  expect(new Set(memory.filter(r=>r[3]?.sequence).map(r=>r[3]!.position))).toEqual(new Set([0,1,2]));
 });
});
