import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-144.json';
for(const r of source.rows)it('preserves reviewed '+r.locale+' clues for '+r.answer,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;const l=r.locale as ContentLanguage;
 expect(e.displayWord).toBe(r.answer);expect(exerciseHint(publishedCatalog,e,l)).toEqual(r.after);
 const w=publishedWords('da').find(w=>w.entryId===r.entryId)!;const shown=getHintInLanguage(w,'da',l);
 expect(shown.translationAvailable).toBe(true);expect(shown.hint).toBe(formatHintText(r.after.hint,l));expect(shown.vagueHint).toBe(formatHintText(r.after.vagueHint,l));expect(shown.hint).not.toBe(shown.vagueHint);
});
it('avoids the LEGE stem in its own Danish definition without adding vocabulary',()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId==='danish.action.003')!;expect(e.hint.toLocaleLowerCase('da')).not.toContain('lege');expect(e.vagueHint!.toLocaleLowerCase('da')).not.toContain('lege');
 expect(source.rows).toHaveLength(36);expect(new Set(source.rows.map(r=>r.entryId)).size).toBe(12);expect(source.newEntries).toBe(0);expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);
});
