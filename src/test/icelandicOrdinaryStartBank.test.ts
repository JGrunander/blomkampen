import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import frozenWords from '../content/icelandicOrdinaryStartBankWords.json';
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

  it('matches the runtime IDs and answers to the reviewed source selection', () => {
    const rows = ICELANDIC_ORDINARY_START_BANK.sourceBlocks.flatMap(block =>
      JSON.parse(readFileSync(`content/source/icelandic-${block}.json`, 'utf8')).rows,
    ).filter(row => row.exerciseType === 'vocabulary')
      .sort((left, right) => left.entryId.localeCompare(right.entryId));
    const canonical = rows.map(row => JSON.stringify([
      row.entryId, row.conceptId, row.level, row.displayWord, row.partOfSpeech,
      row.grammaticalGender ?? null, row.grammaticalNumber ?? null,
    ])).join('\n');

    expect(createHash('sha256').update(canonical).digest('hex')).toBe(ICELANDIC_ORDINARY_START_BANK.selectionDigest);
    expect(rows).toHaveLength(ICELANDIC_ORDINARY_START_BANK.counts.total);
    expect(new Set(rows.map(row => row.entryId)).size).toBe(rows.length);
    for (const row of rows) expect(row.acceptedAnswers, row.entryId).toEqual([row.displayWord]);
    expect(frozenWords).toEqual(rows.map(row => [row.entryId, row.displayWord]));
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
