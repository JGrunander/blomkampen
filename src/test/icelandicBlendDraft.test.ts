import {describe,it,expect} from "vitest";
import source from "../content/soundPlay/is-source.json";
import {icelandicBlendSourceDraft,icelandicBlendSemanticCandidates} from "../content/icelandicBlendDraft";
describe("Icelandic oral blending source is not yet playable",()=>{
  const draft=icelandicBlendSourceDraft;
  const sourceMap=new Map(source.syllables.map(row=>[row.word,row.segments]));
  const items=new Map(draft.items.map(row=>[row.word,row]));
  it("keeps 20 uniquely selected source syllabifications",()=>{
    expect(draft.language).toBe("is");
    expect(draft.status).toBe("source-draft-not-playable");
    expect(draft.items).toHaveLength(20);
    expect(new Set(draft.items.map(row=>row.word)).size).toBe(20);
    for(const row of draft.items){
      expect(row.parts).toEqual(sourceMap.get(row.word));
      expect(row.parts.join("")).toBe(row.word);
      expect(row.parts.length).toBeGreaterThanOrEqual(2);
      expect(row.parts.length).toBe(row.syllableCount);
    }
  });
  it("selects exactly one picture per answer and unrelated wrong-picture families",()=>{
    const rounds=icelandicBlendSemanticCandidates();
    expect(rounds).toHaveLength(20);
    for(const round of rounds){
      expect(round.audioApproved).toBe(false);
      expect(round.stage).toBe("compounds");
      expect(round.choices).toHaveLength(3);
      expect(round.choices.filter(c=>c.word===round.answer)).toHaveLength(1);
      expect(new Set(round.choices.map(c=>c.picture)).size).toBe(3);
      expect(round.spokenParts.join("")).toBe(round.answer);
      expect(new Set(round.choices.map(c=>items.get(c.word)?.category)).size).toBe(3);
    }
  });
  it("never claims playback or iPad acceptance without verification",()=>{
    expect(draft.openQA).toContain("native-is-IS-syllable-audio");
    expect(draft.openQA).toContain("game-language-registration");
    expect(draft.openQA).toContain("physical-iPad");
  });
});
