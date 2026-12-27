import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import OpenGate from '@/components/OpenGate';
import { askIfOpen, asksIfOpen } from '@/utils/gameOpen';

const DAY = 24 * 60 * 60 * 1000, start = 1_800_000_000_000;
const says = (value: unknown, ok = true) => vi.fn(async () => ({ ok, json: async () => value }) as Response);
const offline = vi.fn(async () => { throw new TypeError('offline'); });
beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('is open now, and is asked about on both public addresses only', () => {
  expect(JSON.parse(readFileSync('public/oppet.json', 'utf8'))).toEqual({ open: true });
  expect(readFileSync('vite.config.ts', 'utf8')).not.toMatch(/globPatterns:[^\]]*json/);
  expect(['bkse.pages.dev', 'blomkampen.joakimgrunander.workers.dev', 'localhost'].map(asksIfOpen)).toEqual([true, true, false]);
});
it('stays closed without internet once it has been closed, and can be opened again', async () => {
  expect(await askIfOpen(start, says({ open: false }))).toBe('closed');
  expect(await askIfOpen(start + DAY, offline)).toBe('closed');
  expect(await askIfOpen(start + DAY, says({ open: true }))).toBe('open');
  expect(await askIfOpen(start + 2 * DAY, offline)).toBe('open');
});
it('can be played for a week without internet, also when it has never had an answer', async () => {
  expect(await askIfOpen(start, offline)).toBe('open');
  expect(await askIfOpen(start + 7 * DAY, offline)).toBe('open');
  expect(await askIfOpen(start + 7 * DAY + 1, offline)).toBe('unknown');
  expect(await askIfOpen(start - 8 * DAY, offline)).toBe('unknown');
  expect(await askIfOpen(start + 9 * DAY, says({ open: true }))).toBe('open');
});
it('does not take an error or a login page as an answer', async () => {
  expect(await askIfOpen(start, says({ open: false }, false))).toBe('open');
  expect(await askIfOpen(start, vi.fn(async () => ({ ok: true, json: async () => { throw new SyntaxError(); } }) as unknown as Response))).toBe('open');
});
it('shows the last page instead of the game and keeps the word lists of the teacher', async () => {
  localStorage.setItem('wordlists', 'kvar');
  vi.stubGlobal('fetch', says({ open: false }));
  render(<OpenGate asks><p>Spelet</p></OpenGate>);
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Testet är slut' })).toBeInTheDocument());
  expect(screen.queryByText('Spelet')).toBeNull();
  expect(localStorage.getItem('wordlists')).toBe('kvar');
});
it('never asks in local copies', () => {
  const fetcher = says({ open: false }); vi.stubGlobal('fetch', fetcher);
  render(<OpenGate asks={false}><p>Spelet</p></OpenGate>);
  expect(screen.getByText('Spelet')).toBeInTheDocument(); expect(fetcher).not.toHaveBeenCalled();
});
