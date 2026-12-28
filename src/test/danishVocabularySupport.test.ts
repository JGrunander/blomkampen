import {latestAnswer,latestClues} from './readClues';
import {expect,it} from 'vitest';
import {publishedCatalog} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {formatEntryHint} from '@/content/hintOrthography';
import review101 from '../../content/source/danish-101.json';
import review102 from '../../content/source/danish-102.json';
import review103 from '../../content/source/danish-103.json';
import review105 from '../../content/source/danish-105.json';
const subsequentChanges=[...review101.changes,...review102.changes,...review103.changes,...review105.changes].reverse();
import first from '../../content/source/danish-70.json';
import second from '../../content/source/danish-71.json';
import coverageReview from '../../content/source/danish-98.json';
import currentReview from '../../content/source/danish-95.json';
import contextReview from '../../content/source/danish-119.json';
import foodReview from '../../content/source/danish-123.json';
import characterReview from '../../content/source/danish-132.json';
const groups=[...first.reviewedClueGroups,...second.reviewedClueGroups];
const rows=[...first.incomingClues,...second.incomingClues];
const pairFor=(id:string)=>groups.find(g=>g.clueKey===rows.find(r=>r.entryId===id)!.clueKey)!.pair;
const reviewedDanishSuccessors=[
 ...contextReview.changes.filter(change=>change.language==='da'),
 ...foodReview.changes.filter(change=>change.language==='da'),
 ...characterReview.changes,
];
it('resolves all438 explicit Danish vocabulary directions in both modes while retaining native answers and clues',()=>{
 expect(groups).toHaveLength(176);expect(rows).toHaveLength(438);expect(new Set(rows.map(r=>r.entryId)).size).toBe(438);
 for(const row of rows){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  expect(e).toBeTruthy();
  expect(e.displayWord).toBe(latestAnswer(e.entryId,row.expected.displayWord));
  expect(e.acceptedAnswers).toEqual(row.expected.acceptedAnswers.map(word=>latestAnswer(e.entryId,word)));
  expect(e.categoryIds).toEqual(row.expected.categoryIds);
  expect(e.difficulty).toBe(row.expected.difficulty);
  expect(e.exerciseType).toBe(row.expected.exerciseType);
  let pair=subsequentChanges.find(r=>r.entryId===row.entryId&&r.language==='da')?.after
   ??coverageReview.changes.find(r=>r.entryId===row.entryId)?.after
   ??currentReview.reviewedCurrentOverrides.find(r=>r.entryId===row.entryId)?.pair
   ??pairFor(row.entryId);
  for(const successor of reviewedDanishSuccessors.filter(r=>r.entryId===row.entryId)){
   expect(successor.before,row.entryId).toEqual(pair);
   pair=successor.after;
  }
  expect(exerciseHint(publishedCatalog,e,'da'),row.entryId).toEqual({
   hint:formatEntryHint(pair.hint,e,'da'),
   vagueHint:formatEntryHint(pair.vagueHint,e,'da'),
  });
  const native=subsequentChanges.find(r=>r.entryId===row.entryId&&r.language===e.language)?.after
   ??{hint:row.expected.hint,vagueHint:row.expected.vagueHint};
  expect(exerciseHint(publishedCatalog,e,e.language),row.entryId).toEqual(latestClues(e,{
   hint:formatEntryHint(native.hint,e,e.language),
   vagueHint:formatEntryHint(native.vagueHint,e,e.language),
  }));
  expect(pair.hint,row.entryId).not.toBe(pair.vagueHint);
 }
});
it('retains meaning distinctions across nursery references, inflections, cultural figures and Finnish context',()=>{
 expect(pairFor('legacy.sv.0454').hint).toContain('Bestemt form');expect(pairFor('legacy.en.0454').hint).not.toContain('Bestemt form');expect(pairFor('legacy.sr.0455').hint).toContain('nytår');expect(pairFor('legacy.en.0455').hint).toContain('jul');expect(pairFor('legacy.en.0457').hint).toContain('brød');expect(pairFor('shared.next.0457.en').hint).toContain('søde kager');expect(pairFor('sync.fi.nursery.monastic-brother.fi').hint).toContain('kloster');expect(pairFor('legacy.variant.legacy.en.0645.fi').vagueHint).toContain('___ aikojen');
});
it('distinguishes action from posture, grasping from holding, animal nests and native ordinal constraints',()=>{
 expect(pairFor('beginner.ja.20261104.basic.verb.sit').hint).toContain('sætte sig');expect(pairFor('beginner.sr.20261104.verb.sit').hint).toContain('hvile');expect(pairFor('beginner.ko.20261104.basic.verb.hold').hint).toContain('fast om');expect(pairFor('beginner.fr.20261104.basic.verb.hold').hint).toContain('uden at slippe');expect(pairFor('beginner.sr.20261104.noun.25').hint).toContain('fugl');expect(pairFor('beginner.de.20261104.noun.25').hint).toContain('dyr');expect(pairFor('math.ordinal.100.de').hint).toContain('der ___ Platz');expect(pairFor('math.ordinal.100.ja').hint).toContain('hiragana');expect(pairFor('math.ordinal.100.ko').hint).toContain('째');
});
it('does not disclose any exact single-word accepted answer in either Danish clue',()=>{
 for(const row of rows)for(const text of Object.values(pairFor(row.entryId))){const tokens=text.toLocaleUpperCase().match(/[\p{L}\p{M}]+/gu)??[];for(const a of row.expected.acceptedAnswers)if(/^[\p{L}\p{M}]+$/u.test(a))expect(tokens).not.toContain(a.toLocaleUpperCase());}
});
