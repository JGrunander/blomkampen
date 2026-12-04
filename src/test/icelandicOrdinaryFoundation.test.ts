import {afterEach, describe, expect, it, vi} from 'vitest';
import {languageOptions} from '@/content/languages';
import {
  ICELANDIC_ORDINARY_ACTIVATION,
  icelandicOrdinaryLanguageOption,
} from '@/content/icelandicOrdinaryActivation';
import {isScriptGuess, normalizeLetter} from '@/utils/letterInput';
import {getBestVoice, getLangTag} from '@/utils/speechHelper';

const matchingDefinition = {
  locale: ICELANDIC_ORDINARY_ACTIVATION.locale,
  name: ICELANDIC_ORDINARY_ACTIVATION.name,
  alphabet: ICELANDIC_ORDINARY_ACTIVATION.alphabet,
};
const publishedEntry = {language: 'is', exerciseType: 'vocabulary', reviewStatus: 'published'};

afterEach(() => vi.unstubAllGlobals());

describe('Icelandic ordinary-game foundation', () => {
  it('keeps the existing menus closed and returns one identity only for matching published runtime content', () => {
    expect(languageOptions.some(option => option.code === ('is' as never))).toBe(false);
    expect(icelandicOrdinaryLanguageOption({})).toBeUndefined();
    expect(icelandicOrdinaryLanguageOption({
      languageVariants: {is: matchingDefinition},
      entries: [{...publishedEntry, reviewStatus: 'draft'}],
    })).toBeUndefined();
    expect(icelandicOrdinaryLanguageOption({
      languageVariants: {is: {...matchingDefinition, alphabet: matchingDefinition.alphabet.slice(1)}},
      entries: [publishedEntry],
    })).toBeUndefined();
    expect(icelandicOrdinaryLanguageOption({
      languageVariants: {is: matchingDefinition},
      entries: [publishedEntry],
    })).toBe(ICELANDIC_ORDINARY_ACTIVATION);
  });

  it('accepts exactly one normalized Icelandic keyboard letter and preserves the 32-key alphabet', () => {
    expect(Array.from(ICELANDIC_ORDINARY_ACTIVATION.alphabet)).toHaveLength(32);
    expect(new Set(ICELANDIC_ORDINARY_ACTIVATION.alphabet).size).toBe(32);
    for (const letter of ICELANDIC_ORDINARY_ACTIVATION.alphabet) {
      expect(isScriptGuess(letter.toLocaleLowerCase('is-IS'), 'is'), letter).toBe(true);
    }
    expect(normalizeLetter('a\u0301')).toBe('Á');
    expect(isScriptGuess('a\u0301', 'is')).toBe(true);
    expect(isScriptGuess('C', 'is')).toBe(false);
    expect(isScriptGuess('ÁR', 'is')).toBe(false);
  });

  it('uses is-IS speech and never falls back to another language', () => {
    const icelandic = {lang: 'is_IS', name: 'Icelandic', voiceURI: 'is', localService: true, default: false} as SpeechSynthesisVoice;
    const swedish = {lang: 'sv-SE', name: 'Swedish', voiceURI: 'sv', localService: true, default: false} as SpeechSynthesisVoice;
    vi.stubGlobal('speechSynthesis', {getVoices: () => [swedish, icelandic]});
    expect(getLangTag('is')).toBe('is-IS');
    expect(getBestVoice('is', 'Þetta er köttur.')).toBe(icelandic);
    vi.stubGlobal('speechSynthesis', {getVoices: () => [swedish]});
    expect(getBestVoice('is', 'Þetta er köttur.')).toBeNull();
  });
});
