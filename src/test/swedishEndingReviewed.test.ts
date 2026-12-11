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
import supplement from "../content/soundPlay/sv-ending-001-026-20261117-source.json";
import replacements from "../content/soundPlay/sv-ending-20261127-reviewed-replacements.json";
import rest from "../content/soundPlay/sv-ending-reviewed-rest.json";
const restIds = ["sv-ending-20261122-133","sv-ending-20261122-134","sv-ending-20261122-135","sv-ending-20261122-136","sv-ending-20261122-137","sv-ending-20261122-138","sv-ending-20261122-157","sv-ending-20261122-167","sv-ending-20261122-169","sv-ending-20261122-176","sv-ending-20261122-177","sv-ending-20261122-179","sv-ending-20261122-187","sv-ending-20261122-197"];
const restById = new Map(rest.entries.map(row=>[row.id,row] as const));
describe("Swedish reviewed final-sound source integration",()=>{
  const selected=new Set<string>(reviewedSwedishEndingIds);
  const rows=[...first.entries,...second.entries,...supplement.entries,...replacements.entries].map(row=>restById.get(row.id)??row);
  const bank=guidedRounds("ending");
  const added=reviewedSwedishEndingRounds();
  it("adds 102 independent existing IDs, keeping the 24 original tasks and 1000 variants",()=>{
    expect(bank).toHaveLength(1146);
    const legacy=bank.slice(0,1024);
    expect(new Set(legacy.map(soundRoundIdentity)).size).toBe(24);
    expect(bank.slice(1024)).toEqual(added);
    expect(added).toHaveLength(122);
    expect(new Set(bank.map(soundRoundIdentity)).size).toBe(146);
    expect(new Set(bank.map(r=>r[0])).size).toBe(146);
    expect(new Set(added.map(r=>r[3]?.oralTaskId))).toEqual(selected);
    expect(rows.filter(r=>!selected.has(r.id))).toHaveLength(6);
  });
  it("keeps all 79 earlier selected IDs and activates only the 23 explicitly reviewed #57 rows",()=>{
    const earlier=[...first.entries,...second.entries].filter(row=>selected.has(row.id)&&!restById.has(row.id));
    expect(earlier).toHaveLength(79);
    expect(supplement.entries).toHaveLength(26);
    expect(supplement.selectedIds).toHaveLength(26);
    expect(supplement.parked).toHaveLength(0);
    expect(supplement.entries.filter(row=>selected.has(row.id)).map(row=>row.id)).toEqual(supplement.selectedIds);
    expect(supplement.parked.every(row=>!selected.has(row.id))).toBe(true);
    expect(new Set(supplement.entries.map(row=>row.cueWord)).size).toBe(26);
    // Keep historical test names for full-report identity comparison; assert the explicit +3 delta.
    const reactivated=[["sv-ending-20261117-015","päron"],["sv-ending-20261117-018","lejon"],["sv-ending-20261117-025","svan"]] as const;
    for(const [id,cue] of reactivated){
      const row=supplement.entries.find(r=>r.id===id)!;
      expect(row).toMatchObject({cueWord:cue,answer:"ren",cueFinalPhoneme:"n",answerFinalPhoneme:"n"});
      expect(selected.has(id)).toBe(true);
      expect(added.filter(r=>r[3]?.oralTaskId===id)).toHaveLength(1);
    }
  });
  it("selects exactly 14 previously authored #397 IDs with fixed choices and preserves seven held originals",()=>{
    expect(rest.entries.slice(0,14).map(row=>row.id)).toEqual(restIds);
    expect(rest.entries.slice(14).map(row=>row.id)).toEqual(["sv-ending-20261122-199"]);
    expect(new Set(restIds).size).toBe(14);
    for (const id of restIds) {
      const original=[...first.entries,...second.entries].find(row=>row.id===id)!;
      expect(original).toBeTruthy();
      const candidate=restById.get(id)!;
      expect(candidate.cueWord).toBe(original.cueWord);
      expect(candidate.nativeSpeechApproved).toBe(false);
      expect(added.filter(row=>row[3]?.oralTaskId===id).map(row=>row.slice(0,3))).toEqual([[candidate.spokenPrompt,candidate.answer,candidate.choices]]);
    }
    for (const n of [149,150,154,159,164,189]) expect(selected.has("sv-ending-20261122-"+n)).toBe(false);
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
      expect(active).toHaveLength(122);
      expect(new Set(active.map(r=>r[3]?.oralTaskId))).toEqual(selected);
      expect(active.every(r=>soundRoundStage(r)==="ending")).toBe(true);
    }
    expect(playableSoundRounds("en","ending").some(r=>selected.has(r[3]?.oralTaskId??""))).toBe(false);
  });
});

// Keep held original IDs out of the selected runtime, including all/course.
it("activates only two #386 n-ending replacements and preserves their held originals",()=>{
  const expected=[["sv-ending-20261127-replacement-154","sv-ending-20261122-154","persikan","banan"],["sv-ending-20261127-replacement-164","sv-ending-20261122-164","nyckeln","svan"]];
  expect(replacements.entries.map(row=>[row.id,row.oldId,row.cueWord,row.answer])).toEqual(expected);
  for(const [id,oldId,cue,answer] of expected){
    expect(reviewedSwedishEndingIds).not.toContain(oldId);
    expect(swedishFinalSound(cue)).toBe("n");
    expect(reviewedSwedishEndingRounds().filter(r=>r[3]?.oralTaskId===id).map(r=>[r[0],r[1]])).toEqual([[`Vilket ord slutar med samma ljud som ${cue}?`,answer]]);
  }
});

// Follow-up uses one original ID, not another authored task or a permutation.
it("selects original rygg/ägg ending ID once and retains its source train row",()=>{
  const id="sv-ending-20261122-199";
  const original=second.entries.find(row=>row.id===id)!;
  expect(original).toMatchObject({cueWord:"rygg",answer:"tåg",choices:["tåg","banan","lamm"]});
  expect(restById.get(id)).toMatchObject({cueWord:"rygg",answer:"ägg",choices:["ägg","banan","lamm"],nativeSpeechApproved:false,childPictureApproved:false});
  expect(reviewedSwedishEndingRounds().filter(r=>r[3]?.oralTaskId===id).map(r=>r.slice(0,3))).toEqual([["Vilket ord slutar med samma ljud som rygg?","ägg",["ägg","banan","lamm"]]]);
  expect(swedishFinalSound("rygg")).toBe("g");
  expect(["ägg","banan","lamm"].map(swedishFinalSound)).toEqual(["g","n","m"]);
});
