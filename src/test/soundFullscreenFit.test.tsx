import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import HangmanGame from '@/components/HangmanGame';

vi.mock('@/content/runtime', () => ({ publishedCatalog: { categories: [], entries: [], languageVariants: { sv: { locale: 'sv-SE' } } }, publishedWords: () => [{ word: 'SOL', hint: 'En stjärna.', category: 'Natur', difficulty: 'easy' }] }));
vi.mock('@/hooks/useGameScreenFit', () => ({ useGameScreenFit: () => ({ large: true, logicalWidth: 1100, contentHeight: 700, autoScale: 120 }) }));
vi.mock('@/components/GameCategorySelector', () => ({ default: ({ onSoundPlay }: { onSoundPlay: () => void }) => <button onClick={onSoundPlay}>Börja Bornholmslek</button> }));
vi.mock('@/pages/SwedishSoundPlay', () => ({ default: function Exercise() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(n => n + 1)}>Klappningar: {count}</button>;
} }));
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });

beforeEach(() => {
  window.history.replaceState({}, '', '/?preview=1');
  localStorage.setItem('blomkampen.audioIntroSeen', '1');
  vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1200);
  vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(900);
  vi.spyOn(window, 'matchMedia').mockImplementation(query => ({ matches: query === '(min-width: 640px)', media: query,
    onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true }));
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });
function manualScale() {
  fireEvent.click(screen.getByRole('button',{name:'Spelinställningar'}));
  fireEvent.click(screen.getByRole('button',{name:'Zooma spelet'}));
  fireEvent.click(screen.getAllByRole('button',{name:'Zooma spelet'})[1]);
  fireEvent.click(screen.getByRole('button', { name: /^Helsida$/ }));
  fireEvent.change(screen.getByRole('slider', { name: 'Helsidans storlek' }), { target: { value: '95' } });
}
it.each(['fullscreenchange', 'webkitfullscreenchange', 'MSFullscreenChange'])('refits Bornholmslek after manual zoom on %s, retaining exercise state', event => {
  const { container } = render(<MemoryRouter><HangmanGame forcedLanguage="sv" /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Börja Bornholmslek' }));
  fireEvent.click(screen.getByRole('button', { name: 'Klappningar: 0' }));
  manualScale();
  expect(container.querySelector('.word-game-shell')).toHaveAttribute('data-size-mode', 'manual');
  act(() => document.dispatchEvent(new Event(event)));
  expect(container.querySelector('.word-game-shell')).toHaveAttribute('data-size-mode', 'auto');
  expect(screen.getByRole('button', { name: 'Klappningar: 1' })).toBeInTheDocument();
  // Exit is the same event, and must fit the smaller window too.
  act(() => document.dispatchEvent(new Event(event)));
  expect(container.querySelector('.word-game-shell')).toHaveAttribute('data-size-mode', 'auto');
});
it('keeps ordinary game manual zoom on a fullscreen event', () => {
  const { container } = render(<MemoryRouter><HangmanGame forcedLanguage="sv" /></MemoryRouter>);
  manualScale();
  act(() => document.dispatchEvent(new Event('fullscreenchange')));
  expect(container.querySelector('.word-game-shell')).toHaveAttribute('data-size-mode', 'manual');
});
