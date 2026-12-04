import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import source from '../../content/source/german-beginner-01-2026-11-04.json';
import {publishedWords} from '@/content/runtime';
import {eligibleGameplayWords} from '@/utils/wordSelection';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {exerciseHint} from '@/content/exercises';
const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
const words=publishedWords('de');const pool=eligibleGameplayWords(words,'easy','de');
describe('German beginner block 01',()=>{
 it('adds 36 distinct playable answers with explicit independent levels',()=>{
  const ids=new Set(source.entries.map(e=>e.entryId));
  expect(new Set(source.entries.map(e=>e.acceptedAnswers[0])).size).toBe(36);
  for(const e of source.entries){
   const w=words.find(w=>w.entryId===e.entryId)!;
   expect(pool).toContain(w);expect(w.exerciseType).toBe('vocabulary');
   expect(gameplayWordLevel(w,'de')).toBe('easy');
   expect(w.categoryIds).not.toContain('practice-wordclasses');
   expect(eligibleGameplayWords(words,'easy','de',{type:'category',categoryKey:'id:'+e.categoryIds[0]})).toContain(w);
   expect(words.filter(x=>!ids.has(x.entryId!)&&x.word===w.word&&x.exerciseType==='vocabulary')).toHaveLength(0);
  }
  console.log('German Easy:',pool.length,'entries;',new Set(pool.map(w=>w.word)).size,'unique answers; previous',new Set(pool.filter(w=>!ids.has(w.entryId!)).map(w=>w.word)).size);
 });
 it('resolves both meaning clues in all nine languages without changing answer or level',()=>{
  let count=0;
  for(const row of source.entries){
   const e=bank.entries.find((e:any)=>e.entryId===row.entryId)!;
   const w=words.find(w=>w.entryId===row.entryId)!;
   for(const lang of Object.keys(bank.languageVariants)){
    const pair=exerciseHint(bank,e,lang as any)!;
    expect(pair,row.entryId+' '+lang).toBeTruthy();
    expect(pair.hint.trim()).toBeTruthy();expect(pair.vagueHint.trim()).toBeTruthy();
    expect(pair.hint).not.toBe(pair.vagueHint);
    expect(pair.hint+pair.vagueHint).not.toContain('___');
    expect(gameplayWordLevel({...w,hint:pair.vagueHint},'de')).toBe('easy');count++;
   }
  }
  expect(count).toBe(324);
 });
 it('retains German orthography and the intended concrete meaning',()=>{
  for(const answer of ['SCHÜSSEL','HÜTTE','KÖNIG','FLIEGE','SCHLOSS'])expect(pool.some(w=>w.word===answer)).toBe(true);
  const lock=source.entries.find(e=>e.displayWord==='Schloss')!;
  expect(lock.hint).toContain('Tür');expect(lock.hintTranslations.en.hint).toContain('door');
  expect(source.entries.some(e=>e.displayWord==='Würfel'||e.displayWord==='Essen')).toBe(false);
 });
});
