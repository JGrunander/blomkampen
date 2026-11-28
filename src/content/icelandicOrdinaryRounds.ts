import {exerciseHint, type ExerciseEntry} from './exercises';
import {ICELANDIC_ORDINARY_START_BANK} from './icelandicOrdinaryStartBank';
import frozenWords from './icelandicOrdinaryStartBankWords.json';
import {icelandicOrdinaryWiringStatus, type IcelandicOrdinaryWiringReview} from './icelandicOrdinaryWiring';
import {createShuffledWordPicker} from '@/utils/shuffledWordPicker';
import {selectedWordLevels, WORD_LEVELS, wordLevelDecisions, type WordLevelSelection} from '@/utils/wordLevels';

type RoundLanguage = 'sv' | 'is';
type LevelDecisions = Readonly<Record<string, {word: string; level: string} | undefined>>;
type RoundCatalogue = {
  languageVariants: Parameters<typeof icelandicOrdinaryWiringStatus>[0]['languageVariants'];
  entries: readonly ExerciseEntry[];
};

const frozenIds = new Set(frozenWords.map(([id]) => id));

function toRound(entry: ExerciseEntry, levels: LevelDecisions, clueLanguage: RoundLanguage,
  pair: ReturnType<typeof exerciseHint>) {
  const word = entry.acceptedAnswers[0]?.normalize('NFC').trim().toUpperCase();
  const decision = levels[entry.entryId];
  const level = WORD_LEVELS.find(candidate => candidate === decision?.level);
  const hint = pair?.hint.trim();
  const vagueHint = pair?.vagueHint?.trim();
  if (!word || decision?.word !== word || !level ||
    !hint || !vagueHint || hint === vagueHint) return undefined;

  return {
    entryId: entry.entryId, word, level,
    wordLanguage: entry.language, clueLanguage, categoryIds: entry.categoryIds,
    hint, vagueHint,
  };
}

/** Builds the two ordinary game decks for a reviewed Icelandic launch bank. */
export function createIcelandicOrdinaryRoundPicker(
  bank: RoundCatalogue,
  review: IcelandicOrdinaryWiringReview,
  icelandicLevels: LevelDecisions,
  random?: () => number,
) {
  if (!icelandicOrdinaryWiringStatus(bank, review).ready) return undefined;

  const vocabulary = bank.entries.filter(entry => entry.reviewStatus === 'published' &&
    entry.exerciseType === 'vocabulary' && !entry.exerciseKey);
  const icelandic = vocabulary.filter(entry => entry.language === 'is' &&
    entry.inputAlphabetId === 'is' && frozenIds.has(entry.entryId));
  const swedish = vocabulary.filter(entry => entry.language === 'sv' && entry.inputAlphabetId === 'sv');

  const forward = icelandic.flatMap(entry => {
    const pair = entry.hintTranslations?.sv ? exerciseHint(bank, entry, 'sv') : null;
    const round = toRound(entry, icelandicLevels, 'sv', pair);
    return round ? [round] : [];
  });
  if (WORD_LEVELS.some(level => forward.filter(round => round.level === level).length !==
    ICELANDIC_ORDINARY_START_BANK.counts[level])) return undefined;

  const icelandicCatalogue = { entries: icelandic };
  const reverse = swedish.flatMap(entry => {
    const round = toRound(entry, wordLevelDecisions.sv, 'is', exerciseHint(icelandicCatalogue, entry, 'is'));
    return round ? [round] : [];
  });
  if (!reverse.length) return undefined;

  const pickWord = createShuffledWordPicker<NonNullable<ReturnType<typeof toRound>>>(random);
  return (wordLanguage: RoundLanguage, clueLanguage: RoundLanguage,
    difficulty: WordLevelSelection, previousWord?: string) => {
    if (wordLanguage === clueLanguage) return undefined;
    const levels = selectedWordLevels(difficulty);
    const deck = wordLanguage === 'is' ? forward : reverse;
    const seen = new Set<string>();
    const unique = deck.filter(round => {
      if (!levels.includes(round.level) || seen.has(round.word)) return false;
      seen.add(round.word);
      return true;
    });
    return pickWord(unique, `${wordLanguage}:${clueLanguage}:${levels.join(',')}`, previousWord);
  };
}
