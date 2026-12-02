import { createElement, forwardRef } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
import type { ContentLanguage } from '@/content/validation';

vi.mock('@/content/runtime', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/content/runtime')>(),
  publishedWords: () => [],
}));
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('framer-motion', () => {
  const cache = new Map();
  return { AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    motion: new Proxy({}, { get: (_, tag: string) => {
      if (!cache.has(tag)) cache.set(tag, forwardRef<HTMLElement, Record<string, unknown>>((props, ref) => {
        const { initial, animate, exit, transition, whileHover, whileTap, children, ...rest } = props;
        return createElement(tag, { ...rest, ref, 'data-motion': JSON.stringify({ initial, animate, exit, transition, whileHover, whileTap }) }, children as React.ReactNode);
      })); return cache.get(tag);
    } }),
  };
});
let reduced = false;
let listeners = new Set<() => void>();
beforeEach(() => {
  reduced = false; listeners = new Set(); localStorage.setItem('blomkampen.audioIntroSeen', '1');
  vi.spyOn(window, 'matchMedia').mockImplementation(query => ({
    get matches() { return query.includes('prefers-reduced-motion') && reduced; }, media: query, onchange: null,
    addEventListener: (_: string, fn: () => void) => { if (query.includes('prefers-reduced-motion')) listeners.add(fn); },
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    addListener: () => {}, removeListener: () => {}, dispatchEvent: () => true,
  }) as unknown as MediaQueryList);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });
const motionOf = (element: Element) => JSON.parse(element.getAttribute('data-motion')!);
const dotsOf = (container: HTMLElement) => Array.from(container.querySelectorAll('[data-motion]')).filter(x => x.getAttribute('class')?.startsWith('w-2.5 h-2.5'));
const game = (language: ContentLanguage = 'en', maximum = 6) => <MemoryRouter><HangmanGame forcedLanguage={language} initialMaxWrongGuesses={maximum} customWords={[
  { word: language === 'ja' ? 'あいう' : language === 'ko' ? '가나다' : language === 'zh-Hans' ? '日月火' : 'SOL', hint: 'Test', category: 'Natur', difficulty: 'easy' },
]} /></MemoryRouter>;
const wrongGuesses = () => { for (const name of ['B', 'C', 'D', 'F']) fireEvent.click(screen.getByRole('button', { name })); };

describe('mistake counter accessibility and motion', () => {
  it.each([
    ['sv', 'Fel'], ['en', 'Wrong'], ['sr', 'Грешке'], ['de', 'Fehler'], ['es', 'Errores'], ['fr', 'Erreurs'],
    ['zh-Hans', '错误'], ['ja', 'まちがい'], ['ko', '틀린 횟수'], ['fi', 'Virheet'], ['nb', 'Feil'], ['da', 'FEJL'],
  ] as [ContentLanguage, string][])('names the actual counter in %s', (language, label) => {
    render(game(language));
    expect(screen.getByRole('img', { name: `${label}: 0 / 6` })).toHaveAttribute('lang', language);
  });

  it.each([false, true])('preserves four mistakes across both dot rows with reduced=%s', value => {
    reduced = value; const { container } = render(game()); wrongGuesses();
    const dots = dotsOf(container); expect(dots).toHaveLength(6);
    dots.forEach((dot, index) => {
      expect(motionOf(dot).animate).toEqual(value ? { scale: 1 } : index === 3 ? { scale: [1, 1.4, 1] } : {});
      expect(motionOf(dot).transition).toEqual({ duration: value ? 0 : 0.3 });
      expect(dot.classList.contains('bg-red-600')).toBe(index < 4);
      expect(dot.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(index < 4 ? 1 : 0);
    });
    const counter = screen.getByRole('img', { name: 'Wrong: 4 / 6' });
    if (value) { expect(motionOf(counter).initial).toBe(false); expect(motionOf(counter).transition).toEqual({ duration: 0 }); }
    fireEvent.click(screen.getByRole('button', { name: 'S' }));
    expect(counter).toHaveAccessibleName('Wrong: 4 / 6');
  });

  it('updates live motion without resetting the count, focus, or hidden answer', () => {
    const { container } = render(game()); wrongGuesses(); const original = dotsOf(container);
    const key = screen.getByRole('button', { name: 'A' }); key.focus();
    act(() => { reduced = true; listeners.forEach(fn => fn()); });
    expect(key).toHaveFocus(); expect(dotsOf(container)).toEqual(original);
    original.forEach(dot => expect(motionOf(dot).animate).toEqual({ scale: 1 }));
    expect(screen.getByRole('img', { name: 'Wrong: 4 / 6' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Word: hidden character, hidden character, hidden character' })).toBeInTheDocument();
    act(() => { reduced = false; listeners.forEach(fn => fn()); });
    expect(motionOf(original[3]).animate).toEqual({ scale: [1, 1.4, 1] });
  });

  it('uses an odd teacher-supplied limit with correct row state', () => {
    reduced = true; const { container } = render(game('en', 5)); wrongGuesses();
    const dots = dotsOf(container); expect(dots).toHaveLength(5);
    expect(screen.getByRole('img', { name: 'Wrong: 4 / 5' })).toBeInTheDocument();
    dots.forEach((dot, index) => {
      expect(motionOf(dot).animate).toEqual({ scale: 1 });
      expect(dot.classList.contains('bg-red-600')).toBe(index < 4);
      expect(dot.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(index < 4 ? 1 : 0);
    });
  });
});
