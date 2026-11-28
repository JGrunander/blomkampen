import { describe, expect, it } from 'vitest';
import { ICELANDIC_ORDINARY_ACTIVATION } from '@/content/icelandicOrdinaryActivation';
import { ICELANDIC_ORDINARY_START_BANK } from '@/content/icelandicOrdinaryStartBank';
import frozenWords from '@/content/icelandicOrdinaryStartBankWords.json';
import {
  ICELANDIC_ORDINARY_WIRING,
  icelandicOrdinaryWiringStatus,
  type IcelandicOrdinaryWiringReview,
} from '@/content/icelandicOrdinaryWiring';

const completeReview: IcelandicOrdinaryWiringReview = {
  startBank: {
    selectionDigest: ICELANDIC_ORDINARY_START_BANK.selectionDigest,
    selectedVocabulary: 424,
    independentlyAcceptedVocabulary: 424,
    directHintsAccepted: 424,
    vagueHintsAccepted: 424,
    acceptedAnswersAccepted: 424,
    voiceAndPronunciationAccepted: 424,
  },
  menus: { wordOptionAccepted: true, clueOptionAccepted: true },
  input: { alphabetAccepted: true, acceptedAnswersAccepted: true },
  clues: {
    icelandicWordsWithSwedishCluesAccepted: true,
    swedishWordsWithIcelandicCluesAccepted: true,
    directAndVagueAccepted: true,
  },
  speech: { voiceAndPronunciationAccepted: true },
  devices: { mobileAccepted: true, ipadAccepted: true, desktopAccepted: true },
};

const matchingRuntimeContent = {
  languageVariants: {
    is: {
      locale: ICELANDIC_ORDINARY_ACTIVATION.locale,
      name: ICELANDIC_ORDINARY_ACTIVATION.name,
      alphabet: ICELANDIC_ORDINARY_ACTIVATION.alphabet,
    },
  },
  entries: frozenWords.map(([entryId, answer]) => ({
    entryId, language: 'is', exerciseType: 'vocabulary', reviewStatus: 'published',
    acceptedAnswers: [answer],
  })),
};

describe('Icelandic ordinary-language wiring slice', () => {
  it('uses one Icelandic identity in both menus, input and speech', () => {
    expect(ICELANDIC_ORDINARY_WIRING.menus.word).toMatchObject({
      label: 'Ord på', name: 'Íslenska', countryCode: 'IS', flag: '🇮🇸',
    });
    expect(ICELANDIC_ORDINARY_WIRING.menus.clue).toMatchObject({
      label: 'Ledtrådar på', name: 'Íslenska', countryCode: 'IS', flag: '🇮🇸',
    });
    expect(ICELANDIC_ORDINARY_WIRING.input.alphabeticalKeys).toHaveLength(32);
    expect(new Set(ICELANDIC_ORDINARY_WIRING.input.alphabeticalKeys).size).toBe(32);
    expect(ICELANDIC_ORDINARY_WIRING.speech).toEqual({
      locale: 'is-IS', voiceTags: ['is-IS', 'is'],
    });
    expect(ICELANDIC_ORDINARY_WIRING.input.qwertyLayoutStatus).toBe(
      'pending-native-and-device-review',
    );
  });

  it('keeps the current zero-acceptance bank hidden with explicit blockers', () => {
    const status = icelandicOrdinaryWiringStatus(matchingRuntimeContent, {
      ...completeReview,
      startBank: {
        ...completeReview.startBank,
        independentlyAcceptedVocabulary: 0,
        directHintsAccepted: 0,
        vagueHintsAccepted: 0,
        acceptedAnswersAccepted: 0,
        voiceAndPronunciationAccepted: 0,
      },
      menus: { wordOptionAccepted: false, clueOptionAccepted: false },
      input: { alphabetAccepted: false, acceptedAnswersAccepted: false },
      clues: {
        icelandicWordsWithSwedishCluesAccepted: false,
        swedishWordsWithIcelandicCluesAccepted: false,
        directAndVagueAccepted: false,
      },
      speech: { voiceAndPronunciationAccepted: false },
      devices: { mobileAccepted: false, ipadAccepted: false, desktopAccepted: false },
    });

    expect(status.ready).toBe(false);
    expect(status.activeOption).toBeUndefined();
    expect(status.blockers).toEqual([
      'start-bank-review', 'word-menu', 'clue-menu', 'alphabet', 'accepted-answers',
      'icelandic-words-swedish-clues', 'swedish-words-icelandic-clues',
      'direct-and-vague-clues', 'voice-and-pronunciation', 'mobile', 'ipad', 'desktop',
    ]);
  });

  it('requires a matching runtime definition and published vocabulary independently', () => {
    const noRuntime = icelandicOrdinaryWiringStatus({}, completeReview);
    const draftOnly = icelandicOrdinaryWiringStatus({
      ...matchingRuntimeContent,
      entries: [{ language: 'is', exerciseType: 'vocabulary', reviewStatus: 'draft' }],
    }, completeReview);

    expect(noRuntime.blockers).toEqual(['runtime-language-and-published-vocabulary']);
    expect(draftOnly.blockers).toEqual(['runtime-language-and-published-vocabulary']);
    expect(noRuntime.activeOption).toBeUndefined();
    expect(draftOnly.activeOption).toBeUndefined();
  });

  it('opens only for a fully accepted bank, both directions and all devices', () => {
    const complete = icelandicOrdinaryWiringStatus(matchingRuntimeContent, completeReview);
    expect(complete.ready).toBe(true);
    expect(complete.blockers).toEqual([]);
    expect(complete.activeOption).toBe(ICELANDIC_ORDINARY_ACTIVATION);

    for (const device of ['mobileAccepted', 'ipadAccepted', 'desktopAccepted'] as const) {
      const incomplete = icelandicOrdinaryWiringStatus(matchingRuntimeContent, {
        ...completeReview,
        devices: { ...completeReview.devices, [device]: false },
      });
      expect(incomplete.ready).toBe(false);
      expect(incomplete.activeOption).toBeUndefined();
    }
  });

  it('requires every frozen ID and its exact reviewed answer in published vocabulary', () => {
    const [first, ...rest] = matchingRuntimeContent.entries;
    const unrelated = { ...first, entryId: 'is.unrelated' };
    for (const entries of [
      [first],
      [...rest, unrelated],
      [...rest, { ...first, acceptedAnswers: ['ANNAR'] }],
      [...rest, { ...first, acceptedAnswers: [...first.acceptedAnswers, 'ANNAR'] }],
      [...rest, { ...first, exerciseType: 'grammar-completion' }],
      [...rest, { ...first, reviewStatus: 'draft' }],
      [...rest, { ...first, language: 'sv' }],
      [first, ...rest, first],
    ]) {
      const result = icelandicOrdinaryWiringStatus({ ...matchingRuntimeContent, entries }, completeReview);
      expect(result.activeOption).toBeUndefined();
      expect(result.blockers).toEqual(['runtime-frozen-start-bank']);
    }

    const withLaterWords = icelandicOrdinaryWiringStatus({
      ...matchingRuntimeContent, entries: [unrelated, ...matchingRuntimeContent.entries],
    }, completeReview);
    expect(withLaterWords.activeOption).toBe(ICELANDIC_ORDINARY_ACTIVATION);
  });
});
