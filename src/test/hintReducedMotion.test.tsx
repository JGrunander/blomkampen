import { createElement, forwardRef } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HintCard from '@/components/HintCard';
import HintOffer from '@/components/HintOffer';
import { speakText } from '@/utils/speechHelper';

vi.mock('framer-motion', () => {
  const cache = new Map();
  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    motion: new Proxy({}, { get: (_, tag: string) => {
      if (!cache.has(tag)) cache.set(tag, forwardRef<HTMLElement, Record<string, unknown>>((props, ref) => {
        const { initial, animate, exit, transition, whileHover, whileTap, children, ...rest } = props;
        return createElement(tag, { ...rest, ref, 'data-motion': JSON.stringify({ initial, animate, exit, transition, whileHover, whileTap }) }, children as React.ReactNode);
      }));
      return cache.get(tag);
    } }),
  };
});
vi.mock('@/utils/speechHelper', () => ({ speakText: vi.fn(() => Promise.resolve()), cancelSpeech: vi.fn() }));
vi.mock('@/utils/audioMute', () => ({ isAudioMuted: () => false }));
let reduced = false;
let listeners = new Set<() => void>();
beforeEach(() => {
  reduced = false; listeners = new Set(); vi.clearAllMocks();
  vi.spyOn(window, 'matchMedia').mockImplementation(query => ({
    get matches() { return query.includes('prefers-reduced-motion') && reduced; }, media: query, onchange: null,
    addEventListener: (_: string, fn: () => void) => { if (query.includes('prefers-reduced-motion')) listeners.add(fn); },
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    addListener: () => {}, removeListener: () => {}, dispatchEvent: () => true,
  }) as unknown as MediaQueryList);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const motionOf = (element: Element) => JSON.parse(element.getAttribute('data-motion')!);
const changePreference = (value: boolean) => act(() => { reduced = value; listeners.forEach(fn => fn()); });
const card = (next = vi.fn()) => <HintCard language="en" hintLanguage="fr" hint="Le soleil brille." onNewGame={next} />;

describe('hint card reduced motion', () => {
  it.each([false, true])('preserves content and actions with reduced=%s', value => {
    reduced = value; const next = vi.fn(); const { container } = render(card(next));
    const wrapper = container.querySelector('.game-hint-card')!;
    const audio = screen.getByRole('button', { name: 'Listen to the clue' });
    const nextButton = screen.getByRole('button', { name: 'New word' });
    const actionWrapper = nextButton.closest('.hint-new-word')!;
    if (value) {
      expect(motionOf(wrapper).initial).toBe(false); expect(motionOf(wrapper).transition).toEqual({ duration: 0 });
      for (const node of [audio, actionWrapper]) {
        expect(motionOf(node).whileHover).toBeUndefined(); expect(motionOf(node).whileTap).toBeUndefined();
      }
    } else {
      expect(motionOf(wrapper).initial).toEqual({ opacity: 0, scale: 0.9 });
      expect(motionOf(wrapper).transition).toEqual({ delay: 0.3 });
      for (const node of [audio, actionWrapper]) {
        expect(motionOf(node).whileHover).toEqual({ scale: 1.05 }); expect(motionOf(node).whileTap).toEqual({ scale: 0.95 });
      }
    }
    expect(screen.getByText('Le soleil brille.')).toHaveAttribute('lang', 'fr');
    fireEvent.click(audio); expect(speakText).toHaveBeenCalledExactlyOnceWith('Le soleil brille.', 'fr', {
      exerciseId: 'hint:fr:shared',
    });
    fireEvent.click(nextButton); expect(next).toHaveBeenCalledOnce();
  });

  it('updates the mounted card in both directions without remounting or invoking an action', () => {
    const next = vi.fn(); const { container } = render(card(next));
    const wrapper = container.querySelector('.game-hint-card')!;
    const audio = screen.getByRole('button', { name: 'Listen to the clue' });
    audio.focus(); changePreference(true);
    expect(container.querySelector('.game-hint-card')).toBe(wrapper); expect(audio).toHaveFocus();
    expect(motionOf(wrapper).initial).toBe(false); expect(motionOf(audio).whileTap).toBeUndefined();
    changePreference(false); expect(motionOf(audio).whileTap).toEqual({ scale: 0.95 });
    expect(next).not.toHaveBeenCalled(); expect(speakText).not.toHaveBeenCalled();
  });

  it('does not create hidden hint actions when showHint is false', () => {
    reduced = true; render(<HintCard language="en" hintLanguage="fr" hint="Le soleil brille." showHint={false} />);
    expect(screen.queryByText('Le soleil brille.')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Listen to the clue' })).not.toBeInTheDocument();
  });
});

const offers = [ ['showHint', 'Visa ledtråd'], ['easyHint', 'Enklare ledtråd'], ['revealLetter', 'Visa en bokstav'] ] as const;
describe.each(offers)('help offer %s', (type, label) => {
  it.each([false, true])('preserves the action and handles reduced=%s', value => {
    reduced = value; const accept = vi.fn(); const { container } = render(<HintOffer show type={type} language="sv" onAccept={accept} />);
    const wrapper = container.querySelector('[data-motion]')!;
    if (value) {
      expect(motionOf(wrapper).initial).toBe(false); expect(motionOf(wrapper).transition).toEqual({ duration: 0 });
    } else {
      expect(motionOf(wrapper).initial).toEqual({ opacity: 0, scale: 0.8, y: -10 });
      expect(motionOf(wrapper).transition).toEqual({ type: 'spring', stiffness: 300, damping: 25 });
    }
    expect(motionOf(wrapper).animate).toEqual({ opacity: 1, scale: 1, y: 0 });
    fireEvent.click(screen.getByRole('button', { name: name => name.replace(/\s+/g, ' ') === label })); expect(accept).toHaveBeenCalledOnce();
  });

  it('reacts to a live preference change while preserving its focused button', () => {
    const accept = vi.fn(); const { container } = render(<HintOffer show type={type} language="sv" onAccept={accept} />);
    const button = screen.getByRole('button', { name: name => name.replace(/\s+/g, ' ') === label }); button.focus();
    changePreference(true); const wrapper = container.querySelector('[data-motion]')!;
    expect(button).toHaveFocus(); expect(motionOf(wrapper).initial).toBe(false);
    expect(motionOf(wrapper).transition).toEqual({ duration: 0 }); expect(accept).not.toHaveBeenCalled();
    changePreference(false); expect(motionOf(wrapper).transition.type).toBe('spring');
  });
});

it('keeps an unavailable offer hidden', () => {
  reduced = true; render(<HintOffer show={false} type="revealLetter" language="sv" onAccept={vi.fn()} />);
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

it('dismisses the side letter offer without revealing a letter', () => {
  const accept = vi.fn();
  const dismiss = vi.fn();
  render(<HintOffer show type="revealLetter" language="sv" onAccept={accept} onDismiss={dismiss} />);

  fireEvent.click(screen.getByRole('button', { name: 'Stäng ledtråden' }));
  expect(dismiss).toHaveBeenCalledOnce();
  expect(accept).not.toHaveBeenCalled();
});
