import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import OpenGate from '@/components/OpenGate';
import { askIfOpen, asksIfOpen, lastKnown } from '@/utils/gameOpen';

const DAY = 24 * 60 * 60 * 1000, start = 1_800_000_000_000;
const says = (value: unknown, ok = true) => vi.fn(async () => ({ ok, json: async () => value }) as Response);
const offline = vi.fn(async () => { throw new TypeError('offline'); });
beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('is open now, and is asked about on both public addresses only', () => {
  expect(JSON.parse(readFileSync('public/oppet.json', 'utf8'))).toEqual({ open: true, until: '2027-04-01T00:00:00+02:00' });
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
it('closes by itself after the last day of March, Swedish time', async () => {
  const last = Date.parse('2027-03-31T23:59:59+02:00'), over = last + 1000, { until } = JSON.parse(readFileSync('public/oppet.json', 'utf8'));
  const file = says({ open: true, until });
  expect(await askIfOpen(last, file)).toBe('open'); expect(lastKnown(last)).toBe('open');
  expect(lastKnown(over)).toBe('closed'); expect(await askIfOpen(over, offline)).toBe('closed');
  expect(await askIfOpen(over, file)).toBe('closed'); expect(await askIfOpen(over, offline)).toBe('closed');
  expect(await askIfOpen(over, says({ open: true, until: '2027-06-01T00:00:00+02:00' }))).toBe('open');
});
it('trusts the clock of the server more than the clock of the tablet', async () => {
  const at = (date: string) => vi.fn(async () => ({ ok: true, headers: new Headers({ date }), json: async () => ({ open: true, until: '2027-04-01T00:00:00+02:00' }) }) as unknown as Response);
  expect(await askIfOpen(Date.parse('2030-01-01'), at('Mon, 01 Feb 2027 12:00:00 GMT'))).toBe('open');
  expect(await askIfOpen(Date.parse('2027-01-01'), at('Wed, 31 Mar 2027 22:00:00 GMT'))).toBe('closed');
});
it('never asks in local copies', () => {
  const fetcher = says({ open: false }); vi.stubGlobal('fetch', fetcher);
  render(<OpenGate asks={false}><p>Spelet</p></OpenGate>);
  expect(screen.getByText('Spelet')).toBeInTheDocument(); expect(fetcher).not.toHaveBeenCalled();
});
