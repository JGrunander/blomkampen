import { describe, expect, it } from 'vitest';
import {
  ICELANDIC_ORDINARY_START_BANK,
  isIcelandicStartBankPublicationReady,
} from '../content/icelandicOrdinaryStartBank';

const completeReview = {
  selectionDigest: ICELANDIC_ORDINARY_START_BANK.selectionDigest,
  selectedVocabulary: 424,
  independentlyAcceptedVocabulary: 424,
  directHintsAccepted: 424,
  vagueHintsAccepted: 424,
  acceptedAnswersAccepted: 424,
  voiceAndPronunciationAccepted: 424,
};

describe('Icelandic ordinary start-bank publication gate', () => {
  it('freezes the exact 80/156/188 candidate selection', () => {
    expect(ICELANDIC_ORDINARY_START_BANK.counts).toEqual({
      easy: 80,
      medium: 156,
      hard: 188,
      total: 424,
    });
    expect(ICELANDIC_ORDINARY_START_BANK.sourceBlocks).toHaveLength(19);
  });

  it('opens only after every selected entry passes every review gate', () => {
    expect(isIcelandicStartBankPublicationReady(completeReview)).toBe(true);

    for (const field of [
      'independentlyAcceptedVocabulary',
      'directHintsAccepted',
      'vagueHintsAccepted',
      'acceptedAnswersAccepted',
      'voiceAndPronunciationAccepted',
    ] as const) {
      expect(
        isIcelandicStartBankPublicationReady({
          ...completeReview,
          [field]: 423,
        }),
      ).toBe(false);
    }

    expect(
      isIcelandicStartBankPublicationReady({
        ...completeReview,
        selectionDigest: 'changed-selection',
      }),
    ).toBe(false);
  });
});
