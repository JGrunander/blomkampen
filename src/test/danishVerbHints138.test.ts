import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import {answerMatches} from '@/content/answers';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-138.json';
for(const r of source.rows)it('shows independent '+r.locale+' action clues for '+r.entryId,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;const l=r.locale as ContentLanguage;
 expect(e.partOfSpeech).toBe('verb');expect(e.displayWord).toBe(r.answer);expect(exerciseHint(publishedCatalog,e,l)).toEqual(r.after);
 const w=publishedWords('da').find(w=>w.entryId===r.entryId)!;const shown=getHintInLanguage(w,'da',l);
 expect(shown.hint).toBe(formatHintText(r.after.hint,l));expect(shown.vagueHint).toBe(formatHintText(r.after.vagueHint,l));
 expect(shown.vagueHint).not.toBe(formatHintText(r.before.vagueHint,l));expect(shown.hint).not.toBe(shown.vagueHint);
 const target=new RegExp('(?<![\\p{L}])'+r.answer+'(?![\\p{L}])','iu');expect(shown.hint+' '+shown.vagueHint).not.toMatch(target);
});
for(const c of source.contrasts)it('keeps the Danish action answer distinct from '+c.alternative,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===c.entryId)!;
 expect(answerMatches(e,c.answer.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);
 expect(answerMatches(e,c.alternative,publishedCatalog.languageVariants.da)).toBe(false);
 expect(c.whyWrongInThisScene.length).toBeGreaterThan(30);
});
it('reviews 162 pairs for eighteen existing actions without adding words',()=>{
 expect(source.rows).toHaveLength(162);expect(source.contrasts).toHaveLength(18);expect(source.newEntries).toBe(0);
 expect(new Set(source.rows.map(r=>r.entryId)).size).toBe(18);expect(new Set(source.rows.map(r=>r.locale)).size).toBe(9);
 expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);
});
it('distinguishes two-needle knitting from crocheting in every reviewed clue language',()=>{
 const rows=source.rows.filter(r=>r.answer==='STRIKKE');expect(rows).toHaveLength(9);
 for(const r of rows){expect(r.after.hint).not.toBe(r.before.hint);expect(r.after.vagueHint).not.toBe(r.before.vagueHint);}
});
