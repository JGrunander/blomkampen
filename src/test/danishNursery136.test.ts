import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {gameplayWordLevel,wordLevelDecisions} from '@/utils/wordLevels';
import {answerMatches} from '@/content/answers';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {renderLyricGap} from '@/utils/lyricGap';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {formatHintText} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/danish-136.json';
const entries=new Map(publishedCatalog.entries.map(e=>[e.entryId,e]));
const words=new Map(publishedWords('da').map(w=>[w.entryId,w]));
for(const row of source.rows){
 it('plays the independently assessed Danish lyric target '+row.entry.displayWord,()=>{
  const e=entries.get(row.entry.entryId)!;const word=words.get(e.entryId)!;
  expect(e).toEqual(row.entry);expect(gameplayWordLevel(word,'da')).toBe(row.level);
  expect(wordLevelDecisions.da[e.entryId as keyof typeof wordLevelDecisions.da]).toEqual({word:e.displayWord,level:row.level});
  expect(answerMatches(e,e.displayWord.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);
  expect(answerMatches(e,row.wrongAnswer,publishedCatalog.languageVariants.da)).toBe(false);
  const alphabet=new Set(alphabetFor('da'));for(const c of e.displayWord)expect(alphabet.has(c)).toBe(true);
  expect(renderLyricGap(e.lyricPrompt,e.displayWord,new Set(),false)).toBe(e.lyricPrompt);
  expect(renderLyricGap(e.lyricPrompt,e.displayWord,new Set(),true)?.toLocaleLowerCase('da')).toBe(row.canonicalLine.toLocaleLowerCase('da'));
  expect(e.lyricPrompt!.toUpperCase().includes(e.displayWord)).toBe(false);
 });
 for(const l of Object.keys(publishedCatalog.languageVariants) as ContentLanguage[])it('resolves both '+l+' clues independently for '+row.entry.displayWord,()=>{
  const e=entries.get(row.entry.entryId)!;const expected=l==='da'?{hint:row.entry.hint,vagueHint:row.entry.vagueHint}:row.entry.hintTranslations[l as keyof typeof row.entry.hintTranslations];
  expect(exerciseHint(publishedCatalog,e,l)).toEqual(expected);
  const shown=getHintInLanguage(words.get(e.entryId)!,'da',l);expect(shown.translationAvailable).toBe(true);
  expect(shown.hint).toBe(formatHintText(expected.hint,l));expect(shown.vagueHint).toBe(formatHintText(expected.vagueHint,l));expect(shown.hint).not.toBe(shown.vagueHint);
  const target = new RegExp('(?<![\\p{L}])' + e.displayWord + '(?![\\p{L}])', 'iu');
  expect(shown.hint).not.toMatch(target);expect(shown.vagueHint).not.toMatch(target);
 });
}
it('keeps nine scoped local goals and their new spellings separate from delivered catalogue counts',()=>{
 expect(source.newEntries).toBe(9);expect(source.reviewedPairs).toBe(108);expect(source.newPrimaryAnswerForms).toBe(5);
 expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedWords('da')).toHaveLength(1705);
 const ids=new Set(source.rows.map(r=>r.entry.entryId));const old=new Set(publishedWords('da').filter(w=>!ids.has(w.entryId!)).map(w=>w.word));
 expect(source.rows.filter(r=>!old.has(r.entry.displayWord)).map(r=>r.entry.displayWord).sort()).toEqual(source.newPrimaryAnswers);
 expect(publishedWords('da').filter(w=>w.exerciseType==='nursery-lyric')).toHaveLength(96);
 expect(source.delivery).toContain('Återhämtat');expect(source.complete).toBe(false);
});
it('distinguishes the temporal conjunction, reassuring adverb and promise modal in their actual clauses',()=>{
 const target=(word:string)=>source.rows.find(r=>r.entry.displayWord===word)!.entry;
 expect(target('TIL').partOfSpeech).toBe('subjunction');expect(target('NOK').partOfSpeech).toBe('adverb');
 expect(target('SKAL').hint).toContain('løfte');expect(target('NOK').hint).toContain('ikke om en tilstrækkelig mængde');
 for(const row of source.rows)expect(row.entry.lyricPrompt.match(/＿+/gu)).toHaveLength(1);
});

it('keeps the Swedish and Norwegian vague bell clues from revealing the Danish answer',()=>{
 const row=source.rows.find(r=>r.entry.displayWord==='SLÅR')!;
 expect(row.entry.hintTranslations.sv.vagueHint).toContain('klanger');
 expect(row.entry.hintTranslations.nb.vagueHint).toContain('klanger');
 for(const l of ['sv','nb'] as const){
  const clue=getHintInLanguage(words.get(row.entry.entryId)!,'da',l);
  expect(clue.vagueHint.toLocaleUpperCase('da')).not.toContain('SLÅR');
 }
});
