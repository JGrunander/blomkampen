import {answerMatches} from '@/content/answers';
import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-152.json';
for(const r of source.rows)it('preserves reviewed '+r.locale+' clues for '+r.answer,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;const l=r.locale as ContentLanguage;
 expect(e.displayWord).toBe(r.answer);expect(exerciseHint(publishedCatalog,e,l)).toEqual(r.after);
 const w=publishedWords('da').find(w=>w.entryId===r.entryId)!;const shown=getHintInLanguage(w,'da',l);
 expect(shown.translationAvailable).toBe(true);expect(shown.hint).toBe(formatHintText(r.after.hint,l));expect(shown.vagueHint).toBe(formatHintText(r.after.vagueHint,l));expect(shown.hint).not.toBe(shown.vagueHint);
});
it('does not print the PLANTE answer in its Norwegian definition',()=>{const e=publishedCatalog.entries.find(e=>e.entryId==='sync.nb.49.064')!;expect(e.hint).toBe(source.sourceCorrections[0].after.hint);expect(e.hint.toLocaleLowerCase('nb')).not.toContain('plante');expect(source.reviewedPairs).toBe(36);expect(source.newEntries).toBe(0);expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);});
it('distinguishes planting from digging',()=>{const e=publishedCatalog.entries.find(e=>e.entryId==='danish.action.094')!;expect(answerMatches(e,'PLANTE',publishedCatalog.languageVariants.da)).toBe(true);expect(answerMatches(e,'GRAVE',publishedCatalog.languageVariants.da)).toBe(false);});
