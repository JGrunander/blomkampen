import {describe,it,expect} from 'vitest';
import source from '../../content/source/danish-131.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {answerMatches} from '@/content/answers';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
const entries=new Map(publishedCatalog.entries.map(e=>[e.entryId,e]));
const words=new Map((['sv','en','sr','da'] as ContentLanguage[]).flatMap(l=>publishedWords(l)).map(w=>[w.entryId,w]));
describe('Danish functional verb review and contextual indirect clues',()=>{
 for(const row of source.rows)it('uses the reviewed indirect clue only in Danish for '+row.answer,()=>{
  const entry=entries.get(row.entryId)!;const word=words.get(row.entryId)!;
  for(const locale of Object.keys(publishedCatalog.languageVariants) as ContentLanguage[]){
   const pair=exerciseHint(publishedCatalog,entry,locale)!;
   const expected=locale==='da'?row.danishPair:row.originalClueSet[locale as keyof typeof row.originalClueSet];
   expect(pair.hint).toBe(expected.hint+'\n'+entry.exercisePrompt);
   expect(pair.vagueHint).toBe(expected.vagueHint+'\n'+entry.exercisePrompt);
   const ui=getHintInLanguage(word,'da',locale);expect(ui.translationAvailable).toBe(true);
   expect(ui.hint).toBe(formatHintText(pair.hint,locale));expect(ui.vagueHint).toBe(formatHintText(pair.vagueHint,locale));
  }
  expect(entry.acceptedAnswers).toEqual(row.originalEntry.acceptedAnswers);
  expect(answerMatches(entry,row.answer.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);
  for(const wrong of row.rejectedContrastForms)expect(answerMatches(entry,wrong,publishedCatalog.languageVariants.da)).toBe(false);
  expect(entry.vagueHint).not.toContain('hjælpeverber og beskeder');
 });
 for(const row of source.functionalContexts)it('preserves the contextual Danish support and native contrast for '+row.sourceEntryId,()=>{
  const entry=entries.get(row.sourceEntryId)!;expect(exerciseHint(publishedCatalog,entry,'da')).toEqual(row.danishSupportPair);
  const ui=getHintInLanguage(words.get(row.sourceEntryId)!,entry.language,'da');expect(ui.translationAvailable).toBe(true);
  expect(ui.hint).toBe(formatHintText(row.danishSupportPair.hint,'da'));expect(ui.vagueHint).toBe(formatHintText(row.danishSupportPair.vagueHint,'da'));
  const native=entries.get(row.nativeEvidenceEntryId)!;expect(native.displayWord).toBe(row.nativeWord);
  expect(native.exercisePrompt ?? native.lyricPrompt).toBe(row.nativePrompt);expect(row.exactTranslationClaim).toBe(false);
 });
 it('keeps native training distinct from exact translation links and does not count words as new',()=>{
  expect(source.functionalContexts).toHaveLength(59);expect(new Set(source.functionalContexts.map(r=>r.nativeEvidenceEntryId)).size).toBe(21);
  expect(source.newEntries).toBe(0);expect(source.reviewedPairs).toBe(80);
  for (const id of new Set(source.functionalContexts.map(row => row.nativeEvidenceEntryId))) {
   expect(words.get(id)?.entryId, id).toBe(id);
   expect(entries.get(id)?.language, id).toBe('da');
  }
 });
 it('gives past and present distinct useful form cues without printing the target',()=>{
  for(const row of source.rows){expect(row.danishPair.hint).not.toBe(row.danishPair.vagueHint);expect(row.danishPair.vagueHint.toLocaleUpperCase('da').match(/[\p{L}\p{M}]+/gu)).not.toContain(row.answer);}
  expect(source.rows.find(r=>r.answer==='DRØMTE')!.danishPair.vagueHint).toContain('ét m');
  expect(source.rows.find(r=>r.answer==='LØB')!.danishPair.vagueHint).not.toContain('skifter vokal');
 });
 it('leaves the original shared clue sets unchanged for unrelated tasks',()=>{
  for(const row of source.rows)expect(publishedCatalog.clueSets?.[row.originalSupportClueKey]).toEqual(row.originalClueSet);
 });
});
