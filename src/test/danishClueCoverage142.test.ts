import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {exerciseHint} from '@/content/exercises';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-142.json';
for(const r of source.rows)it('retains independently reviewed '+r.locale+' clues for Danish '+r.answer,()=>{
 const l=r.locale as ContentLanguage;const word=publishedWords('da').find(w=>w.entryId===r.entryId)!;expect(word.word).toBe(r.answer);
 const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;const shown=getHintInLanguage(word,'da',l);const pair=exerciseHint(publishedCatalog,e,l)!;
 expect(shown.translationAvailable).toBe(true);expect(shown.hint).toBe(r.hint);expect(shown.vagueHint).toBe(r.vagueHint);expect(shown.category).toBe(r.category);
 expect(formatHintText(pair.hint,l)).toBe(shown.hint);expect(formatHintText(pair.vagueHint!,l)).toBe(shown.vagueHint);expect(shown.hint).not.toBe(shown.vagueHint);
 const answer=new RegExp('(?<![\\p{L}])'+r.answer+'(?![\\p{L}])','iu');expect(shown.hint+' '+shown.vagueHint).not.toMatch(answer);
});
it('records reviewed coverage separately from changes and new entries',()=>{
 expect(source.rows).toHaveLength(30);expect(source.reviewedPairs).toBe(30);expect(source.newEntries).toBe(0);expect(source.changedPairs).toBe(0);
 expect(new Set(source.rows.map(r=>r.entryId)).size).toBe(10);expect(new Set(source.rows.map(r=>r.locale)).size).toBe(3);
 expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);
});
