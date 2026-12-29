import {it,expect} from 'vitest';
import {publishedCatalog} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import source from '../../content/source/norwegian-bokmal-34.json';
const entries=publishedCatalog.entries.filter(e=>['swedish-sign','swedish-fingerspelling'].includes(e.exerciseType)&&!e.entryId.startsWith('sv.sign.common.'));
const newSwedishSigns=publishedCatalog.entries.filter(e=>e.entryId.startsWith('sv.sign.common.'));
it('provides independent Bokmål support for all 35 existing Swedish sign meanings',()=>{
 expect(entries).toHaveLength(315);
 expect(new Set(entries.map(e=>e.conceptId)).size).toBe(35);
 for(const e of entries){
  const pair=exerciseHint(publishedCatalog,e,'nb')!;
  const expected=e.exerciseType==='swedish-sign'
   ?source.wordSigns[e.conceptId as keyof typeof source.wordSigns]
   :source.fingerspelling;
  expect(pair.hint,e.entryId).toBe(expected.hint);
  expect(pair.vagueHint,e.entryId).toBe(expected.vagueHint);
  expect(pair.hint).not.toBe(pair.vagueHint);
 }
});
it('retains the Swedish answers, alphabet, media and explicit exercise identities',()=>{
 for(const e of entries){
  expect(e.inputAlphabetId).toBe('sv');
  const answer=e.acceptedAnswers[0];
  if(e.exerciseType==='swedish-fingerspelling'){
   expect(source.letters).toContain(answer);
   expect(e.requiredMediaId).toBe('sv-handalphabet.'+answer);
  }else{
   expect(e.acceptedAnswers).toEqual([source.wordSigns[e.conceptId as keyof typeof source.wordSigns].answer]);
   expect(e.requiredMediaId).toBe('sv-word-sign.'+answer);
  }
  expect(e.exerciseKey).toBe(e.exerciseType+'.'+answer);
 }
});

it('keeps the 33 new common-sign cards Swedish-only until separate localized-clue review',()=>{
    // 33 at first, and 19 more words on 29 December 2026.
 expect(newSwedishSigns).toHaveLength(51);expect(new Set(newSwedishSigns.map(e=>e.conceptId)).size).toBe(51);
 for(const e of newSwedishSigns){expect(e.language).toBe('sv');expect(e.exerciseType).toBe('swedish-sign');expect(e.requiredMediaId).toBe('sv-word-sign.'+e.acceptedAnswers[0]);}
});
