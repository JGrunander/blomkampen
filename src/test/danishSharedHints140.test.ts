import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-140.json';
for(const r of source.rows)it('resolves both reviewed '+r.locale+' clues for Danish '+r.answer,()=>{
 const l=r.locale as ContentLanguage;const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;const w=publishedWords('da').find(w=>w.entryId===r.entryId)!;
 const shown=getHintInLanguage(w,'da',l);expect(shown.translationAvailable).toBe(true);
 expect(shown.hint).toBe(formatHintText(r.after.hint,l));expect(shown.vagueHint).toBe(formatHintText(r.after.vagueHint,l));
 const pair=exerciseHint(publishedCatalog,e,l)!;expect(formatHintText(pair.hint,l)).toBe(shown.hint);expect(formatHintText(pair.vagueHint!,l)).toBe(shown.vagueHint);
 expect(shown.hint).not.toBe(shown.vagueHint);expect((shown.hint+' '+shown.vagueHint).toUpperCase()).not.toContain(r.answer);
 if(!r.changed)expect(r.after).toEqual(r.before);
});
for(const f of source.sourceCorrections)it('repairs the existing shared catalogue source '+f.targetEntryId,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===f.targetEntryId)!;expect(e.displayWord).toBe(f.targetWord);expect({hint:e.hint,vagueHint:e.vagueHint}).toEqual(f.after);
 const da=publishedCatalog.entries.find(e=>e.entryId===f.entryId)!;expect(equivalentEntry(publishedCatalog,da,f.locale as ContentLanguage)?.entryId).toBe(e.entryId);
 expect((e.hint+' '+e.vagueHint).toUpperCase()).not.toContain(e.displayWord);
});
it('counts support review and existing source fixes without adding words',()=>{
 expect(source.rows).toHaveLength(36);expect(source.sourceCorrections).toHaveLength(5);expect(source.newEntries).toBe(0);expect(source.reviewedPairs).toBe(36);
 expect(source.rows.filter(r=>r.changed)).toHaveLength(5);expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);
});
