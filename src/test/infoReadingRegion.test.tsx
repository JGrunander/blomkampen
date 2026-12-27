
import { act, cleanup, fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import { parse } from 'postcss';
import '@/components/AboutHub'; // Loaded up front, so the lazy view opens at once in a slow test run.
import GameTools from '@/components/GameTools';
import { TeacherModeEntry } from '@/components/TeacherModeEntry';
import HangmanGame from '@/components/HangmanGame';
import { aboutGame } from '@/content/aboutGame';
import { teacherInfo } from '@/content/aboutTeacher';
import { teacherText } from '@/content/teacherLocale';
import { aboutLabels, aboutPages, hasAboutPages } from '@/content/aboutPages';
import { languageOptions } from '@/content/languages';
import type { ContentLanguage } from '@/content/validation';

vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/content/runtime', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/content/runtime')>(),
  publishedWords: () => [],
}));
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playCorrectSound: vi.fn(), playWrongSound: vi.fn() }) }));
afterEach(() => { cleanup(); localStorage.clear(); });
function About({ language }: { language: ContentLanguage }) {
  return <MemoryRouter><GameTools language={language} canTeach zoom={()=>{}} onActiveChange={()=>{}} /></MemoryRouter>;
}
function openInformation(kind: 'game' | 'teacher', language: ContentLanguage) {
  if (kind === 'game') {
    render(<About language={language} />);
    const copy = aboutGame[language];
    fireEvent.click(document.querySelector('button[aria-controls$="about-body"]')!);
    const opener = document.querySelector<HTMLButtonElement>('[data-guide-index="1"]')!;
    fireEvent.click(opener); return { copy, opener };
  }
  render(<MemoryRouter><TeacherModeEntry language={language} colors={['pink', 'blue']} onInfoOpenChange={vi.fn()} /></MemoryRouter>);
  const opener = screen.getByRole('button', { name: teacherText(language, 'title') }); fireEvent.click(opener);
  const copy = teacherInfo(language); fireEvent.click(screen.getByRole('button', { name: copy.title }));
  return { copy, opener };
}

describe.each(['game', 'teacher'] as const)('%s information reading surface', kind => {
  it.each(languageOptions.map(x => x.code))('exposes the unchanged article as a named tab stop in %s', async language => {
    // Swedish and English have the view with cards; its article is the same kind of reading surface.
    if (kind === 'game' && hasAboutPages(language)) {
      const t = aboutLabels[language], title = t.pages.game[0], text = aboutPages[language].game;
      render(<About language={language} />); fireEvent.click(screen.getByRole('button', { name: t.title }));
      fireEvent.click(await screen.findByRole('button', { name: `${t.read}: ${title}` }, { timeout: 20000 }));
      const dialog = screen.getByRole('dialog', { name: title }); expect(dialog).toHaveAttribute('lang', language);
      const region = within(dialog).getByRole('region', { name: title }); expect(region).toHaveAttribute('tabindex', '0');
      expect(region).toHaveTextContent(text.intro);
      for (const [heading] of text.sections) expect(within(region).getByRole('heading', { name: heading })).toBeInTheDocument();
      act(() => region.focus()); expect(region).toHaveFocus();
      for (const key of ['PageDown', 'ArrowDown', 'End', ' ']) {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
        fireEvent(region, event); expect(event.defaultPrevented).toBe(false);
      }
      return;
    }
    const { copy, opener } = openInformation(kind, language);
    const dialog = screen.getByRole('dialog', { name: copy.title });
    expect(dialog).toHaveAttribute('lang', language);
    expect(within(dialog).getByRole('heading', { name: copy.title })).toHaveFocus();
    const region = within(dialog).getByRole('region', { name: copy.title });
    expect(region).toHaveAttribute('tabindex', '0'); expect(region).toHaveClass('game-about-reading');
    expect(region).toHaveTextContent(copy.intro);
    for (const [heading, body] of copy.sections) {
      expect(within(region).getByRole('heading', { name: heading })).toBeInTheDocument();
      expect(region).toHaveTextContent(body);
    }
    act(() => region.focus()); expect(region).toHaveFocus();
    fireEvent.keyDown(region, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(opener).toHaveFocus());
  });
});

it('places the reading stop between close controls and leaves native reading keys available', () => {
  const { copy } = openInformation('game', 'de'); const dialog = screen.getByRole('dialog');
  const region = within(dialog).getByRole('region', { name: copy.title });
  const [close, back] = within(dialog).getAllByRole('button', { name: copy.back });
  expect(close.compareDocumentPosition(region) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(region.compareDocumentPosition(back) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(region).toHaveClass('focus-visible:outline', 'focus-visible:outline-[3px]', 'focus-visible:outline-offset-[-3px]');
  act(() => region.focus());
  for (const key of ['PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp', ' ']) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    fireEvent(region, event); expect(event.defaultPrevented).toBe(false);
  }
});

it('returns from a focused article and reopens a fresh reading surface', async () => {
  const { copy, opener } = openInformation('game', 'nb');
  const region = screen.getByRole('region', { name: copy.title }); region.scrollTop = 400;
  act(() => region.focus()); fireEvent.click(within(screen.getByRole('dialog')).getAllByRole('button', { name: copy.back })[1]);
  await waitFor(() => expect(opener).toHaveFocus()); fireEvent.click(opener);
  const reopened = screen.getByRole('region', { name: copy.title }); expect(reopened).not.toBe(region);
  expect(reopened.scrollTop).toBe(0); expect(screen.getByRole('heading', { name: copy.title })).toHaveFocus();
});

it('does not spend guesses while the article has focus in the actual game', async () => {
  localStorage.setItem('blomkampen.audioIntroSeen', '1');
  render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[
    { word: 'SOL', hint: 'En stjärna', category: 'Natur', difficulty: 'easy' },
  ]} /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button',{name:'Spelinställningar'}));
  fireEvent.click(screen.getByRole('button',{name:'Om spelet'}));
  fireEvent.click(await screen.findByRole('button',{name:'Läs: '+aboutLabels.sv.pages.game[0]}, {timeout:20000}));
  const heading = screen.getByRole('heading', { name: aboutLabels.sv.pages.game[0] }); expect(heading).toHaveFocus();
  fireEvent.keyDown(heading, { key: 's' }); fireEvent.keyDown(heading, { key: 'b' });
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Stäng' }));
  expect(screen.getByRole('img', { name: 'Ord: dolt tecken, dolt tecken, dolt tecken' })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Fel: 0 / 6' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Spelinställningar'}));
  fireEvent.keyDown(window, { key: 's' });
  expect(screen.getByRole('img', { name: 'Ord: S, dolt tecken, dolt tecken' })).toBeInTheDocument();
}, 30000);

it('preserves the existing independent article overflow surface', () => {
  const css = parse(readFileSync('src/index.css', 'utf8'));
  const declarations: Record<string, string> = {};
  css.walkRules('.game-about-reading', rule => {
    if (rule.parent?.type === 'root') rule.walkDecls(decl => { declarations[decl.prop] = decl.value; });
  });
  expect(declarations['overflow-y']).toBe('auto'); expect(declarations['min-height']).toBe('0');
  expect(declarations['overscroll-behavior']).toBe('contain');
});
