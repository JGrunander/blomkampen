import { describe, expect, it } from 'vitest';
import { WORD_LEVELS, gameplayWordLevel, selectedWordLevels, toggleWordLevel } from '@/utils/wordLevels';
import { eligibleGameplayWords } from '@/utils/wordSelection';
import type { WordData } from '@/data/swedishWords';

const word=(entryId:string,answer:string,categoryIds=['animals']):WordData=>({entryId,word:answer,categoryIds,category:'Djur',difficulty:'easy',hint:'En ledtråd'});
const cat=word('legacy.sv.0000','KATT');
const bear=word('legacy.sv.0030','BJÖRN');
const turtle=word('legacy.sv.0047','SKÖLDPADDA');
const unknown=word('unreviewed.sv.word','NYTT');

describe('three independent word levels',()=>{
 it('uses assessed words and invalidates changed answers',()=>{
  expect(gameplayWordLevel(cat,'sv')).toBe('easy');
  expect(gameplayWordLevel({...cat,word:'LÅNGT NYTT SVAR'},'sv')).toBe('medium');
  expect(gameplayWordLevel(cat,'en')).toBe('medium');
  expect(gameplayWordLevel(unknown,'sv')).toBe('medium');
  expect(gameplayWordLevel({...cat,difficulty:'hard',hint:'Annan ledtråd'},'sv')).toBe('easy');
  expect(gameplayWordLevel(word('legacy.sv.0407','KINA'),'sv')).toBe('medium');
 });
 it('supports all seven exact combinations without an unfiltered fallback',()=>{
  const words=[cat,bear,turtle,unknown];
  for(let mask=1;mask<8;mask++){
   const selected=WORD_LEVELS.filter((_,i)=>mask&(1<<i));
   expect(eligibleGameplayWords(words,selected,'sv')).toEqual(words.filter(w=>selected.includes(gameplayWordLevel(w,'sv'))));
  }
  expect(eligibleGameplayWords(words,[],'sv')).toEqual([]);
  expect(eligibleGameplayWords(words,'hard','sv',{type:'category',categoryKey:'id:animals'})).toEqual([turtle]);
  expect(eligibleGameplayWords([cat],'hard','sv',{type:'category',categoryKey:'id:animals'})).toEqual([]);
 });
 it('keeps at least one level and removes duplicate selections',()=>{
  expect(toggleWordLevel('easy','easy')).toEqual(['easy']);
  expect(toggleWordLevel('easy','hard')).toEqual(['easy','hard']);
  expect(toggleWordLevel(['easy','hard'],'easy')).toEqual(['hard']);
  expect(selectedWordLevels(['hard','easy','hard'])).toEqual(['easy','hard']);
 });
 it('keeps exams explicit and independent of the ordinary word levels',()=>{
  const exam=word('hp.sv.test','TEST',['hogskoleprovet-sv']);
  for(const level of WORD_LEVELS){
   expect(eligibleGameplayWords([exam],level,'sv')).toEqual([]);
   expect(eligibleGameplayWords([exam],level,'sv',{type:'category',categoryKey:'id:hogskoleprovet-sv'})).toEqual([exam]);
  }
 });
});
