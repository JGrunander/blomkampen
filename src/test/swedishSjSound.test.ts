import {describe,it,expect} from 'vitest';
import {buildCategoryMenu} from '@/content/categoryMenu';
import {publishedWords} from '@/content/runtime';
import {eligibleWords, swedishSjSoundEntryIds} from '@/utils/wordSelection';

describe('Swedish sj-sound exercise',()=>{
 it('offers the exercise only for Swedish and uses curated playable entries',()=>{
  const option=buildCategoryMenu('sv').grammar.find(o=>o.id==='swedish-sj-sound');
  expect(option?.label).toBe('Sj-ljudet');
  expect(buildCategoryMenu('en').grammar.some(o=>o.id==='swedish-sj-sound')).toBe(false);
  const sv=publishedWords('sv');
  for(const id of swedishSjSoundEntryIds)expect(sv.some(w=>w.entryId===id),id).toBe(true);
  const easy=eligibleWords(sv,'easy',option!.filter);
  const hard=eligibleWords(sv,'hard',option!.filter);
  expect(easy.length).toBeGreaterThan(0);expect(hard.length).toBeGreaterThan(0);
  expect([...easy,...hard].every(w=>swedishSjSoundEntryIds.has(w.entryId!))).toBe(true);
  expect([...easy,...hard].some(w=>w.word==='SKOG')).toBe(false);
 });
});
