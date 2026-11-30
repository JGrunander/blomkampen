import {
  ICELANDIC_ORDINARY_ACTIVATION,
  icelandicOrdinaryLanguageOption,
} from './icelandicOrdinaryActivation';
import {
  hasFrozenIcelandicStartBank,
  isIcelandicStartBankPublicationReady,
  type IcelandicStartBankPublicationReview,
} from './icelandicOrdinaryStartBank';

export const ICELANDIC_ORDINARY_WIRING = {
  language: ICELANDIC_ORDINARY_ACTIVATION.code,
  menus: {
    word: {
      label: 'Ord på',
      name: ICELANDIC_ORDINARY_ACTIVATION.name,
      countryCode: ICELANDIC_ORDINARY_ACTIVATION.countryCode,
      flag: ICELANDIC_ORDINARY_ACTIVATION.flag,
    },
    clue: {
      label: 'Ledtrådar på',
      name: ICELANDIC_ORDINARY_ACTIVATION.name,
      countryCode: ICELANDIC_ORDINARY_ACTIVATION.countryCode,
      flag: ICELANDIC_ORDINARY_ACTIVATION.flag,
    },
  },
  input: {
    alphabet: ICELANDIC_ORDINARY_ACTIVATION.alphabet,
    alphabeticalKeys: Array.from(ICELANDIC_ORDINARY_ACTIVATION.alphabet),
    normalization: 'NFC-uppercase',
    qwertyLayoutStatus: 'pending-native-and-device-review',
  },
  speech: {
    locale: ICELANDIC_ORDINARY_ACTIVATION.locale,
    voiceTags: ICELANDIC_ORDINARY_ACTIVATION.voiceTags,
  },
} as const;

export type IcelandicOrdinaryWiringReview = {
  startBank: IcelandicStartBankPublicationReview;
  menus: {
    wordOptionAccepted: boolean;
    clueOptionAccepted: boolean;
  };
  input: {
    alphabetAccepted: boolean;
    acceptedAnswersAccepted: boolean;
  };
  clues: {
    icelandicWordsWithSwedishCluesAccepted: boolean;
    swedishWordsWithIcelandicCluesAccepted: boolean;
    directAndVagueAccepted: boolean;
  };
  speech: {
    voiceAndPronunciationAccepted: boolean;
  };
  devices: {
    mobileAccepted: boolean;
    ipadAccepted: boolean;
    desktopAccepted: boolean;
  };
};

export type IcelandicOrdinaryWiringBlocker =
  | 'start-bank-review'
  | 'runtime-language-and-published-vocabulary'
  | 'runtime-frozen-start-bank'
  | 'word-menu'
  | 'clue-menu'
  | 'alphabet'
  | 'accepted-answers'
  | 'icelandic-words-swedish-clues'
  | 'swedish-words-icelandic-clues'
  | 'direct-and-vague-clues'
  | 'voice-and-pronunciation'
  | 'mobile'
  | 'ipad'
  | 'desktop';

type ActivationContent = Parameters<typeof icelandicOrdinaryLanguageOption>[0];

/**
 * Prepares one shared Icelandic runtime profile without making it visible.
 * The active option is returned only when the frozen bank, both directions,
 * input, speech and all three device classes have explicit acceptance.
 */
export function icelandicOrdinaryWiringStatus(
  content: ActivationContent,
  review: IcelandicOrdinaryWiringReview,
): {
  planned: typeof ICELANDIC_ORDINARY_WIRING;
  activeOption: typeof ICELANDIC_ORDINARY_ACTIVATION | undefined;
  blockers: IcelandicOrdinaryWiringBlocker[];
  ready: boolean;
} {
  const runtimeOption = icelandicOrdinaryLanguageOption(content);
  const blockers: IcelandicOrdinaryWiringBlocker[] = [];

  if (!isIcelandicStartBankPublicationReady(review.startBank)) blockers.push('start-bank-review');
  if (!runtimeOption) blockers.push('runtime-language-and-published-vocabulary');
  else if (!hasFrozenIcelandicStartBank(content.entries ?? [])) blockers.push('runtime-frozen-start-bank');
  if (!review.menus.wordOptionAccepted) blockers.push('word-menu');
  if (!review.menus.clueOptionAccepted) blockers.push('clue-menu');
  if (!review.input.alphabetAccepted) blockers.push('alphabet');
  if (!review.input.acceptedAnswersAccepted) blockers.push('accepted-answers');
  if (!review.clues.icelandicWordsWithSwedishCluesAccepted) blockers.push('icelandic-words-swedish-clues');
  if (!review.clues.swedishWordsWithIcelandicCluesAccepted) blockers.push('swedish-words-icelandic-clues');
  if (!review.clues.directAndVagueAccepted) blockers.push('direct-and-vague-clues');
  if (!review.speech.voiceAndPronunciationAccepted) blockers.push('voice-and-pronunciation');
  if (!review.devices.mobileAccepted) blockers.push('mobile');
  if (!review.devices.ipadAccepted) blockers.push('ipad');
  if (!review.devices.desktopAccepted) blockers.push('desktop');

  const ready = blockers.length === 0;
  return {
    planned: ICELANDIC_ORDINARY_WIRING,
    activeOption: ready ? runtimeOption : undefined,
    blockers,
    ready,
  };
}
