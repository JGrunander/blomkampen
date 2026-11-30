import {ICELANDIC_ORDINARY_START_BANK} from './icelandicOrdinaryStartBank';
import frozenWords from './icelandicOrdinaryStartBankWords.json';
import {icelandicOrdinaryWiringStatus} from './icelandicOrdinaryWiring';
import {formatHintText} from './hintOrthography';
import type {IcelandicOrdinaryLaunch} from './icelandicOrdinaryRounds';

/** Use an approval record from the built content together with that build's published bank. */
export function resolveIcelandicOrdinaryLaunch(
  bank: IcelandicOrdinaryLaunch['bank'],
  release: unknown,
): IcelandicOrdinaryLaunch | undefined {
  if (typeof release !== 'object' || release === null) return undefined;
  const {review, levels} = release as Partial<Pick<IcelandicOrdinaryLaunch, 'review' | 'levels'>>;

  if (!review?.startBank || [
    review.menus?.wordOptionAccepted,
    review.menus?.clueOptionAccepted,
    review.input?.alphabetAccepted,
    review.input?.acceptedAnswersAccepted,
    review.clues?.icelandicWordsWithSwedishCluesAccepted,
    review.clues?.swedishWordsWithIcelandicCluesAccepted,
    review.clues?.directAndVagueAccepted,
    review.speech?.voiceAndPronunciationAccepted,
    review.devices?.mobileAccepted,
    review.devices?.ipadAccepted,
    review.devices?.desktopAccepted,
  ].some(approval => approval !== true)) return undefined;

  if (!icelandicOrdinaryWiringStatus(bank, review).ready) return undefined;
  if (!levels || typeof levels !== 'object' || Array.isArray(levels) ||
    Object.keys(levels).length !== frozenWords.length) return undefined;

  const counts = {easy: 0, medium: 0, hard: 0};
  for (const [id, answer] of frozenWords) {
    const decision = levels[id];
    if (!decision || decision.word !== answer) return undefined;
    const {level} = decision;
    if (level !== 'easy' && level !== 'medium' && level !== 'hard') return undefined;
    counts[level]++;
  }
  if (counts.easy !== ICELANDIC_ORDINARY_START_BANK.counts.easy ||
    counts.medium !== ICELANDIC_ORDINARY_START_BANK.counts.medium ||
    counts.hard !== ICELANDIC_ORDINARY_START_BANK.counts.hard) return undefined;

  return {bank, review, levels};
}

/** Attach the published starter bank only to the two Swedish–Icelandic game decks. */
export function resolveBuiltIcelandicOrdinaryLaunch(
  ordinary: IcelandicOrdinaryLaunch['bank'],
  release: unknown,
): IcelandicOrdinaryLaunch | undefined {
  if (typeof release !== 'object' || release === null) return undefined;
  const {bank, reverseClues} = release as {
    bank?: IcelandicOrdinaryLaunch['bank'];
    reverseClues?: Record<string, {hint: string; vagueHint: string}>;
  };
  if (!bank?.languageVariants?.is || !Array.isArray(bank.entries) || bank.entries.length !== frozenWords.length ||
    bank.entries.some(entry => !entry || entry.language !== 'is' || entry.reviewStatus !== 'published' ||
      entry.exerciseType !== 'vocabulary' || entry.inputAlphabetId !== 'is' || entry.exerciseKey ||
      typeof entry.hint !== 'string' || typeof entry.vagueHint !== 'string' ||
      typeof entry.hintTranslations?.sv?.hint !== 'string' ||
      typeof entry.hintTranslations?.sv?.vagueHint !== 'string')) return undefined;

  const starterEntries = bank.entries.map(entry => {
    const swedish = entry.hintTranslations?.sv;
    return {
      ...entry,
      hint: formatHintText(entry.hint, 'is'),
      vagueHint: formatHintText(entry.vagueHint ?? '', 'is'),
      hintTranslations: swedish ? {
        ...entry.hintTranslations,
        sv: {hint: formatHintText(swedish.hint, 'sv'), vagueHint: formatHintText(swedish.vagueHint ?? '', 'sv')},
      } : entry.hintTranslations,
    };
  });
  if (starterEntries.some(entry => !entry.hint || !entry.vagueHint || entry.hint === entry.vagueHint ||
    !entry.hintTranslations?.sv?.hint || !entry.hintTranslations.sv.vagueHint ||
    entry.hintTranslations.sv.hint === entry.hintTranslations.sv.vagueHint)) return undefined;

  if (!reverseClues || typeof reverseClues !== 'object' || Array.isArray(reverseClues)) return undefined;
  const overrides = new Map(Object.entries(reverseClues));
  const ordinaryEntries = ordinary.entries.map(entry => {
    const pair = overrides.get(entry.entryId);
    if (entry.language !== 'sv' || entry.inputAlphabetId !== 'sv' || entry.reviewStatus !== 'published' ||
      entry.exerciseType !== 'vocabulary' || entry.exerciseKey || !pair ||
      typeof pair.hint !== 'string' || typeof pair.vagueHint !== 'string' ||
      !pair.hint.trim() || !pair.vagueHint.trim() || pair.hint.trim() === pair.vagueHint.trim()) return entry;
    overrides.delete(entry.entryId);
    return {...entry, hintTranslations: {...entry.hintTranslations, is: pair}};
  });
  if (overrides.size) return undefined;
  return resolveIcelandicOrdinaryLaunch({
    languageVariants: {...ordinary.languageVariants, is: bank.languageVariants.is},
    entries: [...ordinaryEntries, ...starterEntries],
  }, release);
}
