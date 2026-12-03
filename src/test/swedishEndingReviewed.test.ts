import {describe,it,expect} from "vitest";
import {guidedRounds} from "../content/swedishListeningPath";
import {reviewedSwedishEndingIds,reviewedSwedishEndingRounds} from "../content/swedishEndingReviewed";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from "../content/soundRoundQueue";
import {swedishFinalSound} from "../content/swedishFinalSounds";
import {soundPlayPictures,soundPictureContrastKey} from "../content/swedishSoundPlayWords";
import {shortSoundPrompt} from "../content/soundPlayAdaptive";
import {questionForSoundRound,replayLabelForSoundRound} from "../content/soundPlayQuestionCopy";
import first from "../content/soundPlay/sv-ending-101-150-20261122-draft.json";
import second from "../content/soundPlay/sv-ending-151-200-20261122-draft.json";
describe("Swedish reviewed final-sound source integration",()=>{
  const selected=new Set<string>(reviewedSwedishEndingIds);
  const rows=[...first.entries,...second.entries];
  const bank=guidedRounds("ending");
  const added=reviewedSwedishEndingRounds();
  it("adds 79 independent existing IDs, keeping the 24 original tasks and 1000 variants",()=>{
    expect(bank).toHaveLength(1103);
    const legacy=bank.slice(0,1024);
    expect(new Set(legacy.map(soundRoundIdentity)).size).toBe(24);
    expect(bank.slice(1024)).toEqual(added);
    expect(added).toHaveLength(79);
    expect(new Set(bank.map(soundRoundIdentity)).size).toBe(103);
    expect(new Set(bank.map(r=>r[0])).size).toBe(103);
    expect(new Set(added.map(r=>r[3]?.oralTaskId))).toEqual(selected);
    expect(rows.filter(r=>!selected.has(r.id))).toHaveLength(21);
  });
  it("checks source identity, actual pictures, explicit phoneme facit and short speech",()=>{
    for(const round of added){
      const row=rows.find(r=>r.id===round[3]?.oralTaskId)!;
      expect(row).toBeTruthy();
      expect(round.slice(0,3)).toEqual([row.spokenPrompt,row.answer,row.choices]);
      expect(round[2].filter(w=>swedishFinalSound(w)===swedishFinalSound(row.cueWord))).toEqual([row.answer]);
      expect(round[2].every(w=>!!soundPlayPictures[w])).toBe(true);
      expect(new Set(round[2].map(soundPictureContrastKey)).size).toBe(3);
      expect(shortSoundPrompt(round,"sv")).toBe(row.cueWord);
      expect(questionForSoundRound("sv",round,"ending")).toBe("Vilket slutar med samma ljud?");
      expect(replayLabelForSoundRound("sv",round,"ending")).toBe("Hör ordet");
    }
  });
  it("delivers the exact selection in direct, mixed and course queues without duplicate identities",()=>{
    for(const mode of ["ending","all","course"] as const){
      const queue=createSoundPlayDeck(playableSoundRounds("sv",mode),mode,()=>0.5);
      const active=queue.filter(r=>selected.has(r[3]?.oralTaskId??""));
      expect(active).toHaveLength(79);
      expect(new Set(active.map(r=>r[3]?.oralTaskId))).toEqual(selected);
      expect(active.every(r=>soundRoundStage(r)==="ending")).toBe(true);
    }
    expect(playableSoundRounds("en","ending").some(r=>selected.has(r[3]?.oralTaskId??""))).toBe(false);
  });
});
