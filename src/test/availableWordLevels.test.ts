import { describe, expect, it } from 'vitest';
import { languageOptions } from '@/content/languages';
import { buildCategoryMenu, menuGroupOrder } from '@/content/categoryMenu';
import { publishedWords } from '@/content/runtime';
import { WORD_LEVELS, selectedWordLevels } from '@/utils/wordLevels';
import { availableGameplayLevels, eligibleGameplayWords, playableGameSelection, playableLevelSelection, roundWordLevel, usesSeparateWordLevels, wordMatchesFilter } from '@/utils/wordSelection';
import { createShuffledWordPicker } from '@/utils/shuffledWordPicker';
import type { WordFilter } from '@/utils/wordClassHelper';
import type { WordData } from '@/data/swedishWords';

describe('playable difficulty availability', () => {
 for (const { code } of languageOptions) {
  const words = publishedWords(code);
  it(`${code}: normal opening is All words + Easy, including the first word`, () => {
   const selection = playableGameSelection(words, code, 'easy', { type: 'all' });
   expect(selection).toEqual({ filter: { type: 'all' }, difficulty: 'easy' });
   const pool = eligibleGameplayWords(words, 'easy', code, selection.filter);
   expect(pool.length).toBeGreaterThan(0);
   const first = createShuffledWordPicker<WordData>(() => 0.5)(pool, code);
   expect(first).toBeDefined();
   if (first) expect(roundWordLevel(first, code)).toBe('easy');
   expect(pool.every(w => roundWordLevel(w, code) === 'easy')).toBe(true);
  });
  it(`${code}: every menu category, special mode and multi-selection uses the actual pre-level pool`, () => {
   const groups = buildCategoryMenu(code);
   const options = menuGroupOrder.flatMap(group => groups[group]);
   const ids = new Set(words.flatMap(w => w.categoryIds ?? []));
   const filters: WordFilter[] = [{ type: 'all' }, { type: 'all', includeThemes: true },
    { type: 'category', categoryKey: 'shuffle-themes' }, ...options.map(o => o.filter),
    ...Array.from(ids, id => ({ type: 'category' as const, categoryKey: 'id:' + id })),
    { type: 'multi', selections: options.map(o => o.filter).filter(f => f.type !== 'all').slice(0, 3) }];
   for (const filter of filters) {
    // Yield between categories so the test runner can report progress on the full catalog.
    await new Promise(resolve => setTimeout(resolve, 0));
    const pool = words.filter(w => wordMatchesFilter(w, filter));
    const expected = WORD_LEVELS.filter(level => pool.some(w => roundWordLevel(w, code) === level));
    expect(availableGameplayLevels(words, code, filter), JSON.stringify(filter)).toEqual(expected);
    for (const level of WORD_LEVELS) {
     const source = pool.length ? pool : words;
     const resolved = playableGameSelection(source, code, level, filter);
     const playable = eligibleGameplayWords(source, resolved.difficulty, code, resolved.filter);
     expect(playable.length, JSON.stringify(filter) + ':' + level).toBeGreaterThan(0);
     if (expected.includes(level)) expect(resolved.difficulty).toBe(level);
     if (!usesSeparateWordLevels(filter) && expected.includes(level)) {
      expect(playable.some(w => roundWordLevel(w, code) === level)).toBe(true);
     }
    }
    const all = eligibleGameplayWords(pool, WORD_LEVELS, code, filter);
    expect(all.map(w => w.entryId)).toEqual(pool.map(w => w.entryId));
   }
  }, 30000);
 }
 it('preserves selected levels when possible, retains All, and drops unavailable partial selections', () => {
  expect(playableLevelSelection('hard', ['easy', 'hard'])).toBe('hard');
  expect(playableLevelSelection('hard', ['easy', 'medium'])).toBe('easy');
  expect(playableLevelSelection(['medium', 'hard'], ['easy', 'medium'])).toBe('medium');
  expect(selectedWordLevels(playableLevelSelection(WORD_LEVELS, ['medium']))).toEqual(WORD_LEVELS);
 });
 it('unavailable language/category falls back to All rather than an empty round', () => {
  for (const { code } of languageOptions) {
   const words = publishedWords(code);
   const next = playableGameSelection(words, code, 'hard', { type: 'category', categoryKey: 'id:missing' });
   expect(next.filter).toEqual({ type: 'all' });
   expect(eligibleGameplayWords(words, next.difficulty, code, next.filter).length).toBeGreaterThan(0);
  }
 });
 it('All levels random deck covers available levels without inventing words', () => {
  const words = eligibleGameplayWords(publishedWords('sv'), WORD_LEVELS, 'sv');
  const pick = createShuffledWordPicker<WordData>(() => 0.42);
  const seen = new Set();
  for (let i = 0; i < words.length; i++) {
   const next = pick(words, 'all');
   expect(next).toBeDefined();
   if (next) seen.add(roundWordLevel(next, 'sv'));
  }
  expect(WORD_LEVELS.filter(level => seen.has(level))).toEqual(WORD_LEVELS);
 });
 it('teacher-owned difficulty remains teacher-owned without applying catalog levels', () => {
  expect(roundWordLevel({ word: 'TEACHER', hint: '', category: '', difficulty: 'hard' }, 'en', true)).toBe('hard');
 });
});