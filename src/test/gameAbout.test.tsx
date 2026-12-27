import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import GameTools from '@/components/GameTools';
import { GameAbout } from '@/components/GameAbout';
import { gameTitles } from '@/content/gameLocale';
import { aboutBornholmslek, aboutGame } from '@/content/aboutGame';
import { hasAboutPages } from '@/content/aboutPages';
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
 // Swedish and English have their own view, tested in aboutHub.test.tsx.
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
