import { ICELANDIC_ORDINARY_ACTIVATION } from './icelandicOrdinaryActivation';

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
