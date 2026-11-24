import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { GameAbout } from '@/components/GameAbout';
import { gameTitles } from '@/content/gameLocale';
import { aboutGame } from '@/content/aboutGame';
import { languageOptions } from '@/content/languages';
import type { ContentLanguage } from '@/content/validation';
afterEach(cleanup);
function Example({language, soundPlay}: {language: ContentLanguage; soundPlay?: boolean}) {
 const [open, setOpen] = useState(false);
 return <GameAbout soundPlay={soundPlay} language={language} open={open} onOpenChange={setOpen} />;
}
describe('title information view', () => {
 for(const {code} of languageOptions) it(`opens and returns to its info button in ${code}`, () => {
  render(<Example language={code} />);
  const title = screen.getByRole('button', {name: aboutGame[code].title});
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(screen.getByRole('heading', {name: gameTitles[code]}));
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(title);
  const dialog = screen.getByRole('dialog', {name: aboutGame[code].title});
  expect(dialog).toHaveAttribute('lang', code);
  expect(screen.getByRole('heading', {name: aboutGame[code].title})).toHaveFocus();
  expect(dialog.querySelectorAll('section')).toHaveLength(6);
  fireEvent.click(screen.getAllByRole('button', {name: aboutGame[code].back})[1]);
  expect(screen.queryByRole('dialog')).toBeNull();
 });
 it('opens Bornholmslek instructions from the icon in sound play', () => {
  render(<Example language="sv" soundPlay />);
  fireEvent.click(screen.getByRole('heading', {name: gameTitles.sv}));
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(screen.getByRole('button', {name: 'Om Bornholmslek'}));
  expect(screen.getByRole('dialog', {name: 'Om Bornholmslek'})).toHaveAttribute('lang', 'sv');
  expect(screen.getByRole('heading', {name: 'Blomkampen nybörjare'})).toBeVisible();
  expect(screen.getAllByRole('button', {name: 'Tillbaka till Bornholmslek'})).toHaveLength(2);
 });
 it('can close with Escape', () => {
  render(<Example language="sv" />);
  fireEvent.click(screen.getByRole('button', {name: 'Om Blomkampen'}));
  fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
  expect(screen.queryByRole('dialog')).toBeNull();
 });
});
