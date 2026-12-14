import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HangmanGame from '@/components/HangmanGame';
import BeginnerSoundPlay from '@/pages/BeginnerSoundPlay';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/content/runtime', () => ({ publishedCatalog: { categories: [], entries: [], languageVariants: { sv: { locale: 'sv-SE' }, en: { locale: 'en-GB' } } }, publishedWords: () => [{ word: 'SOL', hint: 'En stjärna.', category: 'Natur', difficulty: 'easy' }, { word: 'HUS', hint: 'Här bor man.', category: 'Natur', difficulty: 'easy' }] }));
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));
vi.mock('@/utils/speechHelper', () => ({ speakText: vi.fn(async () => 'spoken'), cancelSpeech: vi.fn() }));
vi.mock('@/utils/bornholmslekSuccessTone', () => ({ playBornholmslekSuccessTone: vi.fn(), stopBornholmslekSuccessTone: vi.fn() }));
vi.mock('@/components/WordDisplay', () => ({ default: ({ word, guessedLetters, revealedPositions }: { word: string; guessedLetters: Set<string>; revealedPositions?: ReadonlySet<number> }) =>
  <output data-testid="round" data-word={word}>{revealedPositions ? [...word].filter((_, index) => revealedPositions.has(index)).join('') : [...guessedLetters].sort().join('')}</output> }));
vi.mock('@/components/FlowerDisplay', () => ({ default: ({ wrongGuesses }: { wrongGuesses: number }) =>
  <output data-testid="errors">{wrongGuesses}</output>, getFlowerColors: () => ['red'] }));
vi.mock('@/components/GameStatus', () => ({ default: ({ gameWon, gameLost, onNewGame }: { gameWon: boolean; gameLost: boolean; onNewGame: () => void }) =>
  <><output data-testid="outcome">{String(gameWon)}:{String(gameLost)}</output><button onClick={onNewGame}>Fortsätt efter resultat</button></> }));
vi.mock('@/components/LanguageSelector', () => ({ default: ({ onLanguageChange }: { onLanguageChange: (language: string) => void }) =>
  <button onClick={() => onLanguageChange('en')}>Byt språk</button> }));

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.setItem('blomkampen.audioIntroSeen', '1');
  window.history.replaceState({}, '', '/?preview=1');
});
afterEach(() => { cleanup(); vi.clearAllTimers(); vi.useRealTimers(); localStorage.clear(); });
const mainWords = [
  { word: 'SOL', hint: 'En stjärna.', category: 'Natur', difficulty: 'easy' as const },
  { word: 'HUS', hint: 'Här bor man.', category: 'Natur', difficulty: 'easy' as const },
];
const word = () => screen.getByTestId('round').getAttribute('data-word')!;
const press = (key: string) => fireEvent.keyDown(window, { key });
const next = () => fireEvent.click(screen.getByRole('button', { name: 'Nytt ord' }));
const undo = () => fireEvent.click(screen.getByRole('button', { name: 'Ångra' }));

describe.each(['main', 'beginner'] as const)('%s New word undo', mode => {
  function mount() {
    return mode === 'main'
      ? render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={mainWords} /></MemoryRouter>)
      : render(<BeginnerSoundPlay language="sv" />);
  }
  it('starts immediately and restores the exact old word, guesses and mistakes within 2 seconds', () => {
    mount();
    const old = word();
    press(mode === 'beginner' ? old[1] : old[0]);
    // Use a genuinely visible beginner distractor; main accepts all alphabet keys.
    const wrongKey = mode === 'beginner'
      ? screen.getAllByRole('button', { name: /^[A-ZÅÄÖ]$/u }).map(button => button.getAttribute('aria-label')!)
        .find(letter => !old.includes(letter))!
      : 'Z';
    const distractor = () => screen.getByRole('button', { name: wrongKey, exact: true });
    press(wrongKey);
    const letters = screen.getByTestId('round').textContent;
    const errors = screen.getByTestId('errors').textContent;
    expect(errors).toBe(mode === 'beginner' ? '0' : '1');
    if (mode === 'beginner') expect(distractor()).toBeDisabled();
    next();
    expect(word()).not.toBe(old);
    expect(screen.getByTestId('round').textContent).toBe(mode === 'beginner' ? word()[0] : '');
    act(() => vi.advanceTimersByTime(1999));
    undo();
    expect(word()).toBe(old);
    expect(screen.getByTestId('round').textContent).toBe(letters);
    expect(screen.getByTestId('errors').textContent).toBe(errors);
    expect(screen.getByRole('button', { name: 'Nytt ord' })).toBeInTheDocument();
    if (mode === 'beginner') {
      expect(distractor()).toBeDisabled();
      press('Backspace');
      expect(distractor()).toBeEnabled();
      expect(screen.getByTestId('round').textContent).toContain(old[1]);
      expect(screen.getByTestId('errors').textContent).toBe('0');
      press(wrongKey);
      expect(distractor()).toBeDisabled();
      expect(screen.getByTestId('errors').textContent).toBe('0');
    }
  });
  it('hides the separate undo button at exactly 3 seconds while New word remains available', () => {
    mount();
    const newWord = screen.getByRole('button', { name: 'Nytt ord' });
    next();
    const second = word();
    expect(screen.getByRole('button', { name: 'Nytt ord' })).toBe(newWord);
    expect(screen.getByRole('button', { name: 'Ångra' })).not.toBe(newWord);
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByRole('button', { name: 'Ångra' })).not.toBeInTheDocument();
    next(); expect(word()).not.toBe(second);
  });
  it('can undo another accidental change after an undo without using an older snapshot', () => {
    mount(); const old = word(); next(); undo();
    press(mode === 'beginner' ? old[1] : old[0]); next(); undo();
    expect(word()).toBe(old);
    expect(screen.getByTestId('round')).toHaveTextContent(mode === 'beginner' ? old[1] : old[0]);
  });
});

it('clears main undo when changing language and when advancing from the result action', () => {
  render(<MemoryRouter><HangmanGame forcedLanguage="sv" /></MemoryRouter>);
  next(); fireEvent.click(screen.getByRole('button', { name: 'Byt språk' }));
  expect(screen.queryByRole('button', { name: /Ångra/ })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'New word' }));
  fireEvent.click(screen.getByRole('button', { name: 'Fortsätt efter resultat' }));
  expect(screen.queryByRole('button', { name: /Undo/ })).not.toBeInTheDocument();
});

it('clears beginner undo on a language switch and cannot restore a Swedish round in another language', () => {
  const { rerender } = render(<BeginnerSoundPlay language="sv" />);
  next(); rerender(<BeginnerSoundPlay language="en" />);
  expect(screen.queryByRole('button', { name: 'Ångra' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
  expect(word()).toMatch(/^[A-Z]{3}$/);
  expect(screen.getByTestId('round').textContent).toBe(word()[0]);
  rerender(<BeginnerSoundPlay language="sv" />);
  expect(screen.queryByRole('button', { name: 'Ångra' })).toBeNull();
  expect(screen.getByTestId('round').textContent).toBe(word()[0]);
});

it('never renders a Swedish accented answer with the new language alphabet', () => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.99999);
  try {
    const { rerender } = render(<BeginnerSoundPlay language="sv" muted />);
    // The unshuffled Swedish editorial bank starts with ten plain-letter words.
    for (let i=0; i<10; i++) next();
    expect(word()).toBe('TÅG');
    expect(screen.getByRole('button', { name: 'Ångra' })).toBeInTheDocument();
    rerender(<BeginnerSoundPlay language="en" muted />);
    expect(word()).toBe('SUN');
    expect(screen.getByTestId('round')).toHaveTextContent(/^S$/);
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
    rerender(<BeginnerSoundPlay language="fi" muted />);
    expect(screen.getByRole('status')).toHaveTextContent('granskas fortfarande');
    expect(screen.queryByTestId('round')).toBeNull();
    expect(screen.queryByRole('button', { name: /Ångra/ })).toBeNull();
    rerender(<BeginnerSoundPlay language="sv" muted />);
    expect(word()).toBe('SOL');
    expect(screen.getByTestId('round')).toHaveTextContent(/^S$/);
    expect(screen.queryByRole('button', { name: /Ångra/ })).toBeNull();
  } finally { random.mockRestore(); }
}, 15000);
