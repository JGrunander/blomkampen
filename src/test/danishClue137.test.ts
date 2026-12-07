import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-137.json';
import laterReview from '../../content/source/danish-153.json';

for(const r of source.rows)it('retains usable independent '+r.locale+' clues for '+r.entryId,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;
 const l=r.locale as ContentLanguage;expect(e.displayWord).toBe(r.answer);
 const successor=laterReview.rows.find(row=>row.entryId===r.entryId&&row.locale===r.locale);
 if(successor){
  expect(successor.answer).toBe(r.answer);
  expect(successor.before).toEqual(r.after);
 }
 const reviewedPair=successor?.after??r.after;
 expect(exerciseHint(publishedCatalog,e,l)).toEqual(reviewedPair);
 const w=publishedWords('da').find(w=>w.entryId===r.entryId)!;const shown=getHintInLanguage(w,'da',l);
 expect(shown.hint).toBe(formatHintText(reviewedPair.hint,l));expect(shown.vagueHint).toBe(formatHintText(reviewedPair.vagueHint,l));
 expect(shown.hint).not.toBe(shown.vagueHint);
 expect((shown.hint+' '+shown.vagueHint).toLocaleUpperCase('da')).not.toContain(r.answer);
});
it('keeps catalogue and grammar counts unchanged by clue repair',()=>{
 expect(source.rows).toHaveLength(12);expect(source.newEntries).toBe(0);expect(source.reviewedPairs).toBe(12);
 expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);
 expect(publishedWords('da').filter(w=>w.exerciseType==='grammar-completion')).toHaveLength(210);
});
