import { createElement, forwardRef } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Confetti from '@/components/Confetti';
import TitleFlower from '@/components/TitleFlower';
import FlowerDisplay from '@/components/FlowerDisplay';
import GameStatus from '@/components/GameStatus';

const preference = vi.hoisted(() => ({ reduced: true }));
vi.mock('@/hooks/useSystemReducedMotion', () => ({ useSystemReducedMotion: () => preference.reduced }));
vi.mock('framer-motion', () => {
  const cache = new Map();
  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    motion: new Proxy({}, { get: (_, tag: string) => {
      if (!cache.has(tag)) cache.set(tag, forwardRef<HTMLElement, Record<string, unknown>>((props, ref) => {
        const { initial, animate, exit, transition, children, ...rest } = props;
        return createElement(tag, { ...rest, ref, 'data-motion': JSON.stringify({ initial, animate, exit, transition }) }, children as React.ReactNode);
      }));
      return cache.get(tag);
    } }),
  };
});
vi.mock('@/hooks/useGameSounds', () => ({ useGameSounds: () => ({ playWinSound: vi.fn(), playLoseSound: vi.fn(), resetSoundState: vi.fn() }) }));
vi.mock('@/utils/speechHelper', () => ({ speakText: vi.fn(() => Promise.resolve()), cancelSpeech: vi.fn() }));
beforeEach(() => { preference.reduced = true; });
afterEach(cleanup);
const motionOf = (node: Element) => JSON.parse(node.getAttribute('data-motion') ?? '{}');
const hasKeyframes = (value: unknown): boolean => Array.isArray(value) || (!!value && typeof value === 'object' && Object.values(value).some(hasKeyframes));

describe('ordinary feedback with reduced motion', () => {
  it('omits falling confetti', () => {
    const { container } = render(<Confetti />);
    expect(container).toBeEmptyDOMElement();
  });

  it('keeps the normal fifty-piece celebration when motion is allowed', () => {
    preference.reduced = false;
    const { container } = render(<Confetti />);
    expect(container.querySelectorAll('[data-motion]')).toHaveLength(50);
  });

  it('responds to a changed preference without remounting confetti', () => {
    preference.reduced = false;
    const { container, rerender } = render(<Confetti />);
    preference.reduced = true; rerender(<Confetti />);
    expect(container).toBeEmptyDOMElement();
    preference.reduced = false; rerender(<Confetti />);
    expect(container.querySelectorAll('[data-motion]')).toHaveLength(50);
  });

  it('keeps the title flower still with all its colored petals', () => {
    const { container } = render(<TitleFlower colors={['red', 'gold', 'blue', 'pink', 'green', 'purple']} />);
    const svg = container.querySelector('svg')!;
    expect(motionOf(svg).animate).toEqual({ rotate: 0 });
    expect(motionOf(svg).transition.repeat).toBe(0);
    expect(svg.querySelectorAll('circle')).toHaveLength(7);
  });

  it('preserves the title sway for the normal preference', () => {
    preference.reduced = false;
    const { container } = render(<TitleFlower colors={['red']} />);
    expect(motionOf(container.querySelector('svg')!).animate.rotate).toEqual([0, 10, -10, 0]);
  });

  it.each([true, false])('retains the modal result without moving keyframes for win=%s', won => {
    render(<GameStatus gameWon={won} gameLost={!won} word="SOL" onNewGame={vi.fn()} />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleDescription(/SOL/);
    const animations = [...document.querySelectorAll('[data-motion]')].map(motionOf);
    expect(animations.some(x => hasKeyframes(x.animate))).toBe(false);
    expect(animations.every(x => x.initial === false)).toBe(true);
    expect(screen.getByRole('button', { name: 'Nästa' })).toHaveFocus();
  });

  it('keeps the next-round button working with reduced motion', () => {
    const next = vi.fn(); render(<GameStatus gameWon gameLost={false} word="SOL" onNewGame={next} />);
    fireEvent.click(screen.getByRole('button', { name: 'Nästa' }));
    expect(next).toHaveBeenCalledOnce();
  });

  it('shows ordinary celebration motion when allowed', () => {
    preference.reduced = false;
    render(<GameStatus gameWon gameLost={false} word="SOL" onNewGame={vi.fn()} />);
    expect([...document.querySelectorAll('[data-motion]')].some(x => hasKeyframes(motionOf(x).animate))).toBe(true);
  });

  it('shows a static winning flower without entrance or celebration keyframes', () => {
    const { container } = render(<FlowerDisplay wrongGuesses={0} maxWrong={6} gameWon />);
    const animations = [...container.querySelectorAll('[data-motion]')].map(motionOf);
    expect(animations.every(x => x.initial === false)).toBe(true);
    expect(animations.some(x => hasKeyframes(x.animate))).toBe(false);
    expect(animations.every(x => x.transition?.duration === 0)).toBe(true);
    expect(screen.getByText('😊')).toBeInTheDocument();
  });

  it('still updates petals and shows the lost flower state', () => {
    const { container, rerender } = render(<FlowerDisplay wrongGuesses={0} maxWrong={6} gameWon={false} />);
    const petalCount = () => [...container.querySelectorAll('[data-motion]')].filter(x => motionOf(x).animate?.opacity === 1).length;
    expect(petalCount()).toBe(6);
    rerender(<FlowerDisplay wrongGuesses={2} maxWrong={6} gameWon={false} />);
    expect(petalCount()).toBe(4);
    rerender(<FlowerDisplay wrongGuesses={6} maxWrong={6} gameWon={false} />);
    expect(petalCount()).toBe(0);
    expect(screen.getByText('😢')).toBeInTheDocument();
  });
});
