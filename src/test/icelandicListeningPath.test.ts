import {describe,it,expect} from "vitest";
import {icelandicOralSource,icelandicSentenceRounds,icelandicSyllableRounds} from "../content/icelandicListeningPath";

describe("Icelandic oral source draft: not a published language",()=>{
  it("keeps individually authored spoken-word boundaries and a count per sentence",()=>{
    const rows=icelandicOralSource.sentences;
    expect(rows).toHaveLength(36);
    expect(new Set(rows.map(row=>row.text)).size).toBe(rows.length);
    expect(rows.reduce((o,row)=>(o[row.count]=(o[row.count]??0)+1,o),{} as Record<number,number>)).toEqual({2:12,3:12,4:12});
    for(const row of rows) {
      expect(row.tokens.join(" ") + ".").toBe(row.text);
      expect(row.tokens.length).toBe(row.count);
    }
    expect(icelandicSentenceRounds()).toHaveLength(36);
    for(const r of icelandicSentenceRounds()) expect(r[3]?.unit).toBe("words");
  });
  it("uses explicit Icelandic syllable segmentations, never letter counts",()=>{
    const rows=icelandicOralSource.syllables;
    expect(rows).toHaveLength(47);
    expect(new Set(rows.map(row=>row.word)).size).toBe(rows.length);
    expect(rows.reduce((o,row)=>(o[row.count]=(o[row.count]??0)+1,o),{} as Record<number,number>)).toEqual({1:12,2:22,3:10,4:3});
    for(const row of rows) {
      expect(row.segments.join("")).toBe(row.word);
      expect(row.count).toBe(row.segments.length);
      expect(row.count).toBeGreaterThan(0);
    }
    expect(icelandicSyllableRounds()).toHaveLength(47);
    for(const r of icelandicSyllableRounds()) expect(r[3]?.unit).toBe("syllables");
  });
  it("remains an unactivated draft until language registration and actual audio QA",()=>{
    expect(icelandicOralSource.language).toBe("is");
    expect(icelandicOralSource.status).toBe("source-draft-not-playable");
    expect(icelandicOralSource.openQA).toContain("real-is-IS-TTS-listening");
    expect(icelandicOralSource.openQA).toContain("game-language-registration");
  });
});
