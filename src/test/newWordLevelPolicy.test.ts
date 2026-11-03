import {describe,it,expect} from 'vitest';
import source from '../../content/source/pronouns-05-2026-11-03.json';
import levels from '@/content/word-levels.json';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {exerciseHint} from '@/content/exercises';
import {readFileSync} from 'node:fs';
import {isSeparateLevelWord} from '@/utils/wordSelection';
describe('new words keep word level independent from two clue forms',()=>{
 it('requires an explicit exact-answer level for every published ordinary entry',()=>{
  const bank=JSON.parse(readFileSync('src/content/published.json','utf8'));
  const seen=new Set<string>();
  for(const entry of bank.entries){
   if(isSeparateLevelWord(entry))continue;
   const word=entry.acceptedAnswers[0].normalize('NFC').replace(/ß/g,'ẞ').toUpperCase();
   const decision=(levels as any)[entry.language]?.[entry.entryId];
   expect(decision?.word,entry.entryId).toBe(word);
   expect(['easy','medium','hard'],entry.entryId).toContain(decision?.level);
   expect(entry.hint?.trim(),entry.entryId).toBeTruthy();
   expect(entry.vagueHint?.trim(),entry.entryId).toBeTruthy();
   seen.add(entry.entryId);
  }
  expect(seen.size).toBe(Object.values(levels).reduce((n,table)=>n+Object.keys(table).length,0));
 });
 it('retains each new word level for both clues in all nine clue languages',()=>{
  const bank={clueSets:source.clueSets};
  for(const entry of source.entries){
   const expected=(levels as any)[entry.language][entry.entryId].level;
   for(const language of Object.keys(source.clueSets['expansion.pronoun05.someone'])){
    const pair=exerciseHint(bank as any,entry as any,language as any)!;
    expect(pair.hint).not.toBe(pair.vagueHint);
    for(const hint of [pair.hint,pair.vagueHint])expect(gameplayWordLevel({...entry,word:entry.acceptedAnswers[0],hint} as any,entry.language as any)).toBe(expected);
   }
  }
 });
});
