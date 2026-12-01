import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import HangmanGame from '@/components/HangmanGame';
import { publishedWords } from '@/content/runtime';

vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
});
vi.mock('@/hooks/useLetterSounds', () => ({
  useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }),
}));
vi.mock('@/components/WordDisplay', () => ({
  default: ({ word, guessedLetters }: { word: string; guessedLetters: Set<string> }) => (
    <output data-testid="round-state">{word}:{[...guessedLetters].join('')}</output>
  ),
}));

beforeEach(() => {
  sessionStorage.setItem('blomkampen.startChoice.v1', 'word');
  localStorage.setItem('blomkampen.audioIntroSeen', '1');
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

it('starts a real built-in Danish round and accepts physical and on-screen guesses', () => {
  const { container } = render(<MemoryRouter><HangmanGame forcedLanguage="da" /></MemoryRouter>);
  const round = screen.getByTestId('round-state');
  const [answer] = round.textContent!.split(':');
  expect(publishedWords('da').some(word => word.word === answer)).toBe(true);

  const keyboard = container.querySelector<HTMLElement>('[data-game-keyboard]')!;
  fireEvent.keyDown(window, { key: 'k' });
  fireEvent.click(within(keyboard).getByRole('button', { name: /^Æ$/ }));
  expect(round.textContent!.split(':')[1]).toBe('KÆ');
}, 30_000);

it.each([
  ['danish.building.0', '/buildings/eiffel.svg', 'Å'],
  ['danish.building.24', '/buildings/cologne.svg', 'Ö'],
  ['danish.building.49', '/buildings/sacre-coeur.svg', 'Œ'],
])('renders registered Danish building picture %s and accepts its physical letters', (id, src, key) => {
  const before = window.location.href;
  try {
    window.history.replaceState({}, '', '/?entry=' + id);
    render(<MemoryRouter><HangmanGame forcedLanguage="da" /></MemoryRouter>);
    const image = screen.getByRole('img', { name: 'Billede af bygningen, du skal gætte' });
    expect(image.getAttribute('src')).toBe(src);
    fireEvent.keyDown(window, { key: key.toLocaleLowerCase('da-DK') });
    expect(screen.getByTestId('round-state').textContent!.split(':')[1]).toContain(key);
  } finally {
    window.history.replaceState({}, '', before);
  }
}, 20_000);
