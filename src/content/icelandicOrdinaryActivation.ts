export const ICELANDIC_ORDINARY_ACTIVATION = {
  code: 'is',
  countryCode: 'IS',
  flag: '🇮🇸',
  name: 'Íslenska',
  swedishName: 'Isländska',
  label: 'isländska',
  locale: 'is-IS',
  alphabet: 'AÁBDÐEÉFGHIÍJKLMNOÓPRSTUÚVXYÝÞÆÖ',
  voiceTags: ['is-IS', 'is'],
} as const;

export type IcelandicRuntimeEntry = {
  entryId?: string;
  language?: string;
  exerciseType?: string;
  reviewStatus?: string;
  acceptedAnswers?: readonly string[];
};

type ActivationPackage = {
  languageVariants?: Record<string, { locale?: string; name?: string; alphabet?: string }>;
  entries?: readonly IcelandicRuntimeEntry[];
};

export function icelandicOrdinaryLanguageOption(
  content: ActivationPackage,
): typeof ICELANDIC_ORDINARY_ACTIVATION | undefined {
  const definition = content.languageVariants?.is;
  const hasPublishedVocabulary = content.entries?.some(
    entry =>
      entry.language === 'is' &&
      entry.exerciseType === 'vocabulary' &&
      entry.reviewStatus === 'published',
  );

  if (
    !definition ||
    definition.locale !== ICELANDIC_ORDINARY_ACTIVATION.locale ||
    definition.name !== ICELANDIC_ORDINARY_ACTIVATION.name ||
    definition.alphabet !== ICELANDIC_ORDINARY_ACTIVATION.alphabet ||
    !hasPublishedVocabulary
  ) {
    return undefined;
  }

  return ICELANDIC_ORDINARY_ACTIVATION;
}

