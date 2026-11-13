import { createElement, forwardRef } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Keyboard from '@/components/Keyboard';
import WordDisplay from '@/components/WordDisplay';

const preference = vi.hoisted(() => ({ reduced: true }));
vi.mock('@/hooks/useSystemReducedMotion', () => ({ useSystemReducedMotion: () => preference.reduced }));
vi.mock('@/components/CharacterInput', () => ({ default: () => null }));
vi.mock('@/components/GeographyChoiceIcon', () => ({ default: () => null }));
vi.mock('framer-motion', () => {
  const cache = new Map();
  return { useReducedMotion: () => preference.reduced, motion: new Proxy({}, { get: (_, tag: string) => {
    if (!cache.has(tag)) cache.set(tag, forwardRef<HTMLElement, Record<string, unknown>>((props, ref) => {
      const { initial, animate, transition, whileHover, whileTap, children, ...rest } = props;
      return createElement(tag, { ...rest, ref, 'data-motion': JSON.stringify({ initial, animate, transition, whileHover, whileTap }) }, children as React.ReactNode);
    }));
    return cache.get(tag);
  } }) };
});
beforeEach(() => { preference.reduced = true; });
afterEach(cleanup);
const motion = (node: Element) => JSON.parse(node.getAttribute('data-motion') ?? '{}');
const props = { language: 'sv' as const, rowCount: 3 as const, letterSize: 1 as const, userSetRowCount: true,
  onRowCountChange: vi.fn(), disabled: false, guessedLetters: new Set<string>(), correctLetters: new Set<string>(), blinkToggle: true };

describe('ordinary letter and keyboard motion', () => {
  it('removes entry, hover and tap motion from the letter buttons', () => {
    render(<Keyboard {...props} onGuess={vi.fn()} />);
    const letter = screen.getByRole('button', { name: 'A' });
    const data = motion(letter);
    expect(data.initial).toBe(false); expect(data.transition.duration).toBe(0);
    expect(data.whileHover).toBeUndefined(); expect(data.whileTap).toBeUndefined();
    expect(letter.className).not.toMatch(/(?:hover|active):scale/);
  });

  it('keeps a static highlighted layout switch without the CSS glow loop', () => {
    render(<Keyboard {...props} onGuess={vi.fn()} />);
    const toggle = screen.getByRole('button', { name: /ABCD/ });
    expect(toggle.className).not.toContain('animate-');
    expect(toggle.style.boxShadow).not.toBe('');
  });

  it('keeps ordinary letter guessing usable', () => {
    const guess = vi.fn(); render(<Keyboard {...props} onGuess={guess} />);
    fireEvent.click(screen.getByRole('button', { name: 'A' }));
    expect(guess).toHaveBeenCalledExactlyOnceWith('A');
  });

  it('restores normal keyboard motion when the preference is off', () => {
    preference.reduced = false;
    render(<Keyboard {...props} onGuess={vi.fn()} />);
    const letter = screen.getByRole('button', { name: 'A' });
    expect(motion(letter).initial.scale).toBe(0.5);
    expect(motion(letter).whileTap.scale).toBe(0.9);
    expect(screen.getByRole('button', { name: /ABCD/ }).className).toContain('animate-');
  });

  it('reveals only guessed letters, without bouncing or moving the word', () => {
    const { container, rerender } = render(<WordDisplay word="SOL" guessedLetters={new Set(['S'])} gameOver={false} />);
    expect(screen.getByText('S')).toBeInTheDocument();
    expect(screen.queryByText('O')).not.toBeInTheDocument();
    expect([...container.querySelectorAll('[data-motion]')].every(node => motion(node).initial === false && motion(node).transition.duration === 0)).toBe(true);
    rerender(<WordDisplay word="SOL" guessedLetters={new Set(['S'])} gameOver />);
    expect(screen.getByText('O')).toBeInTheDocument(); expect(screen.getByText('L')).toBeInTheDocument();
  });

  it('restores letter reveal animation when motion is allowed', () => {
    preference.reduced = false;
    const { container } = render(<WordDisplay word="S" guessedLetters={new Set(['S'])} gameOver={false} />);
    expect(motion(container.querySelector('span')!).initial).toEqual({ scale: 0 });
  });
});
