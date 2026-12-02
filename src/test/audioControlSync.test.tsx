import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import HangmanGame from '@/components/HangmanGame';
import { isAudioMuted, setAudioMuted } from '@/utils/audioMute';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));
vi.mock('@/content/runtime', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/content/runtime')>(),
  publishedWords: () => [],
}));
const parentWindow = {} as Window;
function game(intro = false) {
  if (!intro) localStorage.setItem('blomkampen.audioIntroSeen', '1');
  render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[
    { word: 'SOL', hint: 'En stjärna nära oss.', category: 'Natur', difficulty: 'easy' },
  ]} /></MemoryRouter>);
}
function muteFromGame() {
  fireEvent.click(screen.getByRole('button', { name: 'Stäng av ljud' }));
  expect(isAudioMuted()).toBe(true);
}
function message(data: unknown, origin = window.location.origin, source: Window = parentWindow) {
  fireEvent(window, new MessageEvent('message', { origin, source, data }));
}
beforeEach(() => {
  vi.useFakeTimers(); localStorage.clear();
  vi.spyOn(window, 'parent', 'get').mockReturnValue(parentWindow);
});
afterEach(() => { cleanup(); vi.clearAllTimers(); vi.useRealTimers(); vi.restoreAllMocks(); localStorage.clear(); });

it('ignores a foreign-origin sound command even from the parent', () => {
  game(); muteFromGame();
  message({ type: 'set-muted', muted: false }, 'https://unrelated.invalid');
  expect(isAudioMuted()).toBe(true);
  expect(screen.getByRole('button', { name: 'Sätt på ljud' })).toBeInTheDocument();
});
it('ignores an unrelated same-origin window', () => {
  game(); muteFromGame();
  message({ type: 'set-muted', muted: false }, window.location.origin, {} as Window);
  expect(isAudioMuted()).toBe(true);
});
it.each(['false', 0, null])('rejects non-boolean mute payload %s', value => {
  setAudioMuted(false); game();
  const dispatch = vi.spyOn(window, 'dispatchEvent');
  message({ type: 'set-muted', muted: value });
  expect(isAudioMuted()).toBe(false);
  expect(dispatch.mock.calls.filter(([event]) => event.type === 'blomkampen:audio-muted')).toHaveLength(0);
  expect(screen.getByRole('button', { name: 'Stäng av ljud' })).toBeInTheDocument();
});
it('accepts a same-origin parent boolean command', () => {
  game(); muteFromGame();
  message({ type: 'set-muted', muted: false });
  expect(isAudioMuted()).toBe(false);
  expect(screen.getByRole('button', { name: 'Stäng av ljud' })).toBeInTheDocument();
});
it('ignores self-messages in the standalone game', () => {
  vi.spyOn(window, 'parent', 'get').mockReturnValue(window);
  game(); muteFromGame();
  message({ type: 'set-muted', muted: false }, window.location.origin, window);
  expect(isAudioMuted()).toBe(true);
});
it('ignores unrelated commands', () => {
  game(); muteFromGame();
  message({ type: 'other', muted: false });
  expect(isAudioMuted()).toBe(true);
});
it('does not let the intro timer overwrite an accepted parent choice', () => {
  game(true); message({ type: 'set-muted', muted: true });
  act(() => { vi.advanceTimersByTime(5100); });
  expect(isAudioMuted()).toBe(true);
  expect(screen.getByRole('button', { name: 'Sätt på ljud' })).toBeInTheDocument();
});
it('does not let the intro timer overwrite a storage sound choice', () => {
  game(true); fireEvent(window, new StorageEvent('storage', { key: 'blomkampen.audioMuted', newValue: '0', storageArea: localStorage }));
  act(() => { vi.advanceTimersByTime(5100); });
  expect(isAudioMuted()).toBe(false);
  expect(screen.getByRole('button', { name: 'Stäng av ljud' })).toBeInTheDocument();
});
