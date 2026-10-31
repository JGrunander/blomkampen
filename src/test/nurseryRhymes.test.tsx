import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import NurseryRhymes from '@/pages/NurseryRhymes';
import {nurserySongs,nurseryLetters,nurseryScriptLetters,isNurseryGapSolved,visibleNurseryLines} from '@/content/nursery/engine';
import {languageOptions} from '@/content/languages';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {scriptKeys} from '@/components/CharacterInput';

afterEach(cleanup);
describe('Nursery rhymes with hidden lyric lines',()=>{
 it('contains two distinct songs per language and validates all 36 gaps and keyboard keys',()=>{
  expect(nurserySongs).toHaveLength(18);
  for(const option of languageOptions){
   const collection=nurserySongs.filter(s=>s.language===option.code);
   expect(collection).toHaveLength(2);
   expect(new Set(collection.map(s=>s.title)).size).toBe(2);
   const keys=['zh-Hans','ko','ja'].includes(option.code)?
    scriptKeys(option.code,'alphabetical',nurseryScriptLetters(option.code)):
    Array.from(alphabetFor(option.code));
   for(const song of collection){
    expect(song.lines).toHaveLength(4);
    expect(song.gaps.map(g=>g.line)).toEqual([1,3]);
    expect(song.rights==='original'||!!song.source).toBe(true);
    for(const gap of song.gaps){
     expect(song.lines[gap.line].normalize('NFC').toUpperCase()).toContain(gap.answer.normalize('NFC').toUpperCase());
     expect(nurseryLetters(gap.answer).length).toBeGreaterThan(0);
     for(const letter of nurseryLetters(gap.answer))expect(keys,`${song.id} cannot enter ${letter}`).toContain(letter);
     expect(isNurseryGapSolved(gap,new Set(nurseryLetters(gap.answer)))).toBe(true);
    }
   }
  }
 });
 it('hides the entire missing line until its answer is solved',()=>{
  const song=nurserySongs.find(s=>s.id==='sv-lamm')!;
  expect(visibleNurseryLines(song,0)).toEqual([song.lines[0],null,song.lines[2],null]);
  expect(visibleNurseryLines(song,1)).toEqual([song.lines[0],song.lines[1],song.lines[2],null]);
  expect(visibleNurseryLines(song,2)).toEqual(song.lines);
  expect(isNurseryGapSolved(song.gaps[0],new Set(['U','L']))).toBe(true);
  expect(isNurseryGapSolved(song.gaps[1],new Set(['F','U']))).toBe(false);
 });
 it('reveals the first missing line, then the second, preserving other lyrics',()=>{
  render(<MemoryRouter initialEntries={['/barnvisor?lang=sv']}><NurseryRhymes/></MemoryRouter>);
  expect(screen.getByTestId('blank-line-1')).toBeInTheDocument();
  expect(screen.getByTestId('blank-line-3')).toBeInTheDocument();
  expect(screen.getByTestId('nursery-lyrics')).not.toHaveTextContent('har du någon ull?');
  for(const key of ['U','L'])fireEvent.keyDown(window,{key});
  expect(screen.getByTestId('nursery-lyrics')).toHaveTextContent('har du någon ull?');
  expect(screen.queryByTestId('blank-line-1')).not.toBeInTheDocument();
  expect(screen.getByTestId('blank-line-3')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:/Nästa tomma rad/}));
  for(const key of ['F','U','L'])fireEvent.keyDown(window,{key});
  expect(screen.getByTestId('nursery-lyrics')).toHaveTextContent('jag har säcken full.');
  expect(screen.getByText(/Alla rader är ifyllda/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:/Börja om visan/}));
  expect(screen.getByTestId('blank-line-1')).toBeInTheDocument();
 });
 it('changes song and language without leaking earlier solved lyrics',()=>{
  render(<MemoryRouter initialEntries={['/barnvisor?lang=sv']}><NurseryRhymes/></MemoryRouter>);
  for(const key of ['U','L'])fireEvent.keyDown(window,{key});
  fireEvent.change(screen.getByRole('combobox',{name:'Välj barnvisa'}),{target:{value:'sv-ekorrn'}});
  expect(screen.getByTestId('blank-line-1')).toBeInTheDocument();
  expect(screen.getByTestId('nursery-lyrics')).not.toHaveTextContent('har du någon ull?');
  fireEvent.click(screen.getByRole('button',{name:'Sångspråk Svenska'}));
  fireEvent.click(screen.getByRole('button',{name:'English'}));
  expect(screen.getByRole('combobox',{name:'Choose a rhyme'})).toHaveValue('en-twinkle');
  expect(screen.getByTestId('blank-line-1')).toBeInTheDocument();
 });
});
