import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@/components/AboutHub'; // Loaded up front, so the lazy view opens at once in a slow test run.
import HangmanGame from '@/components/HangmanGame';
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
vi.mock('@/hooks/useLetterSounds', () => ({ useLetterSounds: () => ({ playLetter: vi.fn(), playCorrectSound: vi.fn(), playWrongSound: vi.fn(), playWin: vi.fn(), playLose: vi.fn(), speakWord: vi.fn(), playLetterSound: vi.fn() }) }));
vi.mock('@/components/WordDisplay', () => ({default: (p: {word: string; guessedLetters: Set<string>}) => <output data-testid="round-state">{p.word}:{[...p.guessedLetters].join('')}</output>}));
afterEach(() => { cleanup(); localStorage.clear(); });
it('keeps the current word and guesses and ignores typing while reading', async () => {
 localStorage.setItem('blomkampen.audioIntroSeen', '1');
 render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[{word:'KATT',hint:'Ett djur',vagueHint:'Kan spinna',category:'Djur',difficulty:'easy'}]} /></MemoryRouter>);
 fireEvent.keyDown(window, {key:'k'});
 expect(screen.getByTestId('round-state')).toHaveTextContent('KATT:K');
 fireEvent.click(screen.getByRole('button',{name:'Spelinställningar'}));
 fireEvent.click(screen.getByRole('button',{name:'Om spelet'}));
 fireEvent.click(await screen.findByRole('button',{name:'Läs: Så spelar du Blomkampen'}, {timeout:20000}));
 fireEvent.keyDown(window, {key:'a'});
 expect(screen.getByTestId('round-state')).toHaveTextContent('KATT:K');
 fireEvent.click(screen.getByRole('button', {name:'Stäng'}));
 fireEvent.click(screen.getByRole('button',{name:'Spelinställningar'}));
 expect(screen.getByTestId('round-state')).toHaveTextContent('KATT:K');
 fireEvent.keyDown(window, {key:'a'});
 expect(screen.getByTestId('round-state')).toHaveTextContent('KATT:KA');
}, 30000);

it('stays open while someone reads or watches, although the settings menu closes itself', async () => {
 localStorage.setItem('blomkampen.audioIntroSeen', '1');
 render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[{word:'KATT',hint:'Ett djur',vagueHint:'Kan spinna',category:'Djur',difficulty:'easy'}]} /></MemoryRouter>);
 vi.useFakeTimers({toFake:['setTimeout','clearTimeout']});
 try {
  const menu=screen.getByRole('button',{name:'Spelinställningar'});
  fireEvent.click(menu);
  fireEvent.click(screen.getByRole('button',{name:'Om spelet'}));
  await act(async()=>{ await vi.advanceTimersByTimeAsync(60000); });
  expect(screen.getByRole('dialog',{name:'Om spelet'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Stäng'}));
  await act(async()=>{ await vi.advanceTimersByTimeAsync(11000); });
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(menu).toHaveAttribute('aria-expanded','false');
 } finally { vi.useRealTimers(); }
}, 30000);

it('restores the original portrait scale and keeps the menu connected to size settings', () => {
 const originalMatchMedia=window.matchMedia;
 const media=vi.spyOn(window,'matchMedia').mockImplementation(query => ({...originalMatchMedia(query),matches:query==='(max-width: 767px) and (orientation: portrait)'}));
 localStorage.setItem('blomkampen.audioIntroSeen', '1');
 render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[{word:'KATT',hint:'Ett djur',vagueHint:'Kan spinna',category:'Djur',difficulty:'easy'}]} /></MemoryRouter>);
 expect(document.querySelector('.game-content')).toHaveStyle({transform:'scale(0.9)'});
 expect(document.querySelector('.size-magnifier')).toBeNull();
 fireEvent.click(screen.getByRole('button',{name:'Spelinställningar'}));
 fireEvent.click(screen.getByRole('button',{name:'Zooma spelet'}));
 fireEvent.click(screen.getAllByRole('button',{name:'Zooma spelet'})[1]);
  fireEvent.click(screen.getByRole('button',{name:'Helsida'}));
 const slider=screen.getByRole('slider');
 fireEvent.change(slider,{target:{value:'110'}});
 expect(document.querySelector('.game-content')).toHaveStyle({transform:'scale(1.1)'});
 expect(screen.getByTestId('round-state')).toHaveTextContent('KATT:');
 expect(screen.queryByRole('dialog')).toBeNull();
 fireEvent(window,new Event('resize'));
 expect(document.querySelector('.game-content')).toHaveStyle({transform:'scale(1.1)'});
 media.mockRestore();
});


it('collapses the audio intro on selection and never overwrites that choice later', () => {
 vi.useFakeTimers();
 try {
  render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[{word:'KATT',hint:'Ett djur',vagueHint:'Kan spinna',category:'Djur',difficulty:'easy'}]} /></MemoryRouter>);
  const sound=screen.getByRole('button',{name:/^(Sätt på ljud|Stäng av ljud)$/});
  expect(sound.className).toContain('w-14');
  // Ensure the last explicit choice is sound ON, whatever the initial mute state.
  fireEvent.click(sound);
  if(sound.getAttribute('aria-label')==='Sätt på ljud') fireEvent.click(sound);
  expect(sound).toHaveAttribute('aria-label','Stäng av ljud');
  expect(sound.className).not.toContain('w-14');
  expect(sound.className).not.toContain('group-hover:w-');
  act(()=>vi.advanceTimersByTime(6000));
  expect(sound).toHaveAttribute('aria-label','Stäng av ljud');
  expect(sound.className).not.toContain('w-14');
 } finally {
  cleanup();
  vi.useRealTimers();
 }
});


it.each(['capital:PT', 'city:ZA:capetown'])('opens a map directly for %s without flag choices', async geoEntityId => {
 localStorage.setItem('blomkampen.audioIntroSeen','1');
 render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[{word:geoEntityId==='capital:PT'?'LISSABON':'KAPSTADEN',hint:'En stad',vagueHint:'En plats',category:'🌍 Europa',difficulty:'easy',geoEntityId}]} /></MemoryRouter>);
 expect(screen.queryByText('Flaggor')).toBeNull();
 expect(screen.queryByText('Kartor')).toBeNull();
 expect(await screen.findByRole('img',{name:'Stadens läge markerat med en röd kartnål'}, {timeout:30000})).toBeTruthy();
 expect(screen.getByTestId('capital-marker')).toBeTruthy();
}, 60000); // The first map loads the whole world map, which can take more than five seconds.

it('retains the flag/map choice for a country', () => {
 localStorage.setItem('blomkampen.audioIntroSeen','1');
 render(<MemoryRouter><HangmanGame forcedLanguage="sv" customWords={[{word:'PORTUGAL',hint:'Ett land',vagueHint:'En plats',category:'🌍 Europa',difficulty:'easy',geoEntityId:'country:PT'}]} /></MemoryRouter>);
 expect(screen.getByText('Flaggor')).toBeTruthy();
 expect(screen.getByText('Kartor')).toBeTruthy();
});
