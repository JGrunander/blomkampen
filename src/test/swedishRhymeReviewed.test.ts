import {describe,it,expect} from "vitest";
import {reviewedSwedishRhymeIds,reviewedSwedishRhymeKeys,reviewedSwedishRhymeRounds} from "../content/swedishRhymeReviewed";
import {playableSoundRounds} from "../content/playableSoundRounds";
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from "../content/soundRoundQueue";
import {soundPlayPictures,soundPictureContrastKey,soundPlayRounds} from "../content/swedishSoundPlayWords";
import {shortSoundPrompt} from "../content/soundPlayAdaptive";
import {questionForSoundRound,replayLabelForSoundRound} from "../content/soundPlayQuestionCopy";
import source from "../content/soundPlay/sv-rhyme-20261123-draft.json";
import replacements from "../content/soundPlay/sv-rhyme-20261127-reviewed-replacements.json";
const newerIds = ["sv-rhyme-20261123-009","sv-rhyme-20261123-026","sv-rhyme-20261123-036","sv-rhyme-20261123-038"];
describe("Reviewed Swedish rhyme source integration",()=>{
  const selected=new Set(reviewedSwedishRhymeIds),added=reviewedSwedishRhymeRounds();
  it("adds 38 unique source IDs and preserves legacy seeds and 1000 generated variants",()=>{
    const bank=playableSoundRounds("sv","rhyme");
    const legacy=bank.filter(r=>!r[3]?.oralTaskId);
    const oldSeeds=soundPlayRounds.filter(r=>r[0].startsWith("Vad rimmar på "));
    expect(added).toHaveLength(50);
    expect(newerIds.every(id=>selected.has(id))).toBe(true);
    expect(legacy).toHaveLength(oldSeeds.length+1000);
    expect(new Set(legacy.map(soundRoundIdentity)).size).toBe(38);
    expect(new Set(bank.map(soundRoundIdentity)).size).toBe(88);
    expect(new Set(bank.map(r=>JSON.stringify([r[0],r[1]]))).size).toBe(88);
    expect(bank.slice(legacy.length)).toEqual(added);
    expect(new Set(added.map(r=>r[3]?.oralTaskId))).toEqual(selected);
    expect(source.tasks.filter(r=>!selected.has(r.id))).toHaveLength(10);
  });
  it("preserves source facit, spoken cues, pictures and only one correct phonetic option",()=>{
    for(const round of added){
      const row=[...source.tasks,...replacements.tasks].find(r=>r.id===round[3]?.oralTaskId)!;
      expect(round.slice(0,3)).toEqual([`Vad rimmar på ${row.cue}?`,row.answer,[row.answer,...row.distractors]]);
      expect(round[2].filter(w=>reviewedSwedishRhymeKeys[w]===reviewedSwedishRhymeKeys[row.cue])).toEqual([row.answer]);
      expect(round[2].every(w=>!!soundPlayPictures[w])).toBe(true);
      expect(new Set(round[2].map(soundPictureContrastKey)).size).toBe(3);
      expect(shortSoundPrompt(round,"sv")).toBe(row.cue);
      expect(questionForSoundRound("sv",round,"rhyme")).toBe("Vad rimmar på?");
      expect(replayLabelForSoundRound("sv",round,"rhyme")).toBe("Hör ordet");
    }
  });
  it("reaches direct, mixed and course queues once per ID without leaking to English",()=>{
    for(const mode of ["rhyme","all","course"] as const){
      const deck=createSoundPlayDeck(playableSoundRounds("sv",mode),mode,()=>0.5);
      const active=deck.filter(r=>selected.has(r[3]?.oralTaskId??""));
      expect(active).toHaveLength(50);
      expect(new Set(active.map(r=>r[3]?.oralTaskId))).toEqual(selected);
      expect(active.every(r=>soundRoundStage(r)==="rhyme")).toBe(true);
    }
    expect(playableSoundRounds("en","rhyme").some(r=>selected.has(r[3]?.oralTaskId??""))).toBe(false);
  });
});

it("activates exactly four source replacements from #386 and never their held original IDs",()=>{
  const expected=[["sv-rhyme-20261127-replacement-017","sv-rhyme-20261123-017","natt","katt"],["sv-rhyme-20261127-replacement-022","sv-rhyme-20261123-022","smal","val"],["sv-rhyme-20261127-replacement-037","sv-rhyme-20261123-037","hök","lök"],["sv-rhyme-20261127-replacement-039","sv-rhyme-20261123-039","brygga","mygga"]];
  expect(replacements.tasks.slice(0,4).map(r=>[r.id,r.oldId,r.cue,r.answer])).toEqual(expected);
  const rounds=reviewedSwedishRhymeRounds();
  for(const [id,oldId,cue,answer] of expected){
    expect(reviewedSwedishRhymeIds).not.toContain(oldId);
    expect(rounds.filter(r=>r[3]?.oralTaskId===id).map(r=>[r[0],r[1]])).toEqual([["Vad rimmar på "+cue+"?",answer]]);
  }
});


it("activates four further independently reviewed #386 replacements without reactivating held originals",()=>{
  const expected=[["sv-rhyme-20261127-replacement-011","sv-rhyme-20261123-011","grått","slott"],["sv-rhyme-20261127-replacement-043","sv-rhyme-20261123-043","doppa","soppa"],["sv-rhyme-20261127-replacement-046","sv-rhyme-20261123-046","sken","sten"],["sv-rhyme-20261127-replacement-048","sv-rhyme-20261123-048","vrål","skål"]];
  expect(replacements.tasks).toHaveLength(10);
  expect(replacements.tasks.slice(4,8).map(r=>[r.id,r.oldId,r.cue,r.answer])).toEqual(expected);
  const rounds=reviewedSwedishRhymeRounds();
  for(const [id,oldId,cue,answer] of expected){
    expect(reviewedSwedishRhymeIds).not.toContain(oldId);
    expect(rounds.filter(r=>r[3]?.oralTaskId===id).map(r=>[r[0],r[1]])).toEqual([["Vad rimmar på "+cue+"?",answer]]);
  }
});

it("selects only the independently reviewed konfetti/spagetti source ID",()=>{
  const id="sv-rhyme-20261123-044";
  const rounds=reviewedSwedishRhymeRounds().filter(r=>r[3]?.oralTaskId===id);
  expect(rounds.map(r=>r.slice(0,3))).toEqual([["Vad rimmar på konfetti?","spagetti",["spagetti","hund","katt"]]]);
  expect(reviewedSwedishRhymeKeys.konfetti).toBe("ɛt:ɪ");
  expect(reviewedSwedishRhymeKeys.spagetti).toBe("ɛt:ɪ");
  expect(reviewedSwedishRhymeIds).not.toContain("sv-rhyme-20261123-016");
  expect(reviewedSwedishRhymeIds).not.toContain("sv-rhyme-20261123-041");
});


it("activates the final two held rhyme slots via independently reviewed replacements",()=>{
  const expected=[["sv-rhyme-20261127-replacement-016","sv-rhyme-20261123-016","grus","hus"],["sv-rhyme-20261127-replacement-041","sv-rhyme-20261123-041","krok","bok"]];
  expect(replacements.tasks.slice(8).map(r=>[r.id,r.oldId,r.cue,r.answer])).toEqual(expected);
  const rounds=reviewedSwedishRhymeRounds();
  for(const [id,oldId,cue,answer] of expected){
    expect(reviewedSwedishRhymeIds).not.toContain(oldId);
    expect(rounds.filter(r=>r[3]?.oralTaskId===id).map(r=>[r[0],r[1]])).toEqual([["Vad rimmar på "+cue+"?",answer]]);
  }
});
