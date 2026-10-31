import {afterEach,describe,expect,it} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import NurseryRhymes from '@/pages/NurseryRhymes';
import {
 nurserySongs,nurseryLetters,nurseryScriptLetters,isNurseryGapSolved,
 visibleNurseryLines,selectNurseryGaps
} from '@/content/nursery/engine';
import {languageOptions} from '@/content/languages';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {scriptKeys} from '@/components/CharacterInput';

afterEach(cleanup);
describe('Nursery rhymes: gaps inside the full lyrics',()=>{
 it('has two rhymes per language, 36 separate clue pairs and playable keyboard characters',()=>{
  expect(nurserySongs).toHaveLength(18);
  for(const option of languageOptions){
   const songs=nurserySongs.filter(s=>s.language===option.code);
   expect(songs).toHaveLength(2);
   expect(new Set(songs.map(s=>s.title)).size).toBe(2);
   const keys=['zh-Hans','ko','ja'].includes(option.code)?
    scriptKeys(option.code,'alphabetical',nurseryScriptLetters(option.code)):
    Array.from(alphabetFor(option.code));
   for(const song of songs){
    expect(song.lines).toHaveLength(4);
    expect(song.gaps.map(g=>g.line)).toEqual([1,3]);
    expect(song.rights==='original'||!!song.source).toBe(true);
    for(const gap of song.gaps){
     expect(song.lines[gap.line].normalize('NFC').toUpperCase()).toContain(gap.answer.normalize('NFC').toUpperCase());
     expect(['easy','hard']).toContain(gap.difficulty);
     expect(gap.hint.trim().length).toBeGreaterThan(5);
     expect(gap.vagueHint.trim().length).toBeGreaterThan(5);
     expect(gap.hint).not.toEqual(gap.vagueHint);
     expect(gap.hint.normalize('NFC').toUpperCase()).not.toContain(gap.answer.normalize('NFC').toUpperCase());
     expect(gap.vagueHint.normalize('NFC').toUpperCase()).not.toContain(gap.answer.normalize('NFC').toUpperCase());
     for(const letter of nurseryLetters(gap.answer))expect(keys,`${song.id} cannot enter ${letter}`).toContain(letter);
     expect(isNurseryGapSolved(gap,new Set(nurseryLetters(gap.answer)))).toBe(true);
    }
   }
  }
 });
 it('keeps ALL the poem visible and masks only target words, not entire rows',()=>{
  const song=nurserySongs.find(s=>s.id==='sv-lamm')!;
  const lines=visibleNurseryLines(song,0).map(parts=>parts.map(p=>p.text).join(''));
  expect(lines).toEqual([
   'Bä, bä, vita lamm,','har du någon ＿＿＿?','Ja, ja, kära barn,','jag har säcken ＿＿＿＿.'
  ]);
  expect(visibleNurseryLines(song,1).map(p=>p.map(v=>v.text).join(''))[1]).toBe('har du någon ull?');
  expect(visibleNurseryLines(song,2).map(p=>p.map(v=>v.text).join(''))).toEqual(song.lines);
 });
 it('shows guessed letters INSIDE the verse, and then fills in the word',()=>{
  const song=nurserySongs.find(s=>s.id==='sv-lamm')!;
  const half=visibleNurseryLines(song,0,song.gaps,new Set(['U']));
  expect(half[1].map(p=>p.text).join('')).toBe('har du någon u＿＿?');
  render(<MemoryRouter initialEntries={['/barnvisor?lang=sv']}><NurseryRhymes/></MemoryRouter>);
  expect(screen.getByTestId('nursery-lyrics')).toHaveTextContent('har du någon ＿＿＿?');
  expect(screen.getByTestId('nursery-lyrics')).toHaveTextContent('jag har säcken ＿＿＿＿.');
  fireEvent.keyDown(window,{key:'U'});
  expect(screen.getByTestId('nursery-lyrics')).toHaveTextContent('har du någon u＿＿?');
  fireEvent.keyDown(window,{key:'L'});
  expect(screen.getByTestId('nursery-lyrics')).toHaveTextContent('har du någon ull?');
  fireEvent.click(screen.getByRole('button',{name:/Nästa ord/}));
  for(const key of ['F','U','L'])fireEvent.keyDown(window,{key});
  expect(screen.getByTestId('nursery-lyrics')).toHaveTextContent('jag har säcken full.');
  expect(screen.getByText(/Alla luckor är ifyllda/)).toBeInTheDocument();
 });
 it('masks every copy of a word already visible elsewhere in the rhyme',()=>{
  const german=nurserySongs.find(s=>s.id==='de-entchen')!;
  const result=visibleNurseryLines(german,0).map(x=>x.map(p=>p.text).join(''));
  expect(result[1]).toContain('＿＿＿');
  expect(result[2]).toContain('＿＿＿'); // same word appears in another line
  expect(result[0]).toBe('Alle meine Entchen');
  const spanish=nurserySongs.find(s=>s.id==='es-pollitos')!;
  expect(visibleNurseryLines(spanish,0)[1].map(p=>p.text).join('').match(/＿＿＿/g)).toHaveLength(3);
 });
 it('supports independent word difficulty and clear versus indirect clue modes',()=>{
  const song=nurserySongs.find(s=>s.id==='sv-ekorrn')!;
  expect(selectNurseryGaps(song,'easy').map(g=>g.answer)).toEqual(['kottar']);
  expect(selectNurseryGaps(song,'hard').map(g=>g.answer)).toEqual(['bråttom']);
  render(<MemoryRouter initialEntries={['/barnvisor?lang=sv']}><NurseryRhymes/></MemoryRouter>);
  expect(screen.getByRole('button',{name:'Tydlig ledtråd'})).toHaveAttribute('aria-pressed','true');
  fireEvent.click(screen.getByRole('button',{name:'Vag ledtråd'}));
  expect(screen.getByRole('button',{name:'Vag ledtråd'})).toHaveAttribute('aria-pressed','true');
  fireEvent.click(screen.getByRole('button',{name:'Svåra ord'}));
  expect(screen.getByRole('button',{name:'Svåra ord'})).toHaveAttribute('aria-pressed','true');
  expect(screen.getByTestId('nursery-lyrics')).toHaveTextContent('har du någon ull?');
 });
 it('keeps the six-error rule and can retry without exposing the missing word',()=>{
  render(<MemoryRouter initialEntries={['/barnvisor?lang=sv']}><NurseryRhymes/></MemoryRouter>);
  for(const key of ['Z','X','Q','W','V','P'])fireEvent.keyDown(window,{key});
  expect(screen.getByText(/För många fel/)).toBeInTheDocument();
  expect(screen.getByTestId('nursery-lyrics')).toHaveTextContent('har du någon ＿＿＿?');
  fireEvent.click(screen.getByRole('button',{name:'Försök igen'}));
  expect(screen.getByText('Fel kvar: 6')).toBeInTheDocument();
 });
 it('resets when the song or its language is changed',()=>{
  render(<MemoryRouter initialEntries={['/barnvisor?lang=sv']}><NurseryRhymes/></MemoryRouter>);
  for(const key of ['U','L'])fireEvent.keyDown(window,{key});
  fireEvent.change(screen.getByRole('combobox',{name:'Välj barnvisa'}),{target:{value:'sv-ekorrn'}});
  expect(screen.getByTestId('nursery-lyrics')).not.toHaveTextContent('har du någon ull?');
  expect(screen.getByTestId('nursery-lyrics')).toHaveTextContent('skulle skala ＿＿＿＿＿＿.');
  fireEvent.click(screen.getByRole('button',{name:'Sångspråk Svenska'}));
  fireEvent.click(screen.getByRole('button',{name:'English'}));
  expect(screen.getByRole('combobox',{name:'Choose a rhyme'})).toHaveValue('en-twinkle');
  expect(screen.getByTestId('nursery-lyrics')).toHaveTextContent('how I ＿＿＿＿＿＿ what you are!');
 });
});
