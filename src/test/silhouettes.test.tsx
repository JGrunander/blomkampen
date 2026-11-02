import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
import SilhouetteHelp, { silhouetteLabels } from '@/components/SilhouetteHelp';
import { silhouetteForEntry, silhouetteAssets } from '@/content/silhouettes';
import { publishedCatalog, publishedWords } from '@/content/runtime';
import { existsSync } from 'node:fs';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playLetter: vi.fn(), playCorrectSound: vi.fn(), playWrongSound: vi.fn(), playWin: vi.fn(), playLose: vi.fn(), speakWord: vi.fn(), playLetterSound: vi.fn() }) }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); window.history.replaceState({}, '', '/'); });

it('links 116 images to 1086 native vocabulary entries, without image/exam/grammar conflicts', () => {
  const eligible = publishedCatalog.entries.filter(e => silhouetteForEntry(e));
  expect(eligible).toHaveLength(1086);
  const expectedPerLanguage: Record<string, number> = {"sv":124,"en":125,"sr":123,"de":118,"es":118,"zh-Hans":118,"ja":118,"ko":118,"fr":124};
  for (const lang of Object.keys(silhouetteLabels)) {
    expect(eligible.filter(e => e.language === lang)).toHaveLength(expectedPerLanguage[lang]);
  }
  for (const src of Object.values(silhouetteAssets)) expect(existsSync('public' + src)).toBe(true);
  const entry = eligible[0];
  expect(silhouetteForEntry({ ...entry, requiredMediaId: 'existing-picture' })).toBeUndefined();
  expect(silhouetteForEntry({ ...entry, categoryIds: ['hogskoleprovet-sv'] })).toBeUndefined();
  expect(silhouetteForEntry({ ...entry, exerciseType: 'grammar' })).toBeUndefined();
  expect(silhouetteForEntry({ ...entry, conceptId: 'unreviewed' })).toBeUndefined();
});

function startElephant() {
  localStorage.setItem('blomkampen.audioIntroSeen', '1');
  window.history.replaceState({}, '', '/?entry=legacy.sv.0016');
  render(<MemoryRouter><HangmanGame forcedLanguage="sv" /></MemoryRouter>);
}
function guess(letters: string) { for (const key of letters) fireEvent.keyDown(window, { key }); }

it('offers last help only at one mistake left, reveals on consent, and clears it on a new round', () => {
  startElephant();
  guess('BCDG');
  expect(screen.queryByRole('button', { name: 'Visa en siluett?' })).toBeNull();
  guess('H');
  fireEvent.click(screen.getByRole('button', { name: 'Visa en siluett?' }));
  expect(screen.getByRole('img', { name: silhouetteLabels.sv.image })).toHaveAttribute('src', '/silhouettes/s01.png');
  guess('E');
  expect(screen.getByRole('img', { name: silhouetteLabels.sv.image })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Nytt ord' }));
  expect(screen.queryByTestId('silhouette-help')).toBeNull();
});

it('dismisses the offer after an ordinary correct guess and does not reopen it', () => {
  startElephant(); guess('BCDGH');
  expect(screen.getByRole('button', { name: 'Visa en siluett?' })).toBeTruthy();
  guess('E');
  expect(screen.queryByTestId('silhouette-help')).toBeNull();
  guess('L');
  expect(screen.queryByTestId('silhouette-help')).toBeNull();
});

it('still offers a silhouette with one empty field and hides it when the round ends', () => {
  startElephant(); guess('ELEFAN'); guess('BCDGH');
  fireEvent.click(screen.getByRole('button', { name: 'Visa en siluett?' }));
  expect(screen.getByRole('img', { name: silhouetteLabels.sv.image })).toBeTruthy();
  guess('T');
  expect(screen.queryByTestId('silhouette-help')).toBeNull();
});

it('never enables silhouette help in teacher lists', () => {
  const elephant = publishedWords('sv').find(w => w.word === 'ELEFANT')!;
  render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[elephant]} /></MemoryRouter>);
  guess('BCDGH');
  expect(screen.queryByTestId('silhouette-help')).toBeNull();
});

it('provides a safe fallback for broken assets without exposing the answer', () => {
  const unavailable = vi.fn();
  render(<SilhouetteHelp id="s01" language="sv" revealed onAccept={vi.fn()} onUnavailable={unavailable} />);
  const img = screen.getByRole('img');
  expect(img.getAttribute('alt')).not.toMatch(/elefant/i);
  fireEvent.error(img);
  expect(unavailable).toHaveBeenCalledOnce();
});

it('shares the reviewed backpack for schoolbags without matching homographs by spelling', () => {
  const bags = publishedCatalog.entries.filter(e => ['shared.expression.schoolbag', 'legacy.variant.legacy.sv.0599'].includes(e.conceptId));
  expect(bags).toHaveLength(10);
  for (const entry of bags) expect(silhouetteForEntry(entry)).toBe('s76');
  for (const entryId of ['shared.next.0148.ja', 'subject.body.tummy.ko', 'subject.clothing.coveralls.es', 'extension.fr.sv.0182', 'math.cardinal.100.sr']) {
    const entry = publishedCatalog.entries.find(e => e.entryId === entryId);
    expect(entry).toBeDefined();
    expect(silhouetteForEntry(entry!)).toBeUndefined();
  }
});

it('covers each newly reviewed food, toy and animal silhouette in all nine languages', () => {
  for (const id of ["s99","s100","s101","s102","s103","s104","s105","s106","s107","s108","s109","s110","s111","s112","s113","s114","s115","s116"]) {
    const entries = publishedCatalog.entries.filter(e => silhouetteForEntry(e) === id);
    expect(new Set(entries.map(e => e.language)).size, id).toBe(9);
  }
});
