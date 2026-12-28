import { latestAnswer } from './readClues';
import { describe, expect, it } from 'vitest';
import manifest from '@/content/word-levels.json';
import audit from '../../docs/content-review/word-level-review-sv-en-2026-11-03.json';
import swedishBeginner from '../../content/source/swedish-beginner-400-2026-11-04.json';
import englishBeginner from '../../content/source/english-beginner-400-2026-11-04.json';

describe('Swedish and English editorial level review', () => {
 const laterEditorialLevels=new Map(
  [swedishBeginner,englishBeginner].flatMap(source=>[...source.reclassifiedExistingVocabulary,...source.grammarLevelAlignment]).map(decision=>[decision.entryId,{word:decision.word,level:decision.level}]),
 );
 it('retains all answer guards and applies only the 504 later beginner-pool level decisions', () => {
  expect(audit.decisions).toHaveLength(2725);
  expect(laterEditorialLevels.size).toBe(504);
  let unchanged=0;
  for (const d of audit.decisions) {
   const table = manifest[d.reviewInput.language as 'sv'|'en'] as Record<string,{word:string;level:string}>;
   const replacement=laterEditorialLevels.get(d.entryId);
   const reviewed=replacement??{word:d.word,level:d.level};
   expect(table[d.entryId]).toEqual({...reviewed,word:latestAnswer(d.entryId,reviewed.word)});
   if(replacement)continue;
   unchanged+=1;
   if(d.level==='easy') {
    expect([...d.word].length).toBeLessThanOrEqual(4);
    expect(d.reviewInput.practiceKind).not.toBe('sentence-completion');
    expect(d.entryId.startsWith('geo.')).toBe(false);
   }
  }
  expect(unchanged).toBe(2221);
 });
 it('distinguishes lexical recall, grammar and language-specific spelling', () => {
  const level=(lang:'sv'|'en',id:string)=>(manifest[lang] as Record<string,{level:string}>)[id].level;
  expect(level('sv','wordclass.20261101.sv.adjective.050.0')).toBe('medium');
  expect(level('sv','legacy.sv.0015')).toBe('easy');
  expect(level('sv','legacy.sv.0367')).toBe('medium');
  expect(level('en','wordclass.20261101.en.determiner.001.4')).toBe('hard');
  expect(level('sv','legacy.sv.0512')).toBe('hard');
  expect(level('en','legacy.en.0512')).toBe('medium');
  expect(level('en','wordclass.foundation.en.pronoun.speaker')).toBe('medium');
 });
});
