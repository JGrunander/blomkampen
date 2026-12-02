import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import WordDisplay from '@/components/WordDisplay';
import HangmanGame from '@/components/HangmanGame';
import type { ContentLanguage } from '@/content/validation';

vi.mock('@/content/runtime', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/content/runtime')>(),
  publishedWords: () => [],
}));
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));
afterEach(() => { cleanup(); localStorage.clear(); });

describe('accessible word mask', () => {
  it.each([
    ['sv', 'Ord: S, dolt tecken, mellanslag, bindestreck, apostrof, avskiljare'],
    ['en', 'Word: S, hidden character, space, hyphen, apostrophe, separator'],
    ['fi', 'Sana: S, piilotettu merkki, välilyönti, yhdysmerkki, heittomerkki, erotin'],
    ['nb', 'Ord: S, skjult tegn, mellomrom, bindestrek, apostrof, skilletegn'],
    ['da', 'Ord: S, skjult tegn, mellemrum, bindestreg, apostrof, skilletegn'],
    ['de', 'Wort: S, verdecktes Zeichen, Leerzeichen, Bindestrich, Apostroph, Trennzeichen'],
    ['es', 'Palabra: S, carácter oculto, espacio, guion, apóstrofo, separador'],
    ['fr', 'Mot: S, caractère caché, espace, trait d’union, apostrophe, séparateur'],
    ['sr', 'Реч: S, скривени знак, размак, цртица, апостроф, раздвајач'],
    ['ja', '言葉: S, 隠れた文字, 空白, ハイフン, アポストロフィ, 区切り'],
    ['ko', '단어: S, 숨겨진 글자, 공백, 붙임표, 아포스트로피, 구분 기호'],
    ['zh-Hans', '词语: S, 隐藏的字, 空格, 连字符, 撇号, 分隔符'],
  ] as [ContentLanguage, string][])('localizes the same visible positions in %s', (language, label) => {
    render(<WordDisplay language={language} word="SX -'・" guessedLetters={new Set(['S'])} gameOver={false} />);
    expect(screen.getByRole('img', { name: label })).toHaveAttribute('lang', language);
  });

  it.each([
    ['ja', 'が・く', 'が', '言葉: が, 区切り, 隠れた文字'],
    ['ko', '가나', '가', '단어: 가, 숨겨진 글자'],
    ['zh-Hans', '日月', '日', '词语: 日, 隐藏的字'],
    ['sr', 'ША', 'Ш', 'Реч: Ш, скривени знак'],
  ] as [ContentLanguage, string, string, string][])('preserves exact revealed script characters in %s', (language, word, guess, label) => {
    render(<WordDisplay language={language} word={word} guessedLetters={new Set([guess])} gameOver={false} />);
    expect(screen.getByRole('img')).toHaveAccessibleName(label);
  });

  it('exposes each hidden position without exposing its answer', () => {
    const { container, rerender } = render(<WordDisplay word="SOL" guessedLetters={new Set()} gameOver={false} />);
    expect(screen.getByRole('img', { name: 'Ord: dolt tecken, dolt tecken, dolt tecken' })).toBeInTheDocument();
    expect(container.textContent).toBe('???');
    expect(container.querySelectorAll('span[aria-hidden="true"]')).toHaveLength(3);
    rerender(<WordDisplay word="SOL" guessedLetters={new Set(['S', 'B'])} gameOver={false} />);
    expect(screen.getByRole('img', { name: 'Ord: S, dolt tecken, dolt tecken' })).toBeInTheDocument();
    expect(container.textContent).toBe('S??');
    expect(container.querySelectorAll('span[aria-hidden="true"]')).toHaveLength(2);
    rerender(<WordDisplay word="SOL" guessedLetters={new Set(['S'])} gameOver />);
    expect(screen.getByRole('img', { name: 'Ord: S, O, L' })).toBeInTheDocument();
  });

  it('describes visible separators, preserves NFC accents and never conflates French E and É', () => {
    const { rerender } = render(<WordDisplay word={"E\u0301 E-'’・"} guessedLetters={new Set(['E'])} gameOver={false} />);
    expect(screen.getByRole('img')).toHaveAccessibleName('Ord: dolt tecken, mellanslag, E, bindestreck, apostrof, apostrof, avskiljare');
    rerender(<WordDisplay word={"E\u0301 E-'’・"} guessedLetters={new Set(['É'])} gameOver={false} />);
    expect(screen.getByRole('img')).toHaveAccessibleName('Ord: É, mellanslag, dolt tecken, bindestreck, apostrof, apostrof, avskiljare');
  });

  it('clears the old description and preserves the long-answer layout on a new round', () => {
    const { container, rerender } = render(<WordDisplay keepTogether word="SOL" guessedLetters={new Set(['S', 'O', 'L'])} gameOver />);
    rerender(<WordDisplay keepTogether word="MÅNSKEN" guessedLetters={new Set()} gameOver={false} />);
    expect(screen.getByRole('img')).toHaveAccessibleName(`Ord: ${Array(7).fill('dolt tecken').join(', ')}`);
    expect(container.querySelector('.answer-fit-container')).toHaveStyle('--answer-length: 7');
    expect(container.textContent).toBe('???????');
    expect(container.querySelectorAll('span[aria-hidden="true"]')).toHaveLength(7);
    expect(container.querySelectorAll('[aria-live]')).toHaveLength(0);
  });

  it('does not create an unnamed image for an empty answer', () => {
    render(<WordDisplay word="" guessedLetters={new Set()} gameOver={false} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it.each(['sv', 'en'] as const)('follows visible right/wrong guesses in the actual %s game', language => {
    localStorage.setItem('blomkampen.audioIntroSeen', '1');
    render(<MemoryRouter><HangmanGame forcedLanguage={language} forcedHintLanguage={language === 'sv' ? 'en' : 'sv'} customWords={[
      { word: 'SOL', hint: 'En stjärna.', category: 'Natur', difficulty: 'easy' },
    ]} /></MemoryRouter>);
    const prefix = language === 'sv' ? 'Ord' : 'Word';
    const hidden = language === 'sv' ? 'dolt tecken' : 'hidden character';
    expect(screen.getByRole('img', { name: `${prefix}: ${hidden}, ${hidden}, ${hidden}` })).toHaveAttribute('lang', language);
    fireEvent.click(screen.getByRole('button', { name: 'S' }));
    expect(screen.getByRole('img', { name: `${prefix}: S, ${hidden}, ${hidden}` })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'B' }));
    expect(screen.getByRole('img', { name: `${prefix}: S, ${hidden}, ${hidden}` })).toBeInTheDocument();
  });
});
