import {describe,it,expect} from "vitest";
import onset from "../content/soundPlay/is-onset-draft.json";
import odd from "../content/soundPlay/is-odd-onset-draft.json";
import removal from "../content/soundPlay/is-remove-part-draft.json";
// Written source-only tests. Passing this suite never grants playable/voice/image acceptance.
const families=new Map(onset.soundGroups.flatMap(g=>g.words.map(w=>[w.word,g.initial] as const)));
describe("Is12 Icelandic draft-only oral challenges",()=>{
 it("keeps both modules gated and preserves 25+16 individual tasks",()=>{
  expect(odd.activeInGame).toBe(false);expect(removal.activeInGame).toBe(false);
  expect(odd.status).toBe("source-draft-not-playable");expect(removal.status).toBe("source-draft-not-playable");
  expect(odd.tasks).toHaveLength(25);expect(removal.tasks).toHaveLength(16);
  expect(odd.tasks.every(t=>!t.playable&&!t.voiceAccepted&&!t.pictureAccepted&&!t.rightsAccepted)).toBe(true);
  expect(removal.tasks.every(t=>!t.playable&&!t.voiceAccepted&&!t.pictureAccepted&&!t.rightsAccepted)).toBe(true);
 });
 it("has distinct odd words and explicit phoneme groups, not written-letter guessing",()=>{
  expect(new Set(odd.tasks.map(t=>t.answer)).size).toBe(25);
  for(const t of odd.tasks){
   const [a,b,c]=t.spokenWords;
   expect(families.get(a)).toBe(families.get(b));
   expect(families.get(c)).not.toBe(families.get(a));
   expect(t.answer).toBe(c);
   expect(new Set(t.pictures.map(p=>p.picture)).size).toBe(3);
  }
 });
 it("removes only the exact spoken initial compound element",()=>{
  expect(new Set(removal.tasks.map(t=>t.compoundWord)).size).toBe(16);
  for(const t of removal.tasks){
   expect(t.compoundWord).toBe(t.removedSpokenPart+t.remainingWord);
   expect(t.answer).toBe(t.remainingWord);
   expect(t.pictures[0].word).toBe(t.remainingWord);
   expect(new Set(t.pictures.map(p=>p.picture)).size).toBe(3);
  }
 });
 it("has on-demand reference audio texts without granting audio approval",()=>{
  for(const t of [...odd.tasks,...removal.tasks]){
   expect(t.spokenReference.length).toBeGreaterThan(20);
   expect(t.voiceAccepted).toBe(false);
  }
 });
});
