import {it,expect} from 'vitest';
import source from '../../content/source/danish-134.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {answerMatches} from '@/content/answers';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import {reviewedOrApprovedClues} from './helpers/approvedClues';
const entries=new Map(publishedCatalog.entries.map(e=>[e.entryId,e]));
const words=new Map((Object.keys(publishedCatalog.languageVariants) as ContentLanguage[]).flatMap(l=>publishedWords(l)).map(w=>[w.entryId,w]));
for(const row of source.rows)it('keeps context and reviewed Danish clues for '+row.entryId,()=>{
 const entry=entries.get(row.entryId)!;const change=source.changes.find(c=>c.entryId===row.entryId);const expected=change?.after??row.pair;
 expect(entry.displayWord).toBe(row.answer);expect(entry.acceptedAnswers).toEqual(row.acceptedAnswers);expect(entry.categoryIds).toEqual(row.categoryIds);
 expect({hint:entry.hint,vagueHint:entry.vagueHint}).toEqual(reviewedOrApprovedClues(entry,row.original));expect(exerciseHint(publishedCatalog,entry,'da')).toEqual(expected);
 const result=getHintInLanguage(words.get(row.entryId)!,entry.language,'da');expect(result.translationAvailable).toBe(true);
 expect(result.hint).toBe(formatHintText(expected.hint,'da'));expect(result.vagueHint).toBe(formatHintText(expected.vagueHint,'da'));
 expect(expected.hint).not.toBe(expected.vagueHint);expect(row.exactDanishSongEquivalent).toBe(false);
});
for(const row of source.native)it('preserves the separate Danish target '+row.displayWord,()=>{
 const entry=entries.get(row.entryId)!;expect(entry).toEqual(row);
 expect(exerciseHint(publishedCatalog,entry,'da')).toEqual({hint:row.hint,vagueHint:row.vagueHint});
 expect(answerMatches(entry,row.displayWord.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);
});
for(const row of source.lyricInventory)it('preserves one masked word and independent clue directions for '+row.entryId,()=>{
 const entry=entries.get(row.entryId)!;
 expect(entry.exerciseType).toBe('nursery-lyric');expect(entry.displayWord).toBe(row.answer);
 expect(entry.lyricPrompt).toBe(row.lyricPrompt);expect(entry.lyricSongTitle).toBe(row.lyricSongTitle);
 expect(entry.lyricPrompt!.match(/＿+/gu)).toHaveLength(1);
 const escaped=entry.displayWord.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 expect(new RegExp('(?<![\\p{L}\\p{N}])'+escaped+'(?![\\p{L}\\p{N}])','iu').test(entry.lyricPrompt!)).toBe(false);
 for(const l of Object.keys(publishedCatalog.languageVariants) as ContentLanguage[]){const pair=exerciseHint(publishedCatalog,entry,l)!;expect(pair?.hint.trim()).toBeTruthy();expect(pair?.vagueHint.trim()).toBeTruthy();expect(pair.hint).not.toBe(pair.vagueHint);}
});
it('keeps ordinary noun/adverb and fairy-tale vocabulary separate from song acceptance',()=>{
 expect(source.reviewedPairs).toBe(10);expect(source.changes).toHaveLength(2);expect(source.newEntries).toBe(0);
 for(const row of source.native)expect(entries.get(row.entryId)!.exerciseType).toBe('vocabulary');
 expect(entries.get('danish.beginner.81.32')!.partOfSpeech).toBe('adverb');expect(entries.get('danish.context.128.home-noun')!.partOfSpeech).toBe('noun');
 for(const c of source.changes){expect(c.after.vagueHint).toContain('får bliver klippet');expect(c.after.vagueHint.toUpperCase()).not.toContain(c.acceptedAnswers[0]);}
});
