import {answerMatches} from '@/content/answers';
import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-150.json';
for(const r of source.rows)it('preserves reviewed '+r.locale+' clues for '+r.answer,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;const l=r.locale as ContentLanguage;
 expect(e.displayWord).toBe(r.answer);expect(exerciseHint(publishedCatalog,e,l)).toEqual(r.after);
 const w=publishedWords('da').find(w=>w.entryId===r.entryId)!;const shown=getHintInLanguage(w,'da',l);
 expect(shown.translationAvailable).toBe(true);expect(shown.hint).toBe(formatHintText(r.after.hint,l));expect(shown.vagueHint).toBe(formatHintText(r.after.vagueHint,l));expect(shown.hint).not.toBe(shown.vagueHint);
});
it('keeps the FEJE answer out of its Danish indirect clue',()=>{const r=source.sourceCorrections[0];const e=publishedCatalog.entries.find(e=>e.entryId===r.targetEntryId)!;expect(e.hint).toBe(r.before.hint);expect(e.vagueHint).toBe(r.after.vagueHint);expect(e.vagueHint!.toLocaleLowerCase('da')).not.toContain('feje');expect(source.reviewedPairs).toBe(36);expect(source.changedPairs).toBe(1);expect(source.newEntries).toBe(0);expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);});
it('distinguishes sweeping with a broom from digging a hole',()=>{const e=publishedCatalog.entries.find(e=>e.entryId==='danish.action.066')!;expect(answerMatches(e,'feje',publishedCatalog.languageVariants.da)).toBe(true);expect(answerMatches(e,'GRAVE',publishedCatalog.languageVariants.da)).toBe(false);});
