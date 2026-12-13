import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import GameTools from '@/components/GameTools';
import { GameAbout } from '@/components/GameAbout';
import { gameTitles } from '@/content/gameLocale';
import { aboutGame } from '@/content/aboutGame';
import { teacherText } from '@/content/teacherLocale';
import { languageOptions } from '@/content/languages';
import type { ContentLanguage } from '@/content/validation';
afterEach(cleanup);
function Example({language, soundPlay, canTeach = true}: {language: ContentLanguage; soundPlay?: boolean; canTeach?: boolean}) {
 return <MemoryRouter><GameAbout language={language} soundPlay={soundPlay} />
  <GameTools language={language} canTeach={canTeach} zoom={()=>{}} onActiveChange={()=>{}} /></MemoryRouter>;
}
function openArticle(index:number) {
 fireEvent.click(document.querySelector('button[aria-controls$="about-body"]')!);
 fireEvent.click(document.querySelectorAll('[id$="about-body"] div > button:first-of-type')[index]);
}
describe('title information view', () => {
 for(const {code} of languageOptions) it(`opens and returns to its info button in ${code}`, () => {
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
 it('opens Språklekar instructions from the menu in sound play', () => {
  render(<Example language="sv" soundPlay />);
  fireEvent.click(screen.getByRole('heading', {name: 'SPRÅKLEKAR'}));
  expect(screen.queryByRole('dialog')).toBeNull();
  openArticle(3);
  expect(screen.getByRole('dialog', {name: 'Om Språklekar'})).toHaveAttribute('lang', 'sv');
  expect(screen.getByRole('heading', {name: 'Blomkampen nybörjare'})).toBeVisible();
  expect(screen.getAllByRole('button', {name: 'Tillbaka till Språklekar'})).toHaveLength(2);
 });
 it('can close with Escape', () => {
  render(<Example language="sv" />);
  openArticle(1);
  fireEvent.keyDown(screen.getByRole('dialog'), {key: 'Escape'});
  expect(screen.queryByRole('dialog')).toBeNull();
 });
});

for(const lang of ['sv','en'] as const) for(const canTeach of [true,false]) it(`shows all language play explanations and respects teacher visibility: ${lang}/${canTeach}`,()=>{
 render(<Example language={lang} soundPlay canTeach={canTeach}/>);
 fireEvent.click(document.querySelector('button[aria-controls$="about-body"]')!);
 const teacherRead=screen.queryByRole('button',{name:(lang==='sv'?'Läs ':'Read ')+teacherText(lang,'title'),exact:true});
 if(canTeach) expect(teacherRead).toBeInTheDocument();
 else expect(teacherRead).toBeNull();
 fireEvent.click(document.querySelector('[data-guide-index="3"]')!);
 const dialog=screen.getByRole('dialog',{name:lang==='sv'?'Om Språklekar':'About Language Play'});
 expect(dialog.querySelectorAll('section')).toHaveLength(lang==='sv'?14:16);
 expect(screen.getByRole('heading',{name:lang==='sv'?'Blomkampen nybörjare':'Blomkampen beginner'})).toBeVisible();
 fireEvent.keyDown(dialog,{key:'Escape'});
 expect(screen.queryByRole('dialog')).toBeNull();
});
