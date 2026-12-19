import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
import {speakText} from '@/utils/speechHelper';
vi.mock('@/utils/speechHelper',()=>({speakText:vi.fn().mockResolvedValue('spoken'),cancelSpeech:vi.fn()}));
vi.mock('@/components/FlowerDisplay',async original=>({...await original<typeof import('@/components/FlowerDisplay')>(),default:()=> <div/>}));
afterEach(()=>{cleanup();localStorage.clear();vi.unstubAllGlobals();vi.restoreAllMocks();});
it('enters the English course from the normal game category menu and switches to counting',async()=>{
  localStorage.setItem('blomkampen.audioIntroSeen','1');
  vi.stubGlobal('Audio',class {play=vi.fn().mockResolvedValue(undefined);pause=vi.fn();});
  HTMLElement.prototype.hasPointerCapture=()=>false;HTMLElement.prototype.scrollIntoView=()=>{};
  render(<MemoryRouter><HangmanGame forcedLanguage="en"/></MemoryRouter>);
  fireEvent.click(screen.getByRole('button',{name:'All words'}));
  fireEvent.click(screen.getByRole('radio',{name:/Sound Games/}));
  fireEvent.click(screen.getByRole('button',{name:'Play Sound Games'}));
  expect(screen.getByRole('heading',{name:'What can you hear?'})).toBeTruthy();
  expect(screen.getByRole('button',{name:'Choose your practice'}).textContent).toContain('Step by step');
  expect(speakText).toHaveBeenCalledWith('What can you hear? Listen and choose a picture.','en', {
    exerciseId: expect.stringMatching(/^sound-play:en:.*:instruction$/),
  });
  fireEvent.click(screen.getByRole('button',{name:'Choose your practice'}));
  fireEvent.click(await screen.findByRole('button',{name:/Count words How many/}));
  expect(screen.getByRole('heading',{name:'Tap once per word'})).toBeTruthy();
  expect(screen.queryByText('Dogs bark.')).toBeNull();
},45000);
