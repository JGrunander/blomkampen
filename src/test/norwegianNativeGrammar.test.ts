import nurseryDanishSupport from '../../content/source/danish-53.json';
import danishSupport from '../../content/source/danish-52.json';
import {describe,it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {gameplayWordLevel,wordLevelDecisions} from '@/utils/wordLevels';
import {eligibleGameplayWords,wordMatchesFilter} from '@/utils/wordSelection';
import {buildCategoryMenu} from '@/content/categoryMenu';
import type {ContentLanguage} from '@/content/validation';
import source from '../../content/source/norwegian-bokmal-32.json';

describe('native Bokmål sentence grammar',()=>{
 it('preserves native contexts and two independent clue choices in every clue language',()=>{
  for(const row of source.rows){
   const e=publishedCatalog.entries.find(e=>e.entryId===`practice.nb.${row.key}`)!;
   expect(e).toMatchObject({exerciseType:'grammar-completion',practiceKind:'sentence-completion',exercisePrompt:row.prompt,partOfSpeech:row.partOfSpeech});
   expect(e.acceptedAnswers).toEqual([row.answer,...('alternatives' in row?row.alternatives:[])]);
   for(const language of Object.keys(publishedCatalog.languageVariants) as ContentLanguage[]){
    const pair=exerciseHint(publishedCatalog,e,language)!;
    const expected=language==='da'?danishSupport.incomingClues.find(p=>p.clueSetId===`practice.nb.${row.key}`)!.pair:row.clues[language];expect(pair.hint).toBe(expected.hint+'\n'+row.prompt);
    expect(pair.vagueHint).toBe(expected.vagueHint+'\n'+row.prompt);
    expect(pair.hint).not.toBe(pair.vagueHint);
    if(language!=='nb')expect(equivalentEntry(publishedCatalog,e,language)).toBeNull();
   }
  }
 });
 it('uses individually reviewed levels consistently in category, word-class and All filters',()=>{
  const words=publishedWords('nb');
  const grammar=words.filter(w=>w.entryId?.startsWith('practice.nb.'));
  expect(grammar).toHaveLength(26);
  expect(buildCategoryMenu('nb').classes.some(c=>c.id==='class:determiner')).toBe(true);
  for(const row of source.rows){
   const w=grammar.find(w=>w.entryId===`practice.nb.${row.key}`)!;
   expect(wordLevelDecisions.nb[w.entryId!]).toEqual({word:row.answer,level:row.level});
   expect(gameplayWordLevel(w,'nb')).toBe(row.level);
   expect(wordMatchesFilter(w,{type:'all'})).toBe(true);
   expect(eligibleGameplayWords([w],row.level as 'medium'|'hard','nb',{type:'category',categoryKey:'id:practice-wordclasses'})).toEqual([w]);
  }
  expect(eligibleGameplayWords(grammar,'easy','nb')).toHaveLength(0);
  expect(eligibleGameplayWords(grammar,'medium','nb')).toHaveLength(17);
  expect(eligibleGameplayWords(grammar,'hard','nb')).toHaveLength(9);
 });
 it('keeps accepted Bokmål variants and native inflection contrasts',()=>{
  const byKey=(key:string)=>publishedCatalog.entries.find(e=>e.entryId===`practice.nb.${key}`)!;
  expect(byKey('def-book').acceptedAnswers).toEqual(['BOKA','BOKEN']);
  expect(byKey('plural-child').acceptedAnswers).toEqual(['BARN']);
  expect(byKey('little-plural').acceptedAnswers).toEqual(['SMÅ']);
  expect(byKey('little-neuter').acceptedAnswers).toEqual(['LITE']);
  expect(byKey('reflexive-possessive').acceptedAnswers).toEqual(['SITT']);
  expect(byKey('subordinate-negation').exercisePrompt).toContain('at hun ___ kommer');
  expect(byKey('main-clause-v2').exercisePrompt).toContain('I dag ___ vi');
 });
});

import nurserySource from '../../content/source/norwegian-bokmal-33.json';
it('keeps the four Norwegian lyric gaps playable with a single masked word and all clue languages',()=>{
 const words=publishedWords('nb');
 for(const row of nurserySource.rows){
  const e=publishedCatalog.entries.find(e=>e.entryId===`nursery.lyric.nb-${row.key}.nb`)!;
  expect((e.lyricPrompt!.match(/＿+/gu)??[])).toHaveLength(1);
  expect(e.lyricPrompt!.toUpperCase()).not.toContain(row.answer);
  const word=words.find(w=>w.entryId===e.entryId)!;
  expect(gameplayWordLevel(word,'nb')).toBe(row.level);
  expect(wordMatchesFilter(word,{type:'all'})).toBe(true);
  for(const language of Object.keys(publishedCatalog.languageVariants) as ContentLanguage[]){
   const pair=exerciseHint(publishedCatalog,e,language)!;
   expect(pair).toEqual(language==='da'?nurseryDanishSupport.incomingClues.find(p=>p.entryId===e.entryId)!.pair:row.clues[language]);
  }
 }
});
