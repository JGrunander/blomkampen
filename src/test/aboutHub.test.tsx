import { afterEach, describe, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@/components/AboutHub'; // Loaded up front, so the lazy view opens at once in a slow test run.
import GameTools from '@/components/GameTools';
import { aboutLabels, aboutPages, filmPicture, stepPicture, type AboutLanguage, type AboutPage } from '@/content/aboutPages';

afterEach(cleanup);
const pages: AboutPage[] = ['game', 'soundPlay', 'beginner', 'sign', 'settings', 'teacher'];
const wait = { timeout: 20000 };
async function openHub(language: AboutLanguage, { canTeach = true, onStart = vi.fn() } = {}) {
  render(<MemoryRouter><GameTools language={language} canTeach={canTeach} zoom={() => {}} onActiveChange={() => {}} onStart={onStart} /></MemoryRouter>);
  const opener = screen.getByRole('button', { name: aboutLabels[language].title });
  opener.focus(); fireEvent.click(opener);
  return { opener, onStart, dialog: await screen.findByRole('dialog', { name: aboutLabels[language].title }, wait) };
}

describe.each(['sv', 'en'] as const)('Om spelet in %s', language => {
  const t = aboutLabels[language];

  it('has a picture for every step and every film', () => {
    for (const page of pages) {
      const { steps, sections, intro } = aboutPages[language][page];
      expect(intro).toBeTruthy(); expect(sections.length).toBeGreaterThan(2);
      expect(steps.length).toBeGreaterThanOrEqual(4); expect(steps.length).toBeLessThanOrEqual(5);
      steps.forEach((_, index) => expect(stepPicture(language, page, index), `${page} ${index + 1}`).toBeTruthy());
    }
    for (const page of ['game', 'soundPlay', 'teacher'] as const) expect(filmPicture(language, page)).toBeTruthy();
    for (const film of ['blomkampen-demo.mp4', `gor-egna-glosor-${language}.mp4`]) expect(existsSync(`public/${film}`)).toBe(true);
  });

  it('opens every article with its whole text and returns to the same button', async () => {
    const { opener } = await openHub(language);
    for (const page of pages) {
      const name = page === 'beginner' || page === 'sign' || page === 'settings' ? new RegExp(t.pages[page][0]) : `${t.read}: ${t.pages[page][0]}`;
      fireEvent.click(screen.getByRole('button', { name }));
      const dialog = screen.getByRole('dialog', { name: t.pages[page][0] });
      expect(dialog).toHaveAttribute('lang', language);
      const text = aboutPages[language][page];
      expect(dialog).toHaveTextContent(text.intro.replace(/\s+/g, ' '));
      for (const [heading, body] of [...text.steps, ...text.sections]) {
        expect(dialog).toHaveTextContent(heading); expect(dialog).toHaveTextContent(body.replace(/\s+/g, ' '));
      }
      expect(dialog.querySelectorAll('ol img')).toHaveLength(text.steps.length);
      fireEvent.keyDown(dialog, { key: 'Escape' });
      expect(screen.getByRole('dialog', { name: t.title })).toBeVisible();
      expect(screen.getByRole('button', { name })).toHaveFocus();
    }
    fireEvent.click(screen.getByRole('button', { name: t.close }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it('shows one step at a time on a big screen, with buttons and arrow keys', async () => {
    await openHub(language);
    fireEvent.click(screen.getByRole('button', { name: `${t.read}: ${t.pages.game[0]}` }));
    fireEvent.click(screen.getByRole('button', { name: t.big }));
    const { steps } = aboutPages[language].game, dialog = screen.getByRole('dialog');
    const shows = (index: number) => {
      expect(within(dialog).getByRole('heading', { level: 3 })).toHaveTextContent(steps[index][0]);
      expect(within(dialog).getByRole('img', { name: `${t.step} ${index + 1} ${t.of} ${steps.length}` })).toBeInTheDocument();
    };
    shows(0); expect(screen.getByRole('button', { name: t.previous })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: t.next })); shows(1);
    for (let press = 0; press < 5; press++) fireEvent.keyDown(dialog, { key: 'ArrowRight' });
    shows(steps.length - 1); expect(screen.getByRole('button', { name: t.next })).toBeDisabled();
    fireEvent.keyDown(dialog, { key: 'ArrowLeft' }); shows(steps.length - 2);
    fireEvent.click(screen.getByRole('button', { name: t.back }));
    expect(screen.getByRole('button', { name: t.big })).toBeVisible();
  });

  it('has the film about the whole game first', async () => {
    const { dialog } = await openHub(language);
    expect(within(dialog).getAllByRole('heading', { level: 4 })[0]).toHaveTextContent(t.whole[0]);
    expect(filmPicture(language, 'whole')).toBeTruthy(); expect(existsSync(`public/sa-fungerar-spelet-${language}.mp4`)).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: `${t.film}: ${t.whole[0]}` }));
    expect(document.querySelector('video source')).toHaveAttribute('src', expect.stringContaining(`sa-fungerar-spelet-${language}.mp4`));
    fireEvent.click(screen.getByRole('button', { name: t.back }));
    expect(screen.getByRole('button', { name: `${t.film}: ${t.whole[0]}` })).toHaveFocus();
  });

  it('starts the game that the article is about', async () => {
    const { onStart } = await openHub(language);
    fireEvent.click(screen.getByRole('button', { name: new RegExp(t.pages.sign[0]) }));
    fireEvent.click(screen.getByRole('button', { name: t.play }));
    expect(onStart).toHaveBeenCalledWith('sign');
  });

  it('plays the films and opens teacher mode', async () => {
    await openHub(language);
    fireEvent.click(screen.getByRole('button', { name: `${t.film}: ${t.pages.teacher[0]}` }));
    expect(document.querySelector('video source')).toHaveAttribute('src', expect.stringContaining(`gor-egna-glosor-${language}.mp4`));
    expect(screen.getByRole('link', { name: t.openTeacher })).toHaveAttribute('href', `/larare?lang=${language}`);
  });

  it('shows pupils in a shared exercise nothing about teacher mode', async () => {
    const { dialog } = await openHub(language, { canTeach: false });
    expect(within(dialog).queryByText(t.teachers)).toBeNull();
    expect(within(dialog).queryByText(t.pages.teacher[0])).toBeNull();
    expect(within(dialog).getByRole('button', { name: new RegExp(t.pages.settings[0]) })).toBeVisible();
  });
});
