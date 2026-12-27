// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, Link } from 'react-router-dom';
import Spela from '@/pages/Spela';
import { encodeWordlist, type Wordlist } from '@/utils/teacherWordlists';
vi.mock('@/components/HangmanGame', () => ({ default: (p: { initialMaxWrongGuesses: number; initialHintDifficulty: string; customWords: { word: string }[]; teacherBackLabel: string; forcedLanguage:string }) => <div><span data-testid="game">{p.initialMaxWrongGuesses}:{p.initialHintDifficulty}:{p.customWords[0].word}</span><Link to={`/?lang=${p.forcedLanguage}`}>{p.teacherBackLabel}</Link></div> }));
const list: Wordlist = { id: 'x', name: 'Week 44', lang: 'en', words: [{word:'CAT',hint:'A pet'}], createdAt: 1, maxWrongGuesses: 4, hintDifficulty: 'hard' };
// A player starts with nothing saved; the shared test setup saves one setting of its own.
beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); localStorage.clear(); });
it('leaves the teacher list completely and allows reuse of the original link', async () => {
  const url = '/spela#lista=' + encodeWordlist(list);
  const first = render(<MemoryRouter initialEntries={[url]}><Routes><Route path="/spela" element={<Spela />} /><Route path="/" element={<div>Main game</div>} /></Routes></MemoryRouter>);
  expect((await screen.findByTestId('game')).textContent).toBe('4:hard:CAT');
  expect(screen.getByRole('link').getAttribute('href')).toBe('/?lang=en');
  fireEvent.click(screen.getByRole('link'));
  expect(await screen.findByText('Main game')).toBeTruthy();
  expect(screen.queryByTestId('game')).toBeNull();
  expect(localStorage.length).toBe(0);
  first.unmount();
  const empty = render(<MemoryRouter initialEntries={['/spela']}><Spela /></MemoryRouter>);
  await screen.findByText(/invalid|valid|link/i);
  expect(screen.queryByTestId('game')).toBeNull();
  empty.unmount();
  render(<MemoryRouter initialEntries={[url]}><Spela /></MemoryRouter>);
  expect((await screen.findByTestId('game')).textContent).toBe('4:hard:CAT');
});
