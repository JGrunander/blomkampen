import {isWordSeparator} from '@/utils/letterInput';
import {describe,it,expect} from 'vitest';
import {catalog,publishedWords} from '@/content/catalog';
import {equivalentEntry,exerciseHint} from '@/content/exercises';
import {languageOptions} from '@/content/languages';
import {scriptKeys} from '@/components/CharacterInput';
import {alphabetFor,exerciseInputLanguage} from '@/utils/gameLanguageRules';
import {wordMatchesFilter} from '@/utils/wordSelection';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {publishedCatalog} from '@/content/runtime';
import {answerMatches} from '@/content/answers';
const completeVocabularyLanguages=languageOptions.map(({code})=>code).filter(code=>code!=='nb');
const linked=catalog.entries.filter(e=>e.language==='de'&&e.reviewStatus==='published'&&e.conceptId!=='shared-game.butterfly'&&!e.entryId.startsWith('practice.')&&completeVocabularyLanguages.every(language=>catalog.entries.some(candidate=>candidate.language===language&&candidate.reviewStatus==='published'&&candidate.conceptId===e.conceptId)));
describe('shared vocabulary across supported languages',()=>{
 it('links every expanded concept uniquely in all supported languages, even when bank order changes',()=>{
  const reversed={...catalog,entries:[...catalog.entries].reverse()};
  expect(linked.length).toBeGreaterThanOrEqual(351);
  // Bokmål is intentionally staged; its block-specific parity is verified in
  // norwegianBokmalRuntime until the complete shared catalog is reviewed.
  for(const source of linked)for(const code of completeVocabularyLanguages){
   const target=equivalentEntry(reversed,source,code);
   expect(target,source.conceptId+' '+code).not.toBeNull();
   expect(target!.partOfSpeech).toBeDefined();
   expect(exerciseHint(reversed,source,code)?.hint).toBe(target!.hint);
  }
 });
 it('makes every published answer possible with the game keyboard',()=>{
  for(const {code} of languageOptions)for(const word of publishedWords(code)){
   const input=exerciseInputLanguage(word,code);
   const keys=['ja','ko','zh-Hans'].includes(input)?scriptKeys(input,'alphabetical'):[...alphabetFor(input)];
   for(const letter of word.word)if(!isWordSeparator(letter))expect(keys,word.entryId+' missing '+letter).toContain(letter);
  }
 },15000);
 it('uses target-language grammar rather than copying Swedish adjective labels',()=>{
  const sv=publishedWords('sv').find(w=>w.word==='HUNGRIG')!;
  const ja=publishedWords('ja').find(w=>w.entryId==='shared.feeling.hungry.ja')!;
  const ko=publishedWords('ko').find(w=>w.entryId==='shared.feeling.hungry.ko')!;
  expect(wordMatchesFilter(sv,{type:'wordclass',wordClass:'adjektiv'})).toBe(true);
  expect(wordMatchesFilter(ja,{type:'wordclass',wordClass:'verb'})).toBe(true);
  expect(wordMatchesFilter(ja,{type:'wordclass',wordClass:'adjektiv'})).toBe(false);
  expect(wordMatchesFilter(ko,{type:'wordclass',wordClass:'adjektiv'})).toBe(true);
  expect(wordMatchesFilter(ja,{type:'category',categoryKey:'id:legacy-4bc3a46e736c6f72'})).toBe(true);
  expect(getHintInLanguage(ja,'ja','sv').hint).toBe(sv.hint);
 });
 it('matches kinship clues to the side of the family used by the letter game',()=>{
  const rows=[
   {language:'sv',entryId:'shared.extra.uncle.sv',answer:'MORBROR',alternate:'FARBROR',meaningId:'legacy.sv.0304',swedish:'En man eller pojke som är din mammas syskon.'},
   {language:'sr',entryId:'shared.extra.uncle.sr',answer:'УЈАК',alternate:'СТРИЦ',meaningId:'legacy.sr.0304',swedish:'Mammas bror.'},
   {language:'fi',entryId:'shared.extra.uncle.fi',answer:'SETÄ',alternate:'ENO',meaningId:null,swedish:'Din pappas bror.'},
  ] as const;
  for(const row of rows){
   const entry=publishedCatalog.entries.find(entry=>entry.entryId===row.entryId)!;
   const word=publishedWords(row.language).find(word=>word.entryId===row.entryId)!;
   expect(word.word).toBe(row.answer);
   expect(answerMatches(entry,row.alternate,publishedCatalog.languageVariants[row.language])).toBe(true);
   expect(getHintInLanguage(word,row.language,'sv').hint).toBe(row.swedish);
   if(row.language==='fi')expect(getHintInLanguage(word,row.language,'fi').hint).toBe('Isäsi veli.');
   const meaning=publishedCatalog.entries.find(entry=>entry.entryId===row.meaningId);
   for(const {code} of languageOptions){
    const clue=getHintInLanguage(word,row.language,code);
    expect(clue.translationAvailable,row.entryId+' '+code).toBe(true);
    expect(clue.vagueHint?.trim()).toBeTruthy();
    expect(clue.hint).not.toBe(clue.vagueHint);
    expect((clue.hint+' '+clue.vagueHint).toLocaleUpperCase(row.language)).not.toContain(row.answer);
    if(meaning)expect(clue).toMatchObject(exerciseHint(publishedCatalog,meaning,code)!);
   }
  }
 });
 it('does not equate cooked rice, cattle and goats with the wrong source meanings',()=>{
  for(const [id,answer] of [['core.rice.ja','こめ'],['core.rice.ko','쌀'],['core.rice.zh-Hans','大米'],['core.cow.zh-Hans','母牛'],['core.sheep.zh-Hans','绵羊']]){
   expect(catalog.entries.find(e=>e.entryId===id)?.acceptedAnswers[0]).toBe(answer);
  }
 });
 it('does not print complete CJK answers in their native clues',()=>{
  for(const entry of catalog.entries.filter(e=>e.reviewStatus==='published'&&['ja','ko','zh-Hans'].includes(e.language)))for(const text of [entry.hint,...(entry.vagueHint?[entry.vagueHint]:[])])expect(text,entry.entryId).not.toContain(entry.acceptedAnswers[0]);
 });
 it('keeps language-specific grammar drafts out of general vocabulary publication',()=>{
  expect(catalog.entries.filter(e=>e.entryId.startsWith('grammar.')&&e.reviewStatus==='published')).toHaveLength(0);
 });
});

