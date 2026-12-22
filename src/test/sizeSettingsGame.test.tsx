import { createElement, forwardRef } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HangmanGame from '@/components/HangmanGame';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));
vi.mock('framer-motion', () => {
  const cache = new Map();
  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    motion: new Proxy({}, { get: (_, tag: string) => {
      if (!cache.has(tag)) cache.set(tag, forwardRef<HTMLElement, Record<string, unknown>>((props, ref) => {
        const { initial, animate, exit, transition, whileHover, whileTap, children, ...rest } = props;
        return createElement(tag, { ...rest, ref }, children as React.ReactNode);
      }));
      return cache.get(tag);
    } }),
  };
});
vi.mock('@/content/runtime', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/content/runtime')>(),
  publishedWords: () => [],
}));

function game() {
  return render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[
    { word: 'SOL', hint: 'En stjärna nära oss.', category: 'Natur', difficulty: 'easy' },
  ]} /></MemoryRouter>);
}
const menu = () => screen.getByRole('button',{name:'Spelinställningar'});
function openZoom() {
  fireEvent.click(menu());
  fireEvent.click(screen.getByRole('button',{name:'Zooma spelet'}));
  fireEvent.click(screen.getAllByRole('button',{name:'Zooma spelet'})[1]);
}
const panel = () => document.querySelector('.size-panel');
const pageButton = () => screen.queryByRole('button', { name: 'Helsida' });

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  localStorage.setItem('blomkampen.audioIntroSeen', '1');
});
afterEach(() => { cleanup(); vi.clearAllTimers(); vi.useRealTimers(); localStorage.clear(); });

describe('actual game size settings', () => {
  it('toggles from the menu without an outside press closing and reopening the panel', () => {
    game();
    const reminder = menu();
    openZoom();
    expect(panel()).toHaveAttribute('data-visible', 'true');
    fireEvent.pointerDown(reminder, { pointerType: 'touch' });
    fireEvent.click(reminder);
    expect(panel()).toHaveAttribute('data-visible', 'false');
  });

  it('returns focus to the menu opener on Escape and exposes the controlled panel', () => {
    game();
    const reminder = menu();
    reminder.focus();
    openZoom();
    expect(panel()).toContainElement(pageButton());
    expect(panel()).toHaveAttribute('data-visible','true');
    fireEvent.click(pageButton()!);
    const slider = screen.getByRole('slider', { name: 'Helsidans storlek' });
    slider.focus();
    fireEvent.keyDown(slider, { key: 'Escape' });
    expect(panel()).toHaveAttribute('data-visible', 'false');
    expect(reminder).toHaveFocus();
    expect(reminder).toHaveAttribute('aria-expanded', 'false');
  });

  it('gives a newly opened panel its full idle period and extends it after a size change', () => {
    game();
    act(() => { vi.advanceTimersByTime(29000); });
    openZoom();
    fireEvent.click(pageButton()!);
    act(() => { vi.advanceTimersByTime(2000); });
    expect(panel()).toHaveAttribute('data-visible', 'true');
    act(() => { vi.advanceTimersByTime(27000); });
    fireEvent.change(screen.getByRole('slider', { name: 'Helsidans storlek' }), { target: { value: '95' } });
    act(() => { vi.advanceTimersByTime(2000); });
    expect(panel()).toHaveAttribute('data-visible', 'true');
    act(() => { vi.advanceTimersByTime(28000); });
    expect(panel()).toHaveAttribute('data-visible', 'false');
  });

  it('keeps the menu opener usable for players who hid the former reminder', async () => {
    localStorage.setItem('blomkampen.hideSizeText', '1');
    game();
    expect(screen.queryByRole('checkbox', { name: 'Visa inte denna text igen' })).not.toBeInTheDocument();
    await act(async () => { await vi.advanceTimersByTimeAsync(800); });
    expect(menu()).toBeVisible();
    openZoom();
    expect(panel()).toHaveAttribute('data-visible', 'true');
    expect(localStorage.getItem('blomkampen.hideSizeText')).toBe('1');
  });

  it.each(['pointer', 'keyboard', 'focus'])('extends the idle period after %s activity on row controls', interaction => {
    game();
    openZoom();
    fireEvent.click(screen.getByRole('button', { name: 'Rader' }));
    act(() => { vi.advanceTimersByTime(28000); });
    const row = screen.getByRole('button', { name: '4' });
    if (interaction === 'pointer') fireEvent.pointerDown(row, { pointerType: 'pen' });
    if (interaction === 'keyboard') fireEvent.keyDown(row, { key: 'ArrowRight' });
    if (interaction === 'focus') act(() => { row.focus(); });
    act(() => { vi.advanceTimersByTime(3000); });
    expect(panel()).toHaveAttribute('data-visible', 'true');
    act(() => { vi.advanceTimersByTime(27000); });
    expect(panel()).toHaveAttribute('data-visible', 'false');
  });

  it('does not turn typing in size controls into a guess, and resumes normal guesses outside', () => {
    game();
    openZoom();
    const rows = screen.getByRole('button', { name: 'Rader' });
    rows.focus();
    const letter = screen.getByRole('button', { name: 'S' });
    expect(letter).toBeEnabled();
    fireEvent.keyDown(rows, { key: 's' });
    expect(letter).toBeEnabled();
    fireEvent.keyDown(rows, { key: 'Escape' });
    fireEvent.keyDown(document.body, { key: 's' });
    expect(letter).toBeDisabled();
  });
});
