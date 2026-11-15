import {describe,it,expect} from "vitest";
import type {ContentLanguage} from "../content/validation";
import type {SoundPlayRound} from "../content/swedishSoundPlayWords";
import {tapControlsFor,tapControlPhrases} from "../content/soundTapControlCopy";
import {soundRoundStage} from "../content/soundRoundQueue";

const languages:ContentLanguage[]=["sv","en","fi","nb","da","es","fr","de","sr","zh-Hans","ja","ko"];
describe("Bornholmslek — shared child-friendly tap controls",()=>{
  it("provides different, non-empty word and clap labels for all 12 integrated locales",()=>{
    expect(Object.keys(tapControlPhrases).sort()).toEqual([...languages].sort());
    for(const language of languages){
      const words=tapControlsFor(language,"words");
      const syllables=tapControlsFor(language,"syllables");
      expect(words.action.trim()).not.toBe("");
      expect(syllables.action.trim()).not.toBe("");
      expect(words.progress.trim()).not.toBe("");
      expect(syllables.progress.trim()).not.toBe("");
      expect(words.action).not.toBe(syllables.action);
      expect(words.progress).not.toBe(syllables.progress);
      expect(tapControlsFor(language,"ord")).toEqual(words);
      expect(tapControlsFor(language,"stavelser")).toEqual(syllables);
    }
  });
  it("uses separate Japanese mora wording",()=>{
    expect(tapControlsFor("ja","mora").action).toContain("拍");
  });
  it("classifies every accepted spoken-count unit for step-by-step grouping",()=>{
    const make=(unit:NonNullable<SoundPlayRound[3]>["unit"]):SoundPlayRound=>
      ["Oral practice","2",[],{unit,taps:2}];
    for(const unit of ["ord","words"] as const)expect(soundRoundStage(make(unit))).toBe("sentence");
    for(const unit of ["stavelser","syllables","mora"] as const)expect(soundRoundStage(make(unit))).toBe("syllables");
    expect(soundRoundStage(["Oral practice","2",[],{unit:"words",taps:2,stage:"quantity"}])).toBe("quantity");
  });
});
