import {expect,it} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-55.json';
import trollmorReview from '../../content/source/danish-132.json';
it('provides two Danish clues for all45 individually bound CJK song/story words through actual runtime lookup',()=>{
 expect(source.incomingClues).toHaveLength(45);expect(Object.keys(source.meaningClues)).toHaveLength(15);for(const n of source.incomingClues){const e=publishedCatalog.entries.find(e=>e.entryId===n.entryId)!;expect(e.displayWord).toBe(n.expectedAnswer);expect(e.acceptedAnswers).toEqual(n.acceptedAnswers);expect(e.language).toBe(n.originalLanguage);expect(e.exerciseType).toBe(n.originalType);
  const original = source.meaningClues[n.clueKey as keyof typeof source.meaningClues];
  const review = trollmorReview.changes.find(row => row.entryId === n.entryId);
  if (n.clueKey === '453') {
   expect(review?.before, n.entryId).toEqual(original);
   expect(review?.language, n.entryId).toBe(n.originalLanguage);
   expect(review?.acceptedAnswers, n.entryId).toEqual(n.acceptedAnswers);
  } else {
   expect(review, n.entryId).toBeUndefined();
  }
  const expected = review?.after ?? original;
  const pair = exerciseHint(publishedCatalog,e,'da')!;
  expect(pair.hint, n.entryId).toBe(expected.hint);
  expect(pair.vagueHint, n.entryId).toBe(expected.vagueHint);
  expect(pair.hint, n.entryId).not.toBe(pair.vagueHint);
 }
});
it('preserves accepted Japanese script,Chinese characters and Korean spaces when Danish clues are selected',()=>{
 for(const l of ['zh-Hans','ja','ko'] as ContentLanguage[]){const words=publishedWords(l);expect(source.incomingClues.filter(n=>n.originalLanguage===l)).toHaveLength(15);for(const n of source.incomingClues.filter(n=>n.originalLanguage===l)){const w=words.find(w=>w.entryId===n.entryId)!;expect(w.word).toBe(n.acceptedAnswers[0].normalize('NFC').toUpperCase());}}expect(publishedWords('ko').find(w=>w.entryId==='shared.next.0446.ko')?.word).toBe('새끼 양');expect(publishedWords('ja').find(w=>w.entryId==='shared.next.0449.ja')?.word).toBe('くも');
});
it('keeps pastry expertise,monk role,squirrel context and fictional character meanings distinct',()=>{
 expect(source.meaningClues['457'].hint).toContain('sødt bagværk');expect(source.meaningClues['459'].hint).toContain('kloster');expect(source.meaningClues['459'].hint).toContain('ikke sangpersonens navn');expect(source.meaningClues['451'].vagueHint).toContain('kogle');expect(source.meaningClues['460'].hint).toContain('Navnet');
});
