import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HangmanGame from '@/components/HangmanGame';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));
vi.mock('@/content/runtime', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/content/runtime')>(),
  publishedWords: () => [],
}));

function game() {
  return render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[
    { word: 'SOL', hint: 'En stjärna nära oss.', category: 'Natur', difficulty: 'easy' },
  ]} /></MemoryRouter>);
}
const openers = () => screen.getAllByRole('button', { name: 'Ändra storlek på spelet' });
const panel = () => document.querySelector('.size-panel');
const pageButton = () => screen.queryByRole('button', { name: 'Helsida' });

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  localStorage.setItem('blomkampen.audioIntroSeen', '1');
});
afterEach(() => { cleanup(); vi.clearAllTimers(); vi.useRealTimers(); localStorage.clear(); });

describe('actual game size settings', () => {
  it('toggles from the flower without an outside press closing and reopening the panel', () => {
    game();
    const reminder = openers()[0];
    fireEvent.click(reminder);
    expect(panel()).toHaveAttribute('data-visible', 'true');
    fireEvent.pointerDown(reminder, { pointerType: 'touch' });
    fireEvent.click(reminder);
    expect(panel()).toHaveAttribute('data-visible', 'false');
  });

  it('returns focus to the flower opener on Escape and exposes the controlled panel', () => {
    game();
    const reminder = openers()[0];
    reminder.focus();
    fireEvent.click(reminder);
    expect(reminder).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(reminder.getAttribute('aria-controls')!)).toContainElement(pageButton());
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
    fireEvent.click(openers()[0]);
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

  it('keeps the flower opener usable after the size control times out', () => {
    game();
    const opener = openers()[0];
    act(() => { vi.advanceTimersByTime(31000); });
    expect(openers()).toEqual([opener]);
    expect(opener).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(opener);
    expect(opener).toHaveAttribute('aria-expanded', 'true');
    expect(panel()).toHaveAttribute('data-visible', 'true');
    expect(document.getElementById(opener.getAttribute('aria-controls')!)).toContainElement(pageButton());
  });

  it.each(['pointer', 'keyboard', 'focus'])('extends the idle period after %s activity on row controls', interaction => {
    game();
    fireEvent.click(openers()[0]);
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
    fireEvent.click(openers()[0]);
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
