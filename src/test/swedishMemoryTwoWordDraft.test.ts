import {describe, it, expect} from "vitest";
import source from "../content/soundPlay/sv-memory-next50-draft.json";
import {shortSoundPrompt} from "../content/soundPlayAdaptive";
import {questionForSoundRound} from "../content/soundPlayQuestionCopy";
import {soundPlayPictures, type SoundPlayRound} from "../content/swedishSoundPlayWords";

describe("Swedish memory draft, 50 independent base tasks", () => {
  it("keeps 20 two-word, 20 three-word medium and 10 three-word harder source tasks unactivated", () => {
    expect(source.entries).toHaveLength(50);
    const counts: Record<"easy"|"medium"|"hard",number> = {easy:0, medium:0, hard:0};
    const independentSets = new Set<string>();
    for (const item of source.entries) {
      counts[item.difficulty as "easy"|"medium"|"hard"]++;
      expect(item.playable).toBe(false);
      expect(item.spokenSequence).toHaveLength(item.difficulty==="easy" ? 2 : 3);
      expect(item.choices).toHaveLength(3);
      expect(new Set(item.choices).size).toBe(3);
      expect(item.spokenSequence[item.correctPosition]).toBe(item.correctAnswer);
      expect(item.choices.filter(w => w===item.correctAnswer)).toHaveLength(1);
      expect(new Set(item.pictureChoices.map(p => p.picture)).size).toBe(3);
      for (const choice of item.pictureChoices) {
        expect(soundPlayPictures[choice.word]).toBe(choice.picture);
      }
      expect(item.visibleQuestion).not.toContain(item.correctAnswer);
      expect(item.spokenPrompt).toContain(item.spokenSequence.join(". "));
      const contentIdentity=[...item.spokenSequence].sort().join("|");
      expect(independentSets.has(contentIdentity)).toBe(false);
      independentSets.add(contentIdentity);
    }
    expect(counts).toEqual({easy:20,medium:20,hard:10});
    expect(independentSets.size).toBe(50);
  });

  it("replays exactly what was heard, even if the visual answer options are shuffled", () => {
    for (const item of source.entries) {
      const round: SoundPlayRound=[
        item.spokenPrompt,item.correctAnswer,[...item.choices],
        {stage:"memory",sequence:[...item.spokenSequence],position:item.correctPosition as 0|1|2}
      ];
      expect(shortSoundPrompt(round,"sv")).toBe(item.spokenSequence.join(" … "));
      expect(questionForSoundRound("sv",round,"memory")).toBe(item.visibleQuestion);
      const incorrectPosition=(item.correctPosition+1)%item.spokenSequence.length as 0|1|2;
      expect(shortSoundPrompt([round[0],round[1],round[2],{stage:"memory",sequence:[...item.spokenSequence],position:incorrectPosition}],"sv")).toBeUndefined();
    }
  });

  it("rejects repeated, empty or overlong auditory sequences", () => {
    const answer="katt",choices=["katt","hund","bil"];
    for (const sequence of [["katt"],["katt","katt"],["katt","hund","bil","sol"]] as string[][]) {
      expect(shortSoundPrompt(["Vilket ord hörde du först?",answer,choices,{stage:"memory",sequence,position:0}],"sv")).toBeUndefined();
    }
  });
});
