import {describe,it,expect} from "vitest";
import {icelandicOralIntake} from "../content/icelandicOralIntake";

describe("Is09 – Icelandic oral intake is source-only and cannot masquerade as playable",()=>{
  const candidates=icelandicOralIntake();
  it("keeps 163 unique task identities over six separately authored moments",()=>{
    expect(candidates).toHaveLength(163);
    expect(new Set(candidates.map(x=>x.id)).size).toBe(163);
    const counts=Object.fromEntries(
      ["sentence","syllables","onset","blend","rhyme","ending"].map(moment=>[
        moment,candidates.filter(x=>x.moment===moment).length
      ])
    );
    expect(counts).toEqual({
      sentence:36,syllables:47,onset:25,blend:20,rhyme:14,ending:21
    });
  });
  it("uses explicit oral word and syllable counts without inference",()=>{
    for(const row of candidates.filter(x=>x.moment==="sentence"||x.moment==="syllables")){
      expect(row.count).toBe(row.referenceUnits.length);
      expect(row.count).toBeGreaterThan(0);
      expect(row.pictures).toEqual([]);
      expect(row.answer).toBe(String(row.count));
    }
  });
  it("keeps all 80 individually authored sound/picture-choice rounds unapproved",()=>{
    const pictured=candidates.filter(x=>x.pictures.length>0);
    expect(pictured).toHaveLength(80);
    for(const row of pictured){
      expect(row.count).toBeNull();
      expect(row.pictures).toHaveLength(3);
      expect(row.pictures[0].word).toBe(row.answer);
      expect(new Set(row.pictures.map(x=>x.word)).size).toBe(3);
      expect(new Set(row.pictures.map(x=>x.picture)).size).toBe(3);
    }
  });
  it("never promotes draft voices, pictures, browser or iPad to accepted or playable",()=>{
    for(const row of candidates){
      expect(row.locale).toBe("is-IS");
      expect(row.voiceAccepted).toBe(false);
      expect(row.pictureAccepted).toBe(false);
      expect(row.browserAccepted).toBe(false);
      expect(row.ipadAccepted).toBe(false);
      expect(row.playable).toBe(false);
      expect(row.spokenReference).not.toBe("");
    }
  });
});
