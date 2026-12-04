import {answerMatches} from '@/content/answers';
import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-148.json';
for(const r of source.rows)it('preserves reviewed '+r.locale+' clues for '+r.answer,()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;const l=r.locale as ContentLanguage;
 expect(e.displayWord).toBe(r.answer);expect(exerciseHint(publishedCatalog,e,l)).toEqual(r.after);
 const w=publishedWords('da').find(w=>w.entryId===r.entryId)!;const shown=getHintInLanguage(w,'da',l);
 expect(shown.translationAvailable).toBe(true);expect(shown.hint).toBe(formatHintText(r.after.hint,l));expect(shown.vagueHint).toBe(formatHintText(r.after.vagueHint,l));expect(shown.hint).not.toBe(shown.vagueHint);
});
it('removes the full answer stem from Danish and Norwegian canonical clues',()=>{for(const r of source.sourceCorrections){const e=publishedCatalog.entries.find(e=>e.entryId===r.targetEntryId)!;expect(e.hint).toBe(r.after.hint);expect(e.hint.toLocaleLowerCase(r.locale)).not.toContain('stave');expect(e.vagueHint).toBe(r.before.vagueHint);}expect(source.rows).toHaveLength(36);expect(source.changedPairs).toBe(2);expect(source.newEntries).toBe(0);expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);});

it('keeps spelling distinct from counting or writing a whole message',()=>{const e=publishedCatalog.entries.find(e=>e.entryId==='danish.action.031')!;expect(answerMatches(e,'stave',publishedCatalog.languageVariants.da)).toBe(true);for(const wrong of ['TÆLLE','SKRIVE'])expect(answerMatches(e,wrong,publishedCatalog.languageVariants.da)).toBe(false);});
