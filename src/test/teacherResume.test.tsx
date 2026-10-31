// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Spela from '@/pages/Spela';
import { encodeWordlist, rememberSharedWordlist, type Wordlist } from '@/utils/teacherWordlists';
vi.mock('@/components/HangmanGame', () => ({ default: (p: { initialMaxWrongGuesses: number; customWords: { word: string }[] }) => <div data-testid="game">{p.initialMaxWrongGuesses}:{p.customWords[0].word}</div> }));
const list: Wordlist = { id: 'x', name: 'Week 44', lang: 'en', words: [{word:'CAT',hint:'A pet'}], createdAt: 1, maxWrongGuesses: 4 };
afterEach(() => { cleanup(); localStorage.clear(); });
it('applies QR settings and reopens the list after leaving the route', async () => {
  const first = render(<MemoryRouter initialEntries={['/spela#lista=' + encodeWordlist(list)]}><Spela /></MemoryRouter>);
  expect((await screen.findByTestId('game')).textContent).toBe('4:CAT');
  first.unmount();
  render(<MemoryRouter initialEntries={['/spela']}><Spela /></MemoryRouter>);
  expect((await screen.findByTestId('game')).textContent).toBe('4:CAT');
});
it('does not replace an invalid explicit QR link with the previously saved list', async () => {
  rememberSharedWordlist(list);
  render(<MemoryRouter initialEntries={['/spela#lista=broken']}><Spela /></MemoryRouter>);
  await screen.findByText(/invalid|valid|link/i);
  expect(screen.queryByTestId('game')).toBeNull();
});
