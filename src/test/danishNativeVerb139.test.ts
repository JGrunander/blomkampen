import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import source from '../../content/source/danish-139.json';
for(const r of source.rows)it('preserves the reviewed native Danish verb pair for '+r.answer,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;expect(e.partOfSpeech).toBe('verb');expect(e.displayWord).toBe(r.answer);
 expect(exerciseHint(publishedCatalog,e,'da')).toEqual(r.after);
 const w=publishedWords('da').find(w=>w.entryId===r.entryId)!;const shown=getHintInLanguage(w,'da','da');
 expect(shown.hint).toBe(formatHintText(r.after.hint,'da'));expect(shown.vagueHint).toBe(formatHintText(r.after.vagueHint,'da'));
 expect(shown.hint).not.toBe(shown.vagueHint);
 const answer=new RegExp('(?<![\\p{L}])'+r.answer+'(?![\\p{L}])','iu');expect(shown.hint+' '+shown.vagueHint).not.toMatch(answer);
 if(!r.changed)expect(r.after).toEqual(r.before);
});
it('counts review separately from the single native pair repair',()=>{
 expect(source.rows).toHaveLength(18);expect(source.rows.filter(r=>r.changed)).toHaveLength(1);expect(source.newEntries).toBe(0);expect(source.reviewedPairs).toBe(18);
 expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);
});
it('supports knitting through two needles without spelling the answer in a compound',()=>{
 const r=source.rows.find(r=>r.answer==='STRIKKE')!;expect(r.after.hint).toContain('to pinde');expect(r.after.vagueHint).toContain('ene pind');expect(r.after.vagueHint).toContain('anden');
 expect((r.after.hint+' '+r.after.vagueHint).toUpperCase()).not.toContain('STRIKKE');
});
