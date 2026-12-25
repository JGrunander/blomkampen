import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
import SilhouetteHelp, { silhouetteLabels } from '@/components/SilhouetteHelp';
import { silhouetteForEntry, silhouetteAssets } from '@/content/silhouettes';
import { publishedCatalog, publishedWords } from '@/content/runtime';
import { examCategories } from '@/content/examCategories';
import { existsSync } from 'node:fs';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playLetter: vi.fn(), playCorrectSound: vi.fn(), playWrongSound: vi.fn(), playWin: vi.fn(), playLose: vi.fn(), speakWord: vi.fn(), playLetterSound: vi.fn() }) }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); window.history.replaceState({}, '', '/'); });

it('links 350 images to 3264 native vocabulary entries, without image/exam/grammar conflicts', () => {
  const eligible = publishedCatalog.entries.filter(e => silhouetteForEntry(e));
  expect(eligible).toHaveLength(3264);
  const expectedPerLanguage: Record<string, number> = {"sv": 383, "en": 370, "sr": 368, "de": 358, "es": 352, "fr": 375, "zh-Hans": 352, "ja": 354, "ko": 352};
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
  expect(screen.queryByRole('button', { name: 'Visa en siluett av ordet' })).toBeNull();
  guess('H');
  fireEvent.click(screen.getByRole('button', { name: 'Visa en siluett av ordet' }));
  expect(screen.getByRole('img', { name: silhouetteLabels.sv.image })).toHaveAttribute('src', '/silhouettes/s01.png');
  guess('E');
  expect(screen.getByRole('img', { name: silhouetteLabels.sv.image })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Nytt ord' }));
  expect(screen.queryByTestId('silhouette-help')).toBeNull();
});

it('dismisses the offer after an ordinary correct guess and does not reopen it', () => {
  startElephant(); guess('BCDGH');
  expect(screen.getByRole('button', { name: 'Visa en siluett av ordet' })).toBeTruthy();
  guess('E');
  expect(screen.queryByTestId('silhouette-help')).toBeNull();
  guess('L');
  expect(screen.queryByTestId('silhouette-help')).toBeNull();
});

it('still offers a silhouette with one empty field and hides it when the round ends', () => {
  startElephant(); guess('ELEFAN'); guess('BCDGH');
  fireEvent.click(screen.getByRole('button', { name: 'Visa en siluett av ordet' }));
  expect(screen.getByRole('img', { name: silhouetteLabels.sv.image })).toBeTruthy();
  guess('T');
  expect(screen.queryByTestId('silhouette-help')).toBeNull();
});

it.each([
  ['sv', 'Visa en siluett av ordet', 'Stäng siluettledtråden'],
  ['en', 'Show a silhouette?', 'Dismiss silhouette clue'],
] as const)('dismisses the %s silhouette offer independently of consent', (language, offerLabel, dismissLabel) => {
  const accept = vi.fn();
  const unavailable = vi.fn();
  render(<SilhouetteHelp id="s01" language={language} revealed={false} onAccept={accept} onUnavailable={unavailable} />);
  expect(screen.getByRole('button', { name: offerLabel })).toBeVisible();
  expect(screen.queryByRole('img', { name: silhouetteLabels[language].image })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: dismissLabel }));
  expect(unavailable).toHaveBeenCalledOnce();
  expect(accept).not.toHaveBeenCalled();
});

it('dismisses the silhouette offer without consuming the last guess or revealing the answer', () => {
  // Use the real supported reduced-motion preference so jsdom does not inspect
  // the counter mid entrance animation (initial opacity: 0).
  const originalMatchMedia = window.matchMedia.bind(window);
  vi.spyOn(window, 'matchMedia').mockImplementation(query => {
    const result = originalMatchMedia(query);
    return query === '(prefers-reduced-motion: reduce)' ? { ...result, matches: true } : result;
  });
  startElephant();
  guess('BCDGH');
  const remaining = () => screen.getByRole('img', { name: 'Fel: 5 / 6' });
  expect(remaining()).toBeVisible();
  expect(screen.getByRole('button', { name: 'Visa en siluett av ordet' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Stäng siluettledtråden' }));
  expect(screen.queryByTestId('silhouette-help')).toBeNull();
  expect(screen.queryByRole('img', { name: silhouetteLabels.sv.image })).toBeNull();
  expect(remaining()).toBeVisible();
  guess('E');
  expect(screen.queryByTestId('silhouette-help')).toBeNull();
  expect(remaining()).toBeVisible();
});

it('keeps the silhouette zoom close target while reducing the visual icon', async () => {
  const unavailable = vi.fn();
  render(<SilhouetteHelp id="s01" language="sv" revealed onAccept={vi.fn()} onUnavailable={unavailable} />);
  fireEvent.click(screen.getByRole('button', { name: 'Förstora teckenbild' }));
  expect(screen.getByTestId('sign-image-zoom')).toBeVisible();
  const close = screen.getByRole('button', { name: 'Stäng förstoring' });
  expect(close).toHaveClass('h-11', 'w-11');
  expect(close.querySelector('span')).toHaveClass('h-[33px]', 'w-[33px]');
  expect(close.querySelector('svg')).toHaveClass('h-[18px]', 'w-[18px]');
  fireEvent.click(close);
  await waitFor(() => expect(screen.queryByTestId('sign-image-zoom')).toBeNull());
  expect(screen.getByRole('img', { name: silhouetteLabels.sv.image })).toBeVisible();
  expect(unavailable).not.toHaveBeenCalled();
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
  const coveralls = publishedCatalog.entries.find(e => e.entryId === 'subject.clothing.coveralls.es')!;
  expect(silhouetteForEntry(coveralls)).toBe('s329');
  expect(silhouetteForEntry(coveralls)).not.toBe('s76');
  for (const entryId of ['subject.body.tummy.ko', 'math.cardinal.100.sr']) {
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

it('keeps reviewed body and object meanings separate even with identical native spelling', () => {
  for (const id of ["s117","s118","s119","s120","s121","s122","s123","s124","s125","s126","s127","s128","s130","s132","s133","s134","s135"]) {
    expect(new Set(publishedCatalog.entries.filter(e => silhouetteForEntry(e) === id).map(e => e.language)).size, id).toBe(9);
  }
  for (const [concept, asset] of [['legacy.sv.0182','s124'],['legacy.sv.0318','s63'],['subject.body.leg','s121'],['subject.body.foot','s133']]) {
    const entries = publishedCatalog.entries.filter(e => e.conceptId === concept);
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) expect(silhouetteForEntry(entry)).toBe(asset);
  }
  for (const entry of publishedCatalog.entries.filter(e => e.conceptId === 'subject.body.finger')) expect(silhouetteForEntry(entry)).toBeUndefined();
});

it('links the next 18 motifs by meaning and keeps light separate from candle', () => {
  expect(Object.keys(silhouetteAssets)).toHaveLength(350);
  for (const id of ["s136","s137","s138","s139","s140","s141","s142","s143","s144","s145","s146","s147","s148","s149","s151","s152","s153","s154"]) {
    expect(new Set(publishedCatalog.entries.filter(e => silhouetteForEntry(e) === id).map(e => e.language)).size, id).toBe(9);
  }
  for (const [concept, asset] of [['legacy.sv.0148','s154'],['legacy.sv.0449','s18'],['legacy.sv.0319','s152']]) {
    const entries = publishedCatalog.entries.filter(e => e.conceptId === concept);
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) expect(silhouetteForEntry(entry)).toBe(asset);
  }
  const adjectives = publishedCatalog.entries.filter(e => e.conceptId === 'legacy.sv.0073');
  expect(adjectives.length).toBeGreaterThan(0);
  for (const entry of adjectives) expect(silhouetteForEntry(entry)).toBeUndefined();
});

it('checks reviewed language coverage for every registered asset and excludes every national exam', () => {
  const entries = publishedCatalog.entries.filter(e => silhouetteForEntry(e));
  const beginnerLanguages: Record<string, string[]> = {
    s421: ['de', 'fr', 'ja', 'sr', 'sv'], s422: ['de', 'fr', 'ja', 'sr', 'sv'],
    s423: ['sv'], s424: ['sv'], s425: ['en', 'sv'], s426: ['sv'],
    s427: ['sv'], s428: ['sr', 'sv'],
    s429: ['de', 'sr', 'sv'], s430: ['de', 'sr', 'sv'],
    s431: ['de', 'sr', 'sv'], s432: ['de', 'sr', 'sv'],
  };
  for (const id of Object.keys(silhouetteAssets)) {
    expect([...new Set(entries.filter(e => silhouetteForEntry(e) === id).map(e => e.language))].sort(), id)
      .toEqual((beginnerLanguages[id] ?? Object.keys(silhouetteLabels)).sort());
  }
  const entry = entries[0];
  for (const category of Object.keys(examCategories)) {
    expect(silhouetteForEntry({ ...entry, categoryIds: [...entry.categoryIds, category] }), category).toBeUndefined();
  }
  expect(silhouetteForEntry({ ...entry, geoEntityId: 'country:SE' })).toBeUndefined();
  expect(silhouetteForEntry({ ...entry, exercisePrompt: 'En ___ i meningen.' })).toBeUndefined();
});



it('keeps Japanese flying and jumping distinct despite the identical answer spelling', () => {
  const fly = publishedCatalog.entries.find(e => e.language === 'ja' && e.conceptId === 'shared.action.fly')!;
  const jump = publishedCatalog.entries.find(e => e.language === 'ja' && e.conceptId === 'shared.action.jump')!;
  expect(fly.acceptedAnswers[0]).toBe(jump.acceptedAnswers[0]);
  const words = publishedWords('ja');
  expect(words.find(w => w.entryId === fly.entryId)?.silhouetteId).toBe('s237');
  expect(words.find(w => w.entryId === jump.entryId)?.silhouetteId).toBe('s265');
});

it('shares reviewed action and activity artwork without merging separate meanings', () => {
  const pairs = [
    ['legacy.sv.0472', 'shared.action.dance', 's226'],
    ['shared.action.climb', 'legacy.sv.0478', 's283'],
    ['legacy.sv.0469', 'shared.action.run', 's311'],
    ['shared.action.swim', 'legacy.sv.0465', 's352'],
  ] as const;
  for (const [firstConcept, secondConcept, asset] of pairs) {
    for (const language of Object.keys(silhouetteLabels)) {
      const first = publishedCatalog.entries.find(e => e.language === language && e.conceptId === firstConcept)!;
      const second = publishedCatalog.entries.find(e => e.language === language && e.conceptId === secondConcept)!;
      expect(first.entryId).not.toBe(second.entryId);
      expect(silhouetteForEntry(first)).toBe(asset);
      expect(silhouetteForEntry(second)).toBe(asset);
    }
  }
});


it('links beginner claw, tail, conifer needle and bead meanings without spelling inference', () => {
  const reviewed = {
  "beginner.sv.20261104.noun.28": "s421",
  "beginner.sr.20261104.noun.23": "s421",
  "beginner.fr.20261104.basic.noun.23": "s421",
  "beginner.ja.20261104.basic.noun.23": "s421",
  "beginner.sv.20261104.noun.26": "s422",
  "beginner.sr.20261104.noun.21": "s422",
  "beginner.fr.20261104.basic.noun.21": "s422",
  "beginner.ja.20261104.basic.noun.21": "s422",
  "beginner.sv.20261104.noun.36": "s423",
  "beginner.sv.20261104.noun.55": "s424"
};
  for (const [conceptId, asset] of Object.entries(reviewed)) {
    const entries = publishedCatalog.entries.filter(entry => entry.conceptId === conceptId);
    expect(entries, conceptId).toHaveLength(1);
    expect(silhouetteForEntry(entries[0]), conceptId).toBe(asset);
    expect(silhouetteForEntry({ ...entries[0], conceptId: 'unreviewed-homograph' })).toBeUndefined();
  }
});
