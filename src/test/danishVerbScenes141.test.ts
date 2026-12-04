import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import {answerMatches} from '@/content/answers';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-141.json';
for(const r of source.rows)it('shows reviewed '+r.locale+' action scenes for '+r.answer,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;const l=r.locale as ContentLanguage;
 expect(e.partOfSpeech).toBe('verb');expect(e.displayWord).toBe(r.answer);expect(exerciseHint(publishedCatalog,e,l)).toEqual(r.after);
 const w=publishedWords('da').find(w=>w.entryId===r.entryId)!;const shown=getHintInLanguage(w,'da',l);
 expect(shown.translationAvailable).toBe(true);expect(shown.hint).toBe(formatHintText(r.after.hint,l));expect(shown.vagueHint).toBe(formatHintText(r.after.vagueHint,l));
 expect(shown.hint).not.toBe(shown.vagueHint);expect(shown.vagueHint).not.toBe(formatHintText(r.before.vagueHint,l));
 const target=new RegExp('(?<![\\p{L}])'+r.answer+'(?![\\p{L}])','iu');expect(shown.hint+' '+shown.vagueHint).not.toMatch(target);
});
for(const c of source.contrasts)it('distinguishes the reviewed action from '+c.alternative,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===c.entryId)!;expect(answerMatches(e,c.answer.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);
 expect(answerMatches(e,c.alternative,publishedCatalog.languageVariants.da)).toBe(false);expect(c.reason.length).toBeGreaterThan(30);
});
it('keeps review and changed text counts distinct from vocabulary growth',()=>{
 expect(source.rows).toHaveLength(90);expect(source.contrasts).toHaveLength(10);expect(source.newEntries).toBe(0);expect(source.reviewedPairs).toBe(90);
 expect(source.rows.reduce((n,r)=>n+Number(r.before.hint!==r.after.hint)+Number(r.before.vagueHint!==r.after.vagueHint),0)).toBe(100);
 expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);
});
