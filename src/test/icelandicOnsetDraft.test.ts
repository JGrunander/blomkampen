import { describe, expect, it } from "vitest";
import { icelandicOnsetSourceDraft, icelandicOnsetDraftRounds } from "../content/icelandicOnsetDraft";

describe("Icelandic initial-sound draft (not playable)", () => {
  const source = icelandicOnsetSourceDraft;
  const wordIndex = new Map(source.soundGroups.flatMap(group =>
    group.words.map(w => [w.word, {initial:group.initial,picture:w.picture}] as const)
  ));
  it("contains 25 unique source targets in five explicit initial classes", () => {
    expect(source.language).toBe("is");
    expect(source.status).toBe("source-draft-not-playable");
    expect(source.soundGroups).toHaveLength(5);
    expect(wordIndex.size).toBe(25);
    expect(source.tasks).toHaveLength(25);
    expect(new Set(source.tasks.map(r=>r.answer)).size).toBe(25);
    for(const group of source.soundGroups)
      expect(source.tasks.filter(row=>row.initial===group.initial)).toHaveLength(5);
  });
  it("uses one same-onset cue, a unique correct answer and two unrelated onset distractors", () => {
    for(const r of source.tasks) {
      expect(r.cue).not.toBe(r.answer);
      expect(wordIndex.get(r.cue)?.initial).toBe(r.initial);
      expect(wordIndex.get(r.answer)?.initial).toBe(r.initial);
      expect(new Set([r.answer,...r.distractors]).size).toBe(3);
      expect(r.distractors).toHaveLength(2);
      expect(r.distractors.map(w=>wordIndex.get(w)?.initial)).not.toContain(r.initial);
      expect(new Set(r.distractors.map(w=>wordIndex.get(w)?.initial)).size).toBe(2);
      expect(new Set([r.answer,...r.distractors].map(w=>wordIndex.get(w)?.picture)).size).toBe(3);
    }
  });
  it("produces structured onset rounds but does not activate a game language", () => {
    const rounds=icelandicOnsetDraftRounds();
    expect(rounds).toHaveLength(25);
    rounds.forEach((r,i)=>{
      expect(r[1]).toBe(source.tasks[i].answer);
      expect(r[3]?.stage).toBe("onset");
      expect(r[2]).toHaveLength(3);
      expect(r[2].filter(w=>w===r[1])).toHaveLength(1);
      expect(r[2]).not.toContain(source.tasks[i].cue);
    });
    expect(source.openQA).toContain("game-language-registration");
    expect(source.openQA).toContain("real-is-IS-TTS-listening");
  });
});
