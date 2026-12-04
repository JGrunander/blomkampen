import {describe,expect,it} from "vitest";
import {shouldPlayBornholmslekSuccessTone,successToneDesign} from "../utils/bornholmslekSuccessTone";

describe("Bornholmslek subtle positive tone",()=>{
  it("plays only after a first correct answer in sound-enabled mode",()=>{
    expect(shouldPlayBornholmslekSuccessTone({correct:true,alreadySolved:false,muted:false,globallyMuted:false})).toBe(true);
    expect(shouldPlayBornholmslekSuccessTone({correct:false,alreadySolved:false,muted:false,globallyMuted:false})).toBe(false);
  });
  it("never plays after replaying an already solved question or with audio off",()=>{
    expect(shouldPlayBornholmslekSuccessTone({correct:true,alreadySolved:true,muted:false,globallyMuted:false})).toBe(false);
    expect(shouldPlayBornholmslekSuccessTone({correct:true,alreadySolved:false,muted:true,globallyMuted:false})).toBe(false);
    expect(shouldPlayBornholmslekSuccessTone({correct:true,alreadySolved:false,muted:false,globallyMuted:true})).toBe(false);
  });
  it("is brief, quiet and softer than a celebratory applause effect",()=>{
    expect(successToneDesign.frequenciesHz).toHaveLength(2);
    expect(successToneDesign.frequenciesHz[1]).toBeGreaterThan(successToneDesign.frequenciesHz[0]);
    expect(successToneDesign.peakGain).toBeLessThanOrEqual(0.03);
    expect(successToneDesign.noteStartsSeconds[1]+successToneDesign.noteLengthSeconds).toBeLessThan(0.4);
    expect(successToneDesign.attackSeconds).toBeGreaterThan(0);
    expect(successToneDesign.releaseSeconds).toBeLessThan(successToneDesign.noteLengthSeconds);
  });
});
