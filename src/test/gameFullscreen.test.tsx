import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import HangmanGame from '@/components/HangmanGame';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));
vi.mock('@/content/runtime', async importOriginal => ({
  ...(await importOriginal<typeof import('@/content/runtime')>()),
  publishedWords: () => [],
}));
const variants = [
  ['fullscreenElement', 'fullscreenchange'],
  ['webkitFullscreenElement', 'webkitfullscreenchange'],
  ['msFullscreenElement', 'MSFullscreenChange'],
] as const;
function state(property: string, value: Element | null) {
  Object.defineProperty(document, property, { configurable: true, value });
}
function game() {
  localStorage.setItem('blomkampen.audioIntroSeen', '1');
  return render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[
    { word: 'SOL', hint: 'En stjärna nära oss.', category: 'Natur', difficulty: 'easy' },
  ]} /></MemoryRouter>);
}
afterEach(() => {
  cleanup(); localStorage.clear(); vi.restoreAllMocks();
  for (const [property] of variants) Reflect.deleteProperty(document, property);
  for (const property of ['exitFullscreen', 'webkitExitFullscreen', 'msExitFullscreen']) Reflect.deleteProperty(document, property);
  for (const property of ['requestFullscreen', 'webkitRequestFullscreen', 'msRequestFullscreen']) Reflect.deleteProperty(document.documentElement, property);
});

it.each(variants)('shows exit immediately when mounted in %s', property => {
  state(property, document.documentElement); game();
  expect(screen.getByRole('button', { name: 'Avsluta helskärm' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Helskärm' })).not.toBeInTheDocument();
});
it('uses the word language for the fullscreen confirmation independently of the hint language', () => {
  state('fullscreenElement', document.documentElement);
  localStorage.setItem('blomkampen.audioIntroSeen', '1');
  render(<MemoryRouter><HangmanGame forcedLanguage="de" forcedHintLanguage="sv" customWords={[
    { word: 'SONNE', hint: 'En stjärna nära oss.', category: 'Natur', difficulty: 'easy' },
  ]} /></MemoryRouter>);

  fireEvent.click(screen.getByRole('button', { name: 'Vollbild beenden' }));
  expect(screen.getByRole('group', { name: 'Vollbild verlassen?' })).toHaveTextContent(
    'Möchtest du den Vollbildmodus wirklich verlassen?',
  );
  expect(screen.getByRole('button', { name: 'Nein' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Ja' })).toBeInTheDocument();
});

it.each(variants)('follows external entry/exit events for %s', (property, event) => {
  state(property, null); game();
  expect(screen.getByRole('button', { name: 'Helskärm' })).toBeInTheDocument();
  act(() => { state(property, document.documentElement); document.dispatchEvent(new Event(event)); });
  expect(screen.getByRole('button', { name: 'Avsluta helskärm' })).toBeInTheDocument();
  act(() => { state(property, null); document.dispatchEvent(new Event(event)); });
  expect(screen.getByRole('button', { name: 'Helskärm' })).toBeInTheDocument();
});
it('confirms before exiting an existing MS fullscreen session and never requests entry again', () => {
  state('msFullscreenElement', document.documentElement);
  const exit = vi.fn().mockResolvedValue(undefined), enter = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(document, 'msExitFullscreen', { configurable: true, value: exit });
  Object.defineProperty(document.documentElement, 'msRequestFullscreen', { configurable: true, value: enter });
  game();
  fireEvent.click(screen.getByRole('button', { name: 'Avsluta helskärm' }));
  expect(exit).not.toHaveBeenCalled();
  expect(screen.getByRole('group', { name: 'Lämna helskärm?' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Ja' }));
  expect(exit).toHaveBeenCalledOnce();
  expect(enter).not.toHaveBeenCalled();
});
it('keeps the enter label after a rejected request and follows the later real change event', async () => {
  state('fullscreenElement', null);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  Object.defineProperty(document.documentElement, 'requestFullscreen', { configurable: true, value: vi.fn().mockRejectedValue(new Error('denied')) });
  game(); await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Helskärm' })); });
  expect(warn).toHaveBeenCalled(); expect(screen.getByRole('button', { name: 'Helskärm' })).toBeInTheDocument();
  act(() => { state('fullscreenElement', document.documentElement); document.dispatchEvent(new Event('fullscreenchange')); });
  expect(screen.getByRole('button', { name: 'Avsluta helskärm' })).toBeInTheDocument();
});
