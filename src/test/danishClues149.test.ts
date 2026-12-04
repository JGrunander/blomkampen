import {answerMatches} from '@/content/answers';
import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-149.json';
for(const r of source.rows)it('offers independent '+r.locale+' clues for Danish '+r.answer,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;const locale=r.locale as ContentLanguage;
 expect(e.displayWord).toBe(r.answer);expect(e.partOfSpeech).toBe('verb');expect(e.exerciseType).toBe('vocabulary');
 expect(exerciseHint(publishedCatalog,e,locale)).toEqual(r.after);
 const w=publishedWords('da').find(w=>w.entryId===r.entryId)!;const shown=getHintInLanguage(w,'da',locale);
 expect(shown.translationAvailable).toBe(true);expect(shown.hint).toBe(formatHintText(r.after.hint,locale));expect(shown.vagueHint).toBe(formatHintText(r.after.vagueHint,locale));expect(shown.category.length).toBeGreaterThan(0);
 expect(shown.hint).not.toBe(shown.vagueHint);
 const revealed=new RegExp('(?<![\\p{L}])'+r.answer+'(?![\\p{L}])','iu');expect(shown.hint+' '+shown.vagueHint).not.toMatch(revealed);
});
it('counts reviewed directions and changed texts separately from new words',()=>{
 expect(source.rows).toHaveLength(108);expect(source.reviewedPairs).toBe(108);expect(source.changedPairs).toBe(83);expect(source.changedTexts).toBe(95);expect(source.newEntries).toBe(0);
 expect(new Set(source.rows.map(r=>r.entryId)).size).toBe(12);expect(new Set(source.rows.map(r=>r.locale)).size).toBe(9);
 expect(source.rows.filter(r=>JSON.stringify(r.before)!==JSON.stringify(r.after))).toHaveLength(83);
 expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);
});


for(const c of source.contrasts)it('rejects plausible '+c.alternative+' for '+c.answer,()=>{const e=publishedCatalog.entries.find(e=>e.entryId===c.entryId)!;expect(answerMatches(e,c.answer.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);expect(answerMatches(e,c.alternative,publishedCatalog.languageVariants.da)).toBe(false);expect(c.reason.length).toBeGreaterThan(30);});
