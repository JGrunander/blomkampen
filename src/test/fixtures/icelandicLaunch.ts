import {type ExerciseEntry} from '@/content/exercises';
import {ICELANDIC_ORDINARY_ACTIVATION as profile} from '@/content/icelandicOrdinaryActivation';
import {ICELANDIC_ORDINARY_START_BANK as startBank} from '@/content/icelandicOrdinaryStartBank';
import frozenWords from '@/content/icelandicOrdinaryStartBankWords.json';
import {type IcelandicOrdinaryWiringReview} from '@/content/icelandicOrdinaryWiring';


export const review: IcelandicOrdinaryWiringReview = {
  startBank: {
    selectionDigest: startBank.selectionDigest, selectedVocabulary: 424,
    independentlyAcceptedVocabulary: 424, directHintsAccepted: 424, vagueHintsAccepted: 424,
    acceptedAnswersAccepted: 424, voiceAndPronunciationAccepted: 424,
  },
  menus: {wordOptionAccepted: true, clueOptionAccepted: true},
  input: {alphabetAccepted: true, acceptedAnswersAccepted: true},
  clues: {
    icelandicWordsWithSwedishCluesAccepted: true, swedishWordsWithIcelandicCluesAccepted: true,
    directAndVagueAccepted: true,
  },
  speech: {voiceAndPronunciationAccepted: true},
  devices: {mobileAccepted: true, ipadAccepted: true, desktopAccepted: true},
};

export const icelandic = frozenWords.map(([entryId, word]): ExerciseEntry => ({
  entryId, conceptId: entryId, language: 'is', inputAlphabetId: 'is',
  displayWord: word, acceptedAnswers: [word], categoryIds: ['animals'], exerciseType: 'vocabulary',
  difficulty: 'hard', reviewStatus: 'published', hint: 'Bein vísbending', vagueHint: 'Óljós vísbending',
  hintTranslations: {sv: {hint: 'Direkt provledtråd', vagueHint: 'Vag provledtråd'}},
}));
export const swedishCat: ExerciseEntry = {
  ...icelandic[0], language: 'sv', inputAlphabetId: 'sv', entryId: 'legacy.sv.0000',
  displayWord: 'KATT', acceptedAnswers: ['KATT'], hint: 'Svensk ledtråd', hintTranslations: undefined,
};
export const levels = Object.fromEntries(frozenWords.map(([id, word], index) => [
  id, {word, level: index < 80 ? 'easy' : index < 236 ? 'medium' : 'hard'},
]));
export const bank = {languageVariants: {is: profile}, entries: [...icelandic, swedishCat]};
