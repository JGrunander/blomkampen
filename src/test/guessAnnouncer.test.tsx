import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import GuessAnnouncer from '@/components/GuessAnnouncer';

const view = (letters: string, wrong = 0, extra = {}) =>
  <GuessAnnouncer word="GUL SOL" guessed={new Set(letters)} wrong={wrong} maxWrong={6} over={false} uiLanguage="sv" {...extra} />;

it('says if the letter was right and how far the word has come', () => {
  const { rerender } = render(view(''));
  expect(document.querySelector('[data-guess-announcer]')).toHaveTextContent('');
  rerender(view('L'));
  expect(document.querySelector('[data-guess-announcer]')).toHaveTextContent('L finns i ordet. 2 av 6 bokstäver är klara.');
  rerender(view('LK', 1));
  expect(document.querySelector('[data-guess-announcer]')).toHaveTextContent('K finns inte i ordet. 1 fel av 6.');
  rerender(view('LKX', 2, { maxWrong: undefined, uiLanguage: 'en' }));
  expect(document.querySelector('[data-guess-announcer]')).toHaveTextContent(/^X is not in the word\.$/);
  rerender(view('', 0, { word: 'HUND' }));
  expect(document.querySelector('[data-guess-announcer]')).toHaveTextContent('');
});
