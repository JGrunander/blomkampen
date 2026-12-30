import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import source from '../../content/source/swedish-beginner-400-2026-11-04.json';
import {publishedWords} from '@/content/runtime';
import {catalog} from '@/content/catalog';
import {eligibleGameplayWords} from '@/utils/wordSelection';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {exerciseHint} from '@/content/exercises';
import {buildCategoryMenu} from '@/content/categoryMenu';
const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
const words=publishedWords('sv');
describe('Swedish beginner vocabulary, independently assessed',()=>{
 it('offers 400 distinct answers in the actual default Easy pool',()=>{
  const playable=eligibleGameplayWords(words,'easy','sv');
  const reviewedIds = [...source.entries, ...source.reclassifiedExistingVocabulary].map(entry => entry.entryId);
  const playableIds = new Set(playable.map(word => word.entryId));
  expect(playable.length).toBeGreaterThanOrEqual(source.final.playableEasyEntries);
  expect(new Set(playable.map(w=>w.word)).size).toBeGreaterThanOrEqual(source.final.uniqueEasyAnswers);
  for (const id of reviewedIds) expect(playableIds.has(id), id).toBe(true);
  expect(playable.some(w=>w.categoryIds?.includes('practice-wordclasses'))).toBe(false);
  expect(playable.some(w=>w.categoryIds?.includes('hogskoleprovet-sv'))).toBe(false);
 });
 it('keeps grammar tasks Medium while allowing separate word recall',()=>{
  for(const decision of source.grammarLevelAlignment){
   const task=words.find(w=>w.entryId===decision.entryId)!;
   expect(gameplayWordLevel(task,'sv'),decision.entryId).toBe('medium');
   expect(eligibleGameplayWords([task],'easy','sv')).toEqual([]);
  }
  const basic=words.find(w=>w.entryId==='beginner.sv.20261104.adjective.big')!;
  expect(gameplayWordLevel(basic,'sv')).toBe('easy');
  expect(basic.exerciseType).toBe('vocabulary');
 });
 it('resolves two clues in every selectable language without changing word level',()=>{
  for(const row of eligibleGameplayWords(words,'easy','sv')){
   const entry=bank.entries.find((e:any)=>e.entryId===row.entryId)!;
   const word=words.find(w=>w.entryId===row.entryId)!;
   // The common words from 30 December 2026 have clues in Swedish and English so far.
   for(const lang of entry.entryId.startsWith('everyday.')?['sv','en']:Object.keys(bank.languageVariants)){
    const pair=exerciseHint(bank,entry,lang as any);
    expect(pair,entry.entryId+' / '+lang).toBeTruthy();
    expect(pair!.hint.trim()).toBeTruthy();expect(pair!.vagueHint.trim()).toBeTruthy();
    expect(pair!.hint).not.toBe(pair!.vagueHint);
    expect(gameplayWordLevel({...word,hint:pair!.vagueHint},'sv')).toBe('easy');
   }
  }
 });
 it('keeps new categories accessible and the editable catalog complete',()=>{
  const options=Object.values(buildCategoryMenu('sv')).flat();
  for(const c of source.newCategories){
   expect(options.some(o=>o.filter.type==='category'&&o.filter.categoryKey==='id:'+c.id)).toBe(true);
   expect(eligibleGameplayWords(words,'easy','sv',{type:'category',categoryKey:'id:'+c.id}).length).toBeGreaterThan(0);
  }
  for(const entry of source.entries)expect(catalog.entries.some(e=>e.entryId===entry.entryId)).toBe(true);
 });
 it('does not promote the candidates with more demanding Swedish spelling',()=>{
  for(const answer of source.retainedMediumCandidates){
   const matching=words.filter(w=>w.word===answer&&w.exerciseType==='vocabulary'&&!w.categoryIds?.includes('legacy-53c3a472736b7269766e696e676172'));
   expect(matching.length,answer).toBeGreaterThan(0);
   for(const w of matching)expect(gameplayWordLevel(w,'sv'),w.entryId).toBe('medium');
  }
 });
});
