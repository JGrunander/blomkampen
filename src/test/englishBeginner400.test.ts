import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import source from '../../content/source/english-beginner-400-2026-11-04.json';
import {publishedWords} from '@/content/runtime';
import {eligibleGameplayWords} from '@/utils/wordSelection';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {exerciseHint} from '@/content/exercises';
import addedWords from '../../content/source/added-words.json';
// Words added later are checked by their own tests, so they do not change these historical totals.
const laterWords = new Set(addedWords.map(entry => entry.entryId));
const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
const words=publishedWords('en').filter(word=>!laterWords.has(word.entryId!)&&!word.entryId!.startsWith('everyday.'));
describe('Independently assessed English beginner vocabulary',()=>{
 it('has 400 distinct playable answers with no grammar or geography tasks in Easy',()=>{
  const pool=eligibleGameplayWords(words,'easy','en');
  expect(pool).toHaveLength(source.final.playableEasyEntries);
  expect(new Set(pool.map(w=>w.word)).size).toBe(400);
  expect(pool.some(w=>w.categoryIds?.includes('practice-wordclasses')||w.geoEntityId)).toBe(false);
  for(const row of source.grammarLevelAlignment){
   const task=words.find(w=>w.entryId===row.entryId)!;
   expect(gameplayWordLevel(task,'en')).toBe('medium');
   expect(eligibleGameplayWords([task],'easy','en')).toEqual([]);
  }
 });
 it('uses plain vocabulary questions and keeps harder English spellings at Medium',()=>{
  for(const row of source.entries){
   const word=words.find(w=>w.entryId===row.entryId)!;
   expect(word.exerciseType).toBe('vocabulary');
   expect(word.categoryIds).not.toContain('practice-wordclasses');
   expect(word.hint).not.toContain('___');
   expect(gameplayWordLevel(word,'en')).toBe('easy');
  }
  for(const answer of ['COMPUTER','UMBRELLA','PINEAPPLE','GIRAFFE','SQUIRREL']){
   const matches=words.filter(w=>w.word===answer&&w.exerciseType==='vocabulary');
   expect(matches.length,answer).toBeGreaterThan(0);
   for(const word of matches)expect(gameplayWordLevel(word,'en'),word.entryId).not.toBe('easy');
  }
 });
 it('resolves both clue choices in all nine languages for every Easy entry',()=>{
  let checked=0;
  for(const word of eligibleGameplayWords(words,'easy','en')){
   const entry=bank.entries.find((e:any)=>e.entryId===word.entryId)!;
   for(const lang of Object.keys(bank.languageVariants)){
    const pair=exerciseHint(bank,entry,lang as any);
    expect(pair,entry.entryId+' / '+lang).toBeTruthy();
    expect(pair!.hint.trim()).toBeTruthy();expect(pair!.vagueHint.trim()).toBeTruthy();
    expect(pair!.hint).not.toBe(pair!.vagueHint);
    expect(gameplayWordLevel({...word,hint:pair!.vagueHint},'en')).toBe('easy');checked++;
   }
  }
  expect(checked).toBe(source.final.clueLanguageLookups);
 });
 it('retains the English song context and exposes both new basic-word categories',()=>{
  const nursery=eligibleGameplayWords(words,'easy','en',{type:'category',categoryKey:'Barnvisor'});
  expect(nursery.some(w=>w.word==='WOOL'&&w.lyricSongTitle==='Baa, Baa, Black Sheep'&&w.lyricPrompt)).toBe(true);
  expect(nursery.some(w=>w.word==='FULL'&&w.lyricPrompt)).toBe(true);
  expect(eligibleGameplayWords(words,'easy','en',{type:'category',categoryKey:'id:properties'}).some(w=>w.word==='BIG')).toBe(true);
  expect(eligibleGameplayWords(words,'easy','en',{type:'category',categoryKey:'id:legacy-48616e646c696e676172'}).some(w=>w.word==='SIT')).toBe(true);
 });
});
