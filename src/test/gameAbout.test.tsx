import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@/components/AboutHub'; // Loaded up front, so the lazy view opens at once in a slow test run.
import GameTools from '@/components/GameTools';
import { GameAbout } from '@/components/GameAbout';
import { gameTitles } from '@/content/gameLocale';
import { aboutBornholmslek, aboutGame } from '@/content/aboutGame';
import { aboutLabels, hasAboutPages } from '@/content/aboutPages';
import { languageOptions } from '@/content/languages';
import type { ContentLanguage } from '@/content/validation';
afterEach(cleanup);
function Example({language, soundPlay}: {language: ContentLanguage; soundPlay?: boolean}) {
 return <MemoryRouter><GameAbout language={language} soundPlay={soundPlay} />
  <GameTools language={language} canTeach zoom={()=>{}} onActiveChange={()=>{}} /></MemoryRouter>;
}
function openArticle(index:number) {
 fireEvent.click(document.querySelector('button[aria-controls$="about-body"]')!);
 fireEvent.click(document.querySelectorAll('[id$="about-body"] div > button:first-of-type')[index]);
}
describe('title information view', () => {
 for(const {code} of languageOptions.filter(({code}) => !hasAboutPages(code))) it(`opens and returns to its info button in ${code}`, () => {
  render(<Example language={code} />);
  expect(document.querySelector('.game-info-badge')).toBeNull();
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(screen.getByRole('heading', {name: gameTitles[code]}));
  expect(screen.queryByRole('dialog')).toBeNull();
  openArticle(1);
  const dialog = screen.getByRole('dialog', {name: aboutGame[code].title});
  expect(dialog).toHaveAttribute('lang', code);
  expect(screen.getByRole('heading', {name: aboutGame[code].title})).toHaveFocus();
  expect(dialog.querySelectorAll('section')).toHaveLength(6);
  fireEvent.click(screen.getAllByRole('button', {name: aboutGame[code].back})[1]);
  expect(screen.queryByRole('dialog')).toBeNull();
 });
 // Swedish and English open the view with cards; aboutHub.test.tsx covers all of its content.
 for(const code of ['sv','en'] as const) it(`opens and returns to its info button in ${code}`, async () => {
  const t = aboutLabels[code];
  render(<Example language={code} />);
  fireEvent.click(screen.getByRole('heading', {name: gameTitles[code]}));
  expect(screen.queryByRole('dialog')).toBeNull();
  const opener = screen.getByRole('button', {name: t.title}); opener.focus(); fireEvent.click(opener);
  const name = `${t.read}: ${t.pages.game[0]}`;
  fireEvent.click(await screen.findByRole('button', {name}, {timeout: 20000}));
  expect(screen.getByRole('dialog', {name: t.pages.game[0]})).toHaveAttribute('lang', code);
  expect(screen.getByRole('heading', {name: t.pages.game[0]})).toHaveFocus();
  fireEvent.click(screen.getByRole('button', {name: t.back}));
  expect(screen.getByRole('button', {name})).toHaveFocus();
  fireEvent.click(screen.getByRole('button', {name: t.close}));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  await waitFor(() => expect(opener).toHaveFocus());
 });
 it('opens Språklekar instructions from the menu in sound play', async () => {
  render(<Example language="sv" soundPlay />);
  fireEvent.click(screen.getByRole('heading', {name: 'SPRÅKLEKAR'}));
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(screen.getByRole('button', {name: 'Om spelet'}));
  fireEvent.click(await screen.findByRole('button', {name: 'Läs: Så leker du Språklekar'}, {timeout: 20000}));
  expect(screen.getByRole('dialog', {name: 'Så leker du Språklekar'})).toHaveAttribute('lang', 'sv');
  expect(document.querySelectorAll('.about-steps li')).toHaveLength(5);
 });
 it('opens the sound play instructions from the menu in sound play', () => {
  render(<Example language="nb" soundPlay />);
  expect(screen.queryByRole('dialog')).toBeNull();
  openArticle(3);
  expect(screen.getByRole('dialog', {name: aboutBornholmslek.nb!.title})).toHaveAttribute('lang', 'nb');
  expect(screen.getAllByRole('button', {name: aboutBornholmslek.nb!.back})).toHaveLength(2);
 });
 it('can close with Escape', () => {
  render(<Example language="nb" />);
  openArticle(1);
  fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
  expect(screen.queryByRole('dialog')).toBeNull();
 });
});
