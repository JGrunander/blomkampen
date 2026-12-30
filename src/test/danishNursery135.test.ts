import icelandicReviews from '../../docs/content-review/icelandic-ordinary-swedish-links.json';
import addedWords from "../../content/source/added-words.json";
// Words added later are checked by their own tests, so they do not change these historical totals.
const laterSwedishPeerIds = new Set([...icelandicReviews.swedishPeerEntries, ...addedWords].map(entry => entry.entryId));
import later136 from '../../content/source/danish-136.json';
const later136Ids=new Set(later136.rows.map(r=>r.entry.entryId));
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
import source from '../../content/source/danish-135.json';
const entries=new Map(publishedCatalog.entries.map(e=>[e.entryId,e]));
const words=new Map(publishedWords('da').filter(w=>!later136Ids.has(w.entryId!)).map(w=>[w.entryId,w]));
for(const row of source.rows){
 it('plays the independently assessed Danish lyric target '+row.entry.displayWord,()=>{
  const e=entries.get(row.entry.entryId)!;const word=words.get(e.entryId)!;
  expect(e).toEqual(row.entry);expect(gameplayWordLevel(word,'da')).toBe(row.level);
  expect(wordLevelDecisions.da[e.entryId as keyof typeof wordLevelDecisions.da]).toEqual({word:e.displayWord,level:row.level});
  expect(answerMatches(e,e.displayWord.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);
  expect(answerMatches(e,row.wrongAnswer,publishedCatalog.languageVariants.da)).toBe(false);
  const alphabet=new Set(alphabetFor('da'));for(const c of e.displayWord)expect(alphabet.has(c)).toBe(true);
  expect(renderLyricGap(e.lyricPrompt,e.displayWord,new Set(),false)).toBe(e.lyricPrompt);
  expect(renderLyricGap(e.lyricPrompt,e.displayWord,new Set(),true)?.toLocaleLowerCase('da')).toBe(source.textEvidence.canonicalLine.toLocaleLowerCase('da'));
  expect(e.lyricPrompt!.toUpperCase().includes(e.displayWord)).toBe(false);
 });
 for(const l of Object.keys(publishedCatalog.languageVariants) as ContentLanguage[])it('resolves both '+l+' clues independently for '+row.entry.displayWord,()=>{
  const e=entries.get(row.entry.entryId)!;const expected=l==='da'?{hint:row.entry.hint,vagueHint:row.entry.vagueHint}:row.entry.hintTranslations[l as keyof typeof row.entry.hintTranslations];
  expect(exerciseHint(publishedCatalog,e,l)).toEqual(expected);
  const shown=getHintInLanguage(words.get(e.entryId)!,'da',l);expect(shown.translationAvailable).toBe(true);
  expect(shown.hint).toBe(formatHintText(expected.hint,l));expect(shown.vagueHint).toBe(formatHintText(expected.vagueHint,l));expect(shown.hint).not.toBe(shown.vagueHint);
 });
}
it('reveals both repeated first-person gaps without hiding the surrounding words',()=>{
 const e=source.rows.find(r=>r.entry.displayWord==='JEG')!.entry;
 expect(e.lyricPrompt.match(/＿+/gu)).toHaveLength(2);
 expect(renderLyricGap(e.lyricPrompt,'JEG',new Set(['J']))).toBe('Mor, J＿＿ fryser, J＿＿ vil hjem!');
 expect(renderLyricGap(e.lyricPrompt,'JEG',new Set(['J','E','G']))).toBe('Mor, JEG fryser, JEG vil hjem!');
});
it('counts new exercise IDs separately from two newly playable Danish answer spellings',()=>{
 expect(source.newEntries).toBe(5);expect(source.reviewedPairs).toBe(60);expect(source.newPrimaryAnswerForms).toBe(2);
 expect(publishedCatalog.entries.filter(e=>!later136Ids.has(e.entryId)&&!e.entryId.startsWith('sv.sign.common.')&&!laterSwedishPeerIds.has(e.entryId)&&!e.entryId.startsWith('everyday.'))).toHaveLength(19441);expect(publishedWords('da').filter(w=>!later136Ids.has(w.entryId!))).toHaveLength(1696);
 const ids=new Set(source.rows.map(r=>r.entry.entryId));const old=new Set(publishedWords('da').filter(w=>!later136Ids.has(w.entryId!)).filter(w=>!ids.has(w.entryId!)).map(w=>w.word));
 expect(source.rows.filter(r=>!old.has(r.entry.displayWord)).map(r=>r.entry.displayWord).sort()).toEqual(['FRYSER','VIL']);
 expect(publishedWords('da').filter(w=>!later136Ids.has(w.entryId!)).filter(w=>w.exerciseType==='nursery-lyric')).toHaveLength(87);
 expect(source.complete).toBe(false);
});
