import type { ContentLanguage } from '@/content/validation';
import type { WordData } from '@/data/swedishWords';
import baseLevels from '@/content/word-levels.json';
import finnishContinuation from '@/content/word-levels-finnish-continuation.json';
import norwegianContinuation from '@/content/word-levels-norwegian-continuation.json';
import icelandicPilotExpansion from '@/content/word-levels-icelandic-pilot-expansion.json';

export const wordLevelDecisions = {...baseLevels,fi:{...baseLevels.fi,...finnishContinuation.fi},nb:{...baseLevels.nb,...norwegianContinuation.nb},is:{...baseLevels.is,...icelandicPilotExpansion.is}};

export type WordLevel = 'easy' | 'medium' | 'hard';
export type WordLevelSelection = WordLevel | readonly WordLevel[];
export const WORD_LEVELS: readonly WordLevel[] = ['easy', 'medium', 'hard'];
export function selectedWordLevels(selection: WordLevelSelection): WordLevel[] {
  const values = typeof selection === 'string' ? [selection] : selection;
  return WORD_LEVELS.filter(level => values.includes(level));
}
export function toggleWordLevel(selection: WordLevelSelection, level: WordLevel): WordLevel[] {
  const current = selectedWordLevels(selection);
  if (current.includes(level)) return current.length === 1 ? current : current.filter(value => value !== level);
  return WORD_LEVELS.filter(value => current.includes(value) || value === level);
}
/** Independent of legacy editorial difficulty and direct/indirect clue choice. */
export function gameplayWordLevel(word: WordData, language: ContentLanguage | 'is'): WordLevel {
  const languageLevels = wordLevelDecisions[language] as Record<string, { word: string; level: WordLevel }>;
  const decision = word.entryId ? languageLevels[word.entryId] : undefined;
  const answer = word.word.normalize('NFC').replace(/ß/g, 'ẞ').toUpperCase();
  // New/changed words await assessment; never silently enter the beginner pool.
  const buildingLevel = !decision && word.exerciseType === 'building-image' && word.entryId?.endsWith('.' + language)
    ? (wordLevelDecisions.en as typeof languageLevels)[word.entryId.slice(0, -language.length) + 'en']?.level
    : undefined;
  const assessedLevel: WordLevel = decision?.word === answer ? decision.level : buildingLevel ?? 'medium';
  // Sentence exercises require context and grammar, even when the answer is short.
  if (word.categoryIds?.includes('practice-wordclasses') && assessedLevel === 'easy') return 'medium';
  return assessedLevel;
}
export const wordLevelLabels: Record<ContentLanguage, Record<WordLevel | 'all', string>> = {
  sv: { easy: 'Lätt', medium: 'Medel', hard: 'Svår', all: 'Alla nivåer' },
  en: { easy: 'Easy', medium: 'Medium', hard: 'Hard', all: 'All levels' },
  sr: { easy: 'Лако', medium: 'Средње', hard: 'Тешко', all: 'Сви нивои' },
  de: { easy: 'Leicht', medium: 'Mittel', hard: 'Schwer', all: 'Alle Stufen' },
  es: { easy: 'Fácil', medium: 'Medio', hard: 'Difícil', all: 'Todos los niveles' },
  fi: { easy: 'Helppo', medium: 'Keskitaso', hard: 'Vaikea', all: 'Kaikki tasot' },
  da: { easy: 'Let', medium: 'Middel', hard: 'Svær', all: 'Alle niveauer' },
  nb: { easy: 'Lett', medium: 'Middels', hard: 'Vanskelig', all: 'Alle nivåer' },
  fr: { easy: 'Facile', medium: 'Moyen', hard: 'Difficile', all: 'Tous les niveaux' },
  'zh-Hans': { easy: '简单', medium: '中等', hard: '困难', all: '所有难度' },
  ja: { easy: 'やさしい', medium: 'ふつう', hard: 'むずかしい', all: 'すべての難易度' },
  ko: { easy: '쉬움', medium: '보통', hard: '어려움', all: '모든 난이도' },
};

