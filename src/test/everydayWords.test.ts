import { beforeEach, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import rows from '../../content/source/everyday-words.json';
import themes from '../../content/source/everyday-themes.json';
import levels from '@/content/word-levels.json';
import { publishedCatalog, publishedWords } from '@/content/runtime';
import { buildCategoryMenu } from '@/content/categoryMenu';
import { clueCategoryIllustration } from '@/components/ClueCategoryIllustration';
import { gameplayWordLevel } from '@/utils/wordLevels';
import { wordMatchesFilter } from '@/utils/wordSelection';
import { exerciseHint } from '@/content/exercises';
const { newLanguages, entryId } = createRequire(import.meta.url)('../../scripts/everyday-words.cjs');

beforeEach(() => localStorage.removeItem('blomkampen.qa.wholeBank'));
const entries = new Map(publishedCatalog.entries.map(entry => [entry.entryId, entry]));

it('has every common word with clues in both languages and its own level', () => {
  expect(new Set(rows.map(row => row.id)).size).toBe(rows.length);
  for (const row of rows) for (const language of newLanguages(row, entries) as ('sv' | 'en')[]) {
    const id = entryId(row, language), entry = entries.get(id)!;
    expect(entry?.displayWord, id).toBe(row[language].word);
    for (const clue of ['sv', 'en'] as const) expect(exerciseHint(publishedCatalog, entry, clue), `${id} / ${clue}`).toBeTruthy();
    expect((levels as Record<string, Record<string, unknown>>)[language][id], id).toEqual({ word: row[language].word, level: row[language].level });
    expect(gameplayWordLevel(publishedWords(language).find(word => word.entryId === id)!, language), id).toBe(row[language].level);
  }
});

it.each(['sv', 'en'] as const)('offers the two new themes in the %s menu with a picture', language => {
  for (const theme of themes) {
    const option = buildCategoryMenu(language, true).themes.find(item => item.id === theme.id)!;
    expect(option.label).toBe(theme.labels[language]);
    expect(clueCategoryIllustration(theme.id)).toBeTruthy();
    expect(publishedWords(language).filter(word => wordMatchesFilter(word, option.filter)).length).toBeGreaterThan(45);
  }
});
