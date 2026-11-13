import { useId } from 'react';
import type { ContentLanguage } from '@/content/validation';

const copy: Record<ContentLanguage, { correct: string; incorrect: string }> = {
  sv: { correct: 'Bokstaven finns i svaret.', incorrect: 'Bokstaven finns inte i svaret.' },
  en: { correct: 'This letter is in the answer.', incorrect: 'This letter is not in the answer.' },
  fi: { correct: 'Kirjain on vastauksessa.', incorrect: 'Kirjainta ei ole vastauksessa.' },
  nb: { correct: 'Bokstaven finnes i svaret.', incorrect: 'Bokstaven finnes ikke i svaret.' },
  da: { correct: 'Bogstavet er i svaret.', incorrect: 'Bogstavet er ikke i svaret.' },
  de: { correct: 'Dieser Buchstabe kommt in der Antwort vor.', incorrect: 'Dieser Buchstabe kommt in der Antwort nicht vor.' },
  es: { correct: 'Esta letra está en la respuesta.', incorrect: 'Esta letra no está en la respuesta.' },
  fr: { correct: 'Cette lettre est dans la réponse.', incorrect: 'Cette lettre n’est pas dans la réponse.' },
  sr: { correct: 'Ово слово је у одговору.', incorrect: 'Ово слово није у одговору.' },
  ja: { correct: 'この文字は答えに含まれています。', incorrect: 'この文字は答えに含まれていません。' },
  ko: { correct: '이 글자는 정답에 있어요.', incorrect: '이 글자는 정답에 없어요.' },
  'zh-Hans': { correct: '这个字在答案中。', incorrect: '这个字不在答案中。' },
};

/** Describe submitted guesses only; knowing an unguessed answer must never expose it. */
export function useGuessFeedback(language: string, guessed: Set<string>, correct: Set<string>) {
  const prefix = useId();
  const locale = Object.prototype.hasOwnProperty.call(copy, language) ? language as ContentLanguage : 'en';
  const correctId = `${prefix}-correct`;
  const incorrectId = `${prefix}-incorrect`;
  return {
    descriptionFor: (letter: string) => guessed.has(letter) ? correct.has(letter) ? correctId : incorrectId : undefined,
    descriptions: <>
      <span hidden id={correctId} lang={locale}>{copy[locale].correct}</span>
      <span hidden id={incorrectId} lang={locale}>{copy[locale].incorrect}</span>
    </>,
  };
}
