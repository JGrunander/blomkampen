import {describe,it,expect,afterEach} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import BirthdaySongs from '@/pages/BirthdaySongs';
import {birthdaySongs,birthdayClues,birthdayScriptLetters,collectedLines,puzzleTokens,isSolved,lettersOf} from '@/content/birthday/engine';
import {languageOptions} from '@/content/languages';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {scriptKeys} from '@/components/CharacterInput';

afterEach(cleanup);
describe('Birthday song progression',()=>{
 it('reveals only solved words and retains repeated occurrences',()=>{
  const song=birthdaySongs.find(s=>s.id==='en-happy')!;
  expect(collectedLines(song,0)).toEqual([]);
  expect(collectedLines(song,1)).toEqual(['Happy']);
  expect(collectedLines(song,2)).toEqual(['Happy birthday']);
  expect(collectedLines(song,4)).toEqual(['Happy birthday to you']);
  expect(collectedLines(song,5)).toEqual(['Happy birthday to you','Happy']);
  expect(collectedLines(song,11,'Kim')).toEqual(['Happy birthday to you','Happy birthday to you','Happy birthday dear Kim']);
  expect(puzzleTokens(song)).toHaveLength(15);
 });
 it('keeps Chinese words together without inserting spaces in the finished song',()=>{
  const song=birthdaySongs.find(s=>s.language==='zh-Hans')!;
  expect(puzzleTokens(song).map(t=>t.text).slice(0,4)).toEqual(['祝','你','生日','快乐']);
  expect(collectedLines(song,3)).toEqual(['祝你生日']);
  expect(isSolved(puzzleTokens(song)[2],new Set(['生']))).toBe(false);
 });
 it('covers nine languages and every playable word has nine direct clues and reachable input',()=>{
  expect(new Set(birthdaySongs.map(s=>s.language))).toEqual(new Set(languageOptions.map(l=>l.code)));
  for(const song of birthdaySongs){
   const keys=['ko','ja','zh-Hans'].includes(song.language)?scriptKeys(song.language,'alphabetical',birthdayScriptLetters(song.language)):Array.from(alphabetFor(song.language));
   for(const token of puzzleTokens(song)){
    expect(token.concept,`${song.id}: ${token.text}`).toBeTruthy();
    const clue=birthdayClues[token.concept!];
    expect(clue).toBeDefined();
    for(const l of languageOptions)expect(clue.direct[l.code]?.trim().length).toBeGreaterThan(0);
    expect(clue.picture).toBeTruthy();
    for(const letter of lettersOf(token.text))expect(keys,`${song.id}: ${letter}`).toContain(letter);
    expect(isSolved(token,new Set(lettersOf(token.text)))).toBe(true);
   }
   expect(collectedLines(song,puzzleTokens(song).length)).toHaveLength(song.lines.length);
   expect(song.audio).toBeNull(); // Never silently use a commercial recording or TTS.
  }
 });
 it('accepts apostrophes as separators and requires all actual letters',()=>{
  const word={text:"he's",concept:'heis'};
  expect(isSolved(word,new Set(['H','E']))).toBe(false);
  expect(isSolved(word,new Set(['H','E','S']))).toBe(true);
 });
 it('plays one word at a time with the real keyboard and resets for another song',()=>{
  render(<MemoryRouter initialEntries={['/fodelsedag?lang=en&hint=sv']}><BirthdaySongs/></MemoryRouter>);
  for(const key of ['H','A','P','Y'])fireEvent.keyDown(window,{key});
  expect(screen.getByTestId('collected-song')).toHaveTextContent(/^Happy$/);
  fireEvent.click(screen.getByRole('button',{name:'Next word →'}));
  expect(screen.getByTestId('collected-song')).toHaveTextContent(/^Happy$/);
  expect(screen.getByTestId('current-word')).not.toHaveTextContent('BIRTHDAY');
  for(const key of Array.from(new Set('BIRTHDAY')))fireEvent.keyDown(window,{key});
  expect(screen.getByTestId('collected-song')).toHaveTextContent(/^Happy birthday$/);
  fireEvent.change(screen.getByRole('combobox'),{target:{value:'en-jolly-he'}});
  expect(screen.getByTestId('collected-song')).not.toHaveTextContent('Happy');
  expect(within(screen.getByTestId('current-word')).getByRole('img')).toHaveAccessibleName('Word: hidden character, hidden character, hidden character');
  expect(screen.getByTestId('current-word').textContent).toBe('');
 });
 it('does not let typing in the name field solve the current puzzle',()=>{
  render(<MemoryRouter initialEntries={['/fodelsedag?lang=en']}><BirthdaySongs/></MemoryRouter>);
  const input=screen.getByRole('textbox');
  fireEvent.keyDown(input,{key:'H'});
  expect(screen.getByTestId('current-word')).not.toHaveTextContent('H');
  fireEvent.change(input,{target:{value:'<b>Kim</b>'}});
  expect(input).toHaveValue('<b>Kim</b>');
 });
 it('resets the song on language change but keeps the independently chosen clue language',()=>{
  render(<MemoryRouter initialEntries={['/fodelsedag?lang=en&hint=sv']}><BirthdaySongs/></MemoryRouter>);
  for(const key of ['H','A','P','Y'])fireEvent.keyDown(window,{key});
  fireEvent.click(screen.getByRole('button',{name:'Song language English (UK)'}));
  fireEvent.click(screen.getByRole('button',{name:'Français'}));
  expect(screen.getByRole('combobox')).toHaveValue('fr-joyeux');
  expect(screen.getByRole('button',{name:'Langue des indices Svenska'})).toBeInTheDocument();
  expect(screen.getByTestId('collected-song')).not.toHaveTextContent('Happy');
  expect(within(screen.getByTestId('current-word')).getByRole('img')).toHaveAccessibleName('Mot: caractère caché, caractère caché, caractère caché, caractère caché, caractère caché, caractère caché');
  expect(within(screen.getByTestId('current-word')).getByRole('img')).toHaveAttribute('lang','fr');
  expect(screen.getByTestId('current-word').textContent).toBe('');
 });
 it('completes the selected song without offering nonexistent audio and can restart',()=>{
  render(<MemoryRouter initialEntries={['/fodelsedag?lang=en']}><BirthdaySongs/></MemoryRouter>);
  const tokens=puzzleTokens(birthdaySongs.find(s=>s.id==='en-happy')!);
  tokens.forEach((token,i)=>{
   for(const key of new Set(lettersOf(token.text)))fireEvent.keyDown(window,{key});
   if(i<tokens.length-1)fireEvent.click(screen.getByRole('button',{name:'Next word →'}));
  });
  expect(screen.getByText('The whole song is complete!')).toBeInTheDocument();
  expect(screen.queryByTestId('current-word')).not.toBeInTheDocument();
  expect(document.querySelector('audio')).toBeNull();
  expect(screen.getByTestId('collected-song')).toHaveTextContent('dear Alex');
  fireEvent.click(screen.getByRole('button',{name:'↻ Restart song'}));
  expect(screen.getByTestId('current-word')).toBeInTheDocument();
 });
});
