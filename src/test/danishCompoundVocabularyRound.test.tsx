import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
vi.stubGlobal('ResizeObserver',class{observe(){}unobserve(){}disconnect(){}});
vi.mock('@/hooks/useLetterSounds',()=>({useLetterSounds:()=>({playCorrectSound:vi.fn(),playWrongSound:vi.fn()})}));
vi.mock('@/components/WordDisplay',()=>({default:(p:{word:string;guessedLetters:Set<string>})=><output data-testid="vocabulary-round">{p.word}:{[...p.guessedLetters].join('')}</output>}));
afterEach(()=>{cleanup();localStorage.clear();window.history.replaceState({},'','/');});
it.each(['easy','hard']as const)('plays an English hyphenated family word with independent Danish %s clues',mode=>{
 localStorage.setItem('blomkampen.audioIntroSeen','1');window.history.replaceState({},'','/?entry=legacy.en.0631');render(<MemoryRouter><HangmanGame forcedLanguage="en" forcedHintLanguage="da" initialHintDifficulty={mode}/></MemoryRouter>);expect(screen.getByTestId('vocabulary-round').textContent).toBe('MOTHER-IN-LAW:');expect(screen.getByText(mode==='easy'?/Moren til den person/:/Ved et bryllup får din nye/)).toBeTruthy();const keys=Array.from(new Set('MOTHERINLAW'));for(const key of keys)fireEvent.keyDown(window,{key:key.toLowerCase()});expect(screen.getByTestId('vocabulary-round').textContent).toBe('MOTHER-IN-LAW:'+keys.join(''));
});
