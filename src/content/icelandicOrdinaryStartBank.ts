import { ICELANDIC_ORDINARY_ACTIVATION, type IcelandicRuntimeEntry } from './icelandicOrdinaryActivation';
import frozenWords from './icelandicOrdinaryStartBankWords.json';

export const ICELANDIC_ORDINARY_START_BANK = {
  language: ICELANDIC_ORDINARY_ACTIVATION.code,
  stage: 'frozen-candidate-not-approved',
  sourceBlocks: [
    '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12',
    '14', '15', '16', '18', '19', '21', '22',
  ],
  selector: {
    exerciseType: 'vocabulary',
    status: 'source-candidate-not-runtime',
  },
  selectionDigest: 'efa59508aa45dc3a624c62ffd2f3c9ae4d6570200a85c3c3a5b0a468d8902f43',
  counts: {
    easy: 80,
    medium: 156,
    hard: 188,
    total: 424,
  },
} as const;

export type IcelandicStartBankPublicationReview = {
  selectionDigest: string;
  selectedVocabulary: number;
  independentlyAcceptedVocabulary: number;
  directHintsAccepted: number;
  vagueHintsAccepted: number;
  acceptedAnswersAccepted: number;
  voiceAndPronunciationAccepted: number;
};

/** Match the reviewed identities and answers against the actual built catalogue. */
export function hasFrozenIcelandicStartBank(entries: readonly IcelandicRuntimeEntry[]): boolean {
  const published = new Map<string, IcelandicRuntimeEntry>();
  const expected = new Map(frozenWords.map(([id, answer]) => [id, answer]));
  if (expected.size !== ICELANDIC_ORDINARY_START_BANK.counts.total) return false;

  for (const entry of entries) {
    const id = entry.entryId;
    if (
      !id ||
      !expected.has(id) ||
      entry.language !== ICELANDIC_ORDINARY_ACTIVATION.code ||
      entry.reviewStatus !== 'published'
    ) continue;

    if (published.has(id)) return false;
    published.set(id, entry);
  }

  for (const [id, answer] of expected) {
    const entry = published.get(id);
    if (
      entry?.exerciseType !== ICELANDIC_ORDINARY_START_BANK.selector.exerciseType ||
      entry.acceptedAnswers?.length !== 1 ||
      entry.acceptedAnswers[0] !== answer
    ) return false;
  }
  return true;
}

/**
 * Keeps the frozen Icelandic candidate bank out of publication until every
 * selected item has passed the independent linguistic and audio gates.
 */
export function isIcelandicStartBankPublicationReady(
  review: IcelandicStartBankPublicationReview,
): boolean {
  const expected = ICELANDIC_ORDINARY_START_BANK.counts.total;

  return (
    review.selectionDigest === ICELANDIC_ORDINARY_START_BANK.selectionDigest &&
    review.selectedVocabulary === expected &&
    review.independentlyAcceptedVocabulary === expected &&
    review.directHintsAccepted === expected &&
    review.vagueHintsAccepted === expected &&
    review.acceptedAnswersAccepted === expected &&
    review.voiceAndPronunciationAccepted === expected
  );
}
