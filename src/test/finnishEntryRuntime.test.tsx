import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
import {speakText} from '@/utils/speechHelper';
vi.mock('@/utils/speechHelper',()=>({speakText:vi.fn().mockResolvedValue('spoken'),cancelSpeech:vi.fn()}));
vi.mock('@/components/FlowerDisplay',async original=>({...await original<typeof import('@/components/FlowerDisplay')>(),default:()=> <div/>}));
afterEach(()=>{cleanup();localStorage.clear();vi.unstubAllGlobals();vi.restoreAllMocks();});
it('enters the Finnish course through the ordinary category and selects explicit syllable counting',async()=>{
  localStorage.setItem('blomkampen.audioIntroSeen','1');
  vi.stubGlobal('Audio',class {play=vi.fn().mockResolvedValue(undefined);pause=vi.fn();});
  HTMLElement.prototype.hasPointerCapture=()=>false;HTMLElement.prototype.scrollIntoView=()=>{};
  render(<MemoryRouter><HangmanGame forcedLanguage="fi"/></MemoryRouter>);
  fireEvent.click(screen.getByRole('button',{name:'Kaikki sanat'}));
  fireEvent.click(screen.getByRole('radio',{name:/Äänekäs kettu/}));
  fireEvent.click(screen.getByRole('button',{name:'Äänekäs kettu'}));
  expect(screen.getByRole('heading',{name:'Mitä kuulet?'})).toBeTruthy();
  expect(screen.getByRole('button',{name:'Valitse harjoitus'}).textContent).toContain('Vaiheittain');
  expect(speakText).toHaveBeenCalledWith('Mitä kuulet? Kuuntele ja valitse kuva.','fi', {
    exerciseId: expect.stringMatching(/^sound-play:fi:.*:instruction$/),
  });
  fireEvent.click(screen.getByRole('button',{name:'Valitse harjoitus'}));
  fireEvent.click(await screen.findByRole('button',{name:/Taputa tavut/}));
  expect(screen.getByRole('heading',{name:'Napauta kerran tavua kohti'})).toBeTruthy();
  expect(screen.queryByText('kuu')).toBeNull();
},45000);
