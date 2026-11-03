import { describe, expect, it } from 'vitest';
import manifest from '@/content/word-levels.json';
import audit from '../../docs/content-review/word-level-review-sv-en-2026-11-03.json';

describe('Swedish and English editorial level review', () => {
 it('retains all 2725 reviewed decisions and their exact answer guards', () => {
  expect(audit.decisions).toHaveLength(2725);
  for (const d of audit.decisions) {
   const table = manifest[d.reviewInput.language as 'sv'|'en'] as Record<string,{word:string;level:string}>;
   expect(table[d.entryId]).toEqual({word:d.word,level:d.level});
   if(d.level==='easy') {
    expect([...d.word].length).toBeLessThanOrEqual(4);
    expect(d.reviewInput.practiceKind).not.toBe('sentence-completion');
    expect(d.entryId.startsWith('geo.')).toBe(false);
   }
  }
 });
 it('distinguishes lexical recall, grammar and language-specific spelling', () => {
  const level=(lang:'sv'|'en',id:string)=>(manifest[lang] as Record<string,{level:string}>)[id].level;
  expect(level('sv','wordclass.20261101.sv.adjective.050.0')).toBe('easy');
  expect(level('sv','legacy.sv.0367')).toBe('medium');
  expect(level('en','wordclass.20261101.en.determiner.001.4')).toBe('hard');
  expect(level('sv','legacy.sv.0512')).toBe('hard');
  expect(level('en','legacy.en.0512')).toBe('medium');
  expect(level('en','wordclass.foundation.en.pronoun.speaker')).toBe('medium');
 });
});
