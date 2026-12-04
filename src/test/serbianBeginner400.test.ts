import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import source from '../../content/source/serbian-beginner-400-2026-11-04.json';
import {publishedWords} from '@/content/runtime';
import {eligibleGameplayWords} from '@/utils/wordSelection';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {exerciseHint} from '@/content/exercises';
const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
const words=publishedWords('sr');
const pool=eligibleGameplayWords(words,'easy','sr');
describe('Independently assessed Serbian beginner vocabulary',()=>{
 it('has 400 distinct playable Cyrillic answers without grammar or geography tasks',()=>{
  expect(pool).toHaveLength(source.final.playableEasyEntries);
  expect(new Set(pool.map(w=>w.word)).size).toBe(400);
  for(const w of pool){
   expect(w.word).toMatch(/^[А-ЯЂЈЉЊЋЏ]+(?: [А-ЯЂЈЉЊЋЏ]+)*$/u);
   expect(w.categoryIds).not.toContain('practice-wordclasses');
   expect(w.geoEntityId).toBeUndefined();
  }
  for(const row of source.grammarLevelAlignment){
   const w=words.find(w=>w.entryId===row.entryId)!;
   expect(gameplayWordLevel(w,'sr')).toBe('medium');
   expect(eligibleGameplayWords([w],'easy','sr')).toEqual([]);
  }
 });
 it('introduces ordinary meaning questions with Cyrillic letters and no inflection prompts',()=>{
  expect(source.entries).toHaveLength(79);
  for(const row of source.entries){
   const w=words.find(w=>w.entryId===row.entryId)!;
   expect(w.exerciseType).toBe('vocabulary');
   expect(w.hint).not.toContain('___');
   expect(w.categoryIds).not.toContain('practice-wordclasses');
   expect(gameplayWordLevel(w,'sr')).toBe('easy');
  }
  for(const word of ['ЊУШКА','ЧЕШАЉ','КЉУН'])expect(pool.some(w=>w.word===word)).toBe(true);
 });
 it('assesses Serbian spelling independently from English',()=>{
  for(const word of ['ЖИРАФА','ПАТКА'])expect(pool.some(w=>w.word===word)).toBe(true);
  expect(eligibleGameplayWords(publishedWords('en'),'easy','en').some(w=>w.word==='GIRAFFE')).toBe(false);
  for(const answer of ['КОМПЈУТЕР','ХЕЛИКОПТЕР','МИКРОСКОП','НИЛСКИ КОЊ']){
   const matches=words.filter(w=>w.word===answer&&w.exerciseType==='vocabulary');
   expect(matches.length).toBeGreaterThan(0);
   for(const w of matches)expect(gameplayWordLevel(w,'sr'),w.entryId).not.toBe('easy');
  }
 });
 it('resolves two distinct clues in all nine languages without changing word level',()=>{
  let checked=0;
  for(const w of pool){
   const e=bank.entries.find((e:any)=>e.entryId===w.entryId)!;
   for(const lang of Object.keys(bank.languageVariants)){
    const pair=exerciseHint(bank,e,lang as any);
    expect(pair,w.entryId+' / '+lang).toBeTruthy();
    expect(pair!.hint.trim()).toBeTruthy();expect(pair!.vagueHint.trim()).toBeTruthy();
    expect(pair!.hint).not.toBe(pair!.vagueHint);
    expect(pair!.hint).not.toContain('___');expect(pair!.vagueHint).not.toContain('___');
    expect(gameplayWordLevel({...w,hint:pair!.vagueHint},'sr')).toBe('easy');checked++;
   }
  }
  expect(checked).toBe(source.final.clueLanguageLookups);
 });
 it('preserves the maternal-uncle distinction in every clue language',()=>{
  const e=bank.entries.find((e:any)=>e.entryId==='legacy.sr.0304')!;
  expect(e.displayWord).toBe('УЈАК');expect(e.hint).toBe('Брат твоје маме.');
  expect(exerciseHint(bank,e,'en')?.hint).toBe('The brother of your mother.');
  expect(exerciseHint(bank,e,'de')?.hint).toBe('Der Bruder deiner Mutter.');
  const broad=words.find(w=>w.entryId==='shared.extra.uncle.sr')!;
  expect(gameplayWordLevel(broad,'sr')).toBe('medium');
  const broadEntry=bank.entries.find((e:any)=>e.entryId===broad.entryId)!;
  expect(broadEntry.acceptedAnswers).toEqual(['УЈАК','СТРИЦ']);
 });
 it('retains Serbian song context and makes new vocabulary reachable in its topics',()=>{
  const nursery=eligibleGameplayWords(words,'easy','sr',{type:'category',categoryKey:'Barnvisor'});
  expect(nursery.some(w=>w.word==='ДОМ'&&w.lyricSongTitle==='Мали јеж'&&w.lyricPrompt)).toBe(true);
  expect(pool.some(w=>w.word==='ШУМОМ'||w.word==='КУЋИЦЕ')).toBe(false);
  expect(eligibleGameplayWords(words,'easy','sr',{type:'category',categoryKey:'id:properties'}).some(w=>w.word==='МАЛИ')).toBe(true);
  const e=source.entries.find(e=>e.displayWord==='САПУН')!;
  expect(eligibleGameplayWords(words,'easy','sr',{type:'category',categoryKey:'id:'+e.categoryIds[0]}).some(w=>w.word==='САПУН')).toBe(true);
 });
});
