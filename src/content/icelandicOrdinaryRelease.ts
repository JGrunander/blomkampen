import {ICELANDIC_ORDINARY_START_BANK} from './icelandicOrdinaryStartBank';
import frozenWords from './icelandicOrdinaryStartBankWords.json';
import {icelandicOrdinaryWiringStatus} from './icelandicOrdinaryWiring';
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
