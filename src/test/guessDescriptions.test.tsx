import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Keyboard from '@/components/Keyboard';
import ScriptKeyboard from '@/components/ScriptKeyboard';
import HangmanGame from '@/components/HangmanGame';
import { MemoryRouter } from 'react-router-dom';

vi.mock('@/content/runtime', async importOriginal => ({
  ...(await importOriginal<typeof import('@/content/runtime')>()),
  publishedWords: (language: string) => [{
    word: language === 'ko' ? '가나다' : '日月火', hint: 'Test', category: 'Natur', difficulty: 'easy',
  }],
}));
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));
afterEach(() => { cleanup(); localStorage.clear(); });
const locales = [
  ['sv', 'A', 'B', 'C', 'Bokstaven finns i svaret.', 'Bokstaven finns inte i svaret.'],
  ['en', 'A', 'B', 'C', 'This letter is in the answer.', 'This letter is not in the answer.'],
  ['fi', 'A', 'B', 'C', 'Kirjain on vastauksessa.', 'Kirjainta ei ole vastauksessa.'],
  ['nb', 'A', 'B', 'C', 'Bokstaven finnes i svaret.', 'Bokstaven finnes ikke i svaret.'],
  ['da', 'A', 'B', 'C', 'Bogstavet er i svaret.', 'Bogstavet er ikke i svaret.'],
  ['de', 'A', 'B', 'C', 'Dieser Buchstabe kommt in der Antwort vor.', 'Dieser Buchstabe kommt in der Antwort nicht vor.'],
  ['es', 'A', 'B', 'C', 'Esta letra está en la respuesta.', 'Esta letra no está en la respuesta.'],
  ['fr', 'A', 'B', 'C', 'Cette lettre est dans la réponse.', 'Cette lettre n’est pas dans la réponse.'],
  ['sr', 'А', 'Б', 'В', 'Ово слово је у одговору.', 'Ово слово није у одговору.'],
  ['ja', 'あ', 'い', 'う', 'この文字は答えに含まれています。', 'この文字は答えに含まれていません。'],
  ['ko', '가', '나', '다', '이 글자는 정답에 있어요.', '이 글자는 정답에 없어요.'],
  ['zh-Hans', '日', '月', '火', '这个字在答案中。', '这个字不在答案中。'],
] as const;
const base = { disabled: false, letterSize: 1 as const, rowCount: 3 as const, onRowCountChange: vi.fn(), userSetRowCount: true, onGuess: vi.fn() };

describe('guess feedback beyond color', () => {
  it.each(locales)('describes only submitted guesses in %s', (language, correct, wrong, untouched, good, bad) => {
    render(<Keyboard {...base} language={language} guessedLetters={new Set([correct, wrong])} correctLetters={new Set([correct])} />);
    const hit = screen.getByRole('button', { name: correct });
    expect(hit).toHaveAccessibleDescription(good);
    expect(screen.getByRole('button', { name: wrong })).toHaveAccessibleDescription(bad);
    expect(screen.getByRole('button', { name: untouched })).not.toHaveAttribute('aria-describedby');
    const description = document.getElementById(hit.getAttribute('aria-describedby')!)!;
    expect(description).toHaveAttribute('lang', language);
    expect(description).toHaveAttribute('hidden');
  });

  it('does not expose membership before the letter is guessed', () => {
    render(<Keyboard {...base} language="sv" guessedLetters={new Set()} correctLetters={new Set(['A', 'B', 'C'])} />);
    for (const name of ['A', 'B', 'C']) expect(screen.getByRole('button', { name })).not.toHaveAttribute('aria-describedby');
  });

  it('clears old feedback for a new round', () => {
    const { rerender } = render(<Keyboard {...base} language="sv" guessedLetters={new Set(['A'])} correctLetters={new Set(['A'])} />);
    expect(screen.getByRole('button', { name: 'A' })).toHaveAccessibleDescription(locales[0][4]);
    rerender(<Keyboard {...base} language="sv" guessedLetters={new Set()} correctLetters={new Set()} />);
    expect(screen.getByRole('button', { name: 'A' })).not.toHaveAttribute('aria-describedby');
  });

  it('keeps separate descriptor IDs for simultaneous keyboards', () => {
    const one = render(<Keyboard {...base} language="sv" guessedLetters={new Set(['A'])} correctLetters={new Set(['A'])} />);
    const two = render(<Keyboard {...base} language="en" guessedLetters={new Set(['A'])} correctLetters={new Set()} />);
    const first = within(one.container).getByRole('button', { name: 'A' });
    const second = within(two.container).getByRole('button', { name: 'A' });
    expect(first.getAttribute('aria-describedby')).not.toBe(second.getAttribute('aria-describedby'));
    expect(first).toHaveAccessibleDescription(locales[0][4]); expect(second).toHaveAccessibleDescription(locales[1][5]);
  });

  it('describes exact French accent choices independently of their base key', () => {
    render(<Keyboard {...base} language="fr" guessedLetters={new Set(['É', 'È'])} correctLetters={new Set(['É'])} />);
    fireEvent.click(screen.getByRole('button', { name: /ABCD/ }));
    const e = screen.getByRole('button', { name: 'E' });
    fireEvent.keyDown(e, { key: 'ArrowDown' });
    expect(screen.getByRole('button', { name: 'É' })).toHaveAccessibleDescription(locales[7][4]);
    expect(screen.getByRole('button', { name: 'È' })).toHaveAccessibleDescription(locales[7][5]);
    expect(e).not.toHaveAttribute('aria-describedby');
  });

  it('does not treat Korean composition keys as submitted syllables', () => {
    render(<ScriptKeyboard language="ko" letters={['가']} guessedLetters={new Set(['가'])} correctLetters={new Set(['가'])} onGuess={vi.fn()} disabled={false} letterSize={1} />);
    expect(screen.getByRole('button', { name: 'ㄱ' })).not.toHaveAttribute('aria-describedby');
  });

  it('describes exact Japanese variants without judging the composition base', () => {
    render(<ScriptKeyboard language="ja" letters={['が', 'か']} guessedLetters={new Set(['が'])} correctLetters={new Set(['が'])} onGuess={vi.fn()} disabled={false} letterSize={1} />);
    fireEvent.click(screen.getByRole('button', { name: 'か · が' }));
    expect(screen.getByRole('button', { name: 'が' })).toHaveAccessibleDescription(locales[9][4]);
    expect(screen.getByRole('button', { name: 'か' })).not.toHaveAttribute('aria-describedby');
  });

  it('describes previously submitted Chinese candidates without changing selection', () => {
    render(<ScriptKeyboard language="zh-Hans" letters={['日']} guessedLetters={new Set(['日'])} correctLetters={new Set(['日'])} onGuess={vi.fn()} disabled={false} letterSize={1} />);
    fireEvent.click(screen.getByRole('button', { name: 'r' }));
    const candidate = screen.getByRole('button', { name: '日' });
    expect(candidate).toHaveAccessibleDescription(locales[11][4]);
    expect(candidate).toBeDisabled(); expect(candidate).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'r' })).not.toHaveAttribute('aria-describedby');
  });

  it.each([locales[0], locales[1]])('follows right and wrong guesses in the actual %s game', (language, _a, _b, _c, good, bad) => {
    localStorage.setItem('blomkampen.audioIntroSeen', '1');
    render(<MemoryRouter><HangmanGame forcedLanguage={language} customWords={[
      { word: 'SOL', hint: 'En stjärna.', category: 'Natur', difficulty: 'easy' },
    ]} /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'S' }));
    expect(screen.getByRole('button', { name: 'S' })).toHaveAccessibleDescription(good);
    fireEvent.click(screen.getByRole('button', { name: 'B' }));
    expect(screen.getByRole('button', { name: 'B' })).toHaveAccessibleDescription(bad);
    expect(screen.getByRole('button', { name: 'O' })).not.toHaveAttribute('aria-describedby');
  });
});
