import { describe, expect, it } from 'vitest';
import { languageOptions, plannedLanguageOptions } from '@/content/languages';
import {
  ICELANDIC_ORDINARY_ACTIVATION,
  icelandicOrdinaryLanguageOption,
} from '@/content/icelandicOrdinaryActivation';

describe('Icelandic ordinary-language activation contract', () => {
  it('keeps Icelandic hidden until an approved runtime bank exists', () => {
    expect(languageOptions.some(option => option.code === ('is' as never))).toBe(false);
    expect(plannedLanguageOptions).toContainEqual(ICELANDIC_ORDINARY_ACTIVATION);
    expect(icelandicOrdinaryLanguageOption({})).toBeUndefined();
    expect(icelandicOrdinaryLanguageOption({
      languageVariants: {
        is: {
          locale: 'is-IS',
          name: 'Íslenska',
          alphabet: ICELANDIC_ORDINARY_ACTIVATION.alphabet,
        },
      },
      entries: [{ language: 'is', exerciseType: 'vocabulary', reviewStatus: 'draft' }],
    })).toBeUndefined();
  });

  it('returns one shared flag and name only for published Icelandic vocabulary', () => {
    const option = icelandicOrdinaryLanguageOption({
      languageVariants: {
        is: {
          locale: 'is-IS',
          name: 'Íslenska',
          alphabet: ICELANDIC_ORDINARY_ACTIVATION.alphabet,
        },
      },
      entries: [{ language: 'is', exerciseType: 'vocabulary', reviewStatus: 'published' }],
    });

    expect(option).toMatchObject({
      code: 'is',
      countryCode: 'IS',
      flag: '🇮🇸',
      name: 'Íslenska',
      swedishName: 'Isländska',
      locale: 'is-IS',
      voiceTags: ['is-IS', 'is'],
    });
    expect(Array.from(option!.alphabet)).toHaveLength(32);
  });
});

