import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
vi.stubGlobal('ResizeObserver',class{observe(){}unobserve(){}disconnect(){}});
vi.mock('@/hooks/useLetterSounds',()=>({useLetterSounds:()=>({playCorrectSound:vi.fn(),playWrongSound:vi.fn()})}));
vi.mock('@/components/WordDisplay',()=>({default:(p:{word:string;guessedLetters:Set<string>})=><output data-testid="vocabulary-round">{p.word}:{[...p.guessedLetters].join('')}</output>}));
afterEach(()=>{cleanup();localStorage.clear();window.history.replaceState({},'','/');});
it.each(['easy','hard']as const)('plays Japanese sitting-down action with independent Danish %s clues',mode=>{
 localStorage.setItem('blomkampen.audioIntroSeen','1');window.history.replaceState({},'','/?entry=beginner.ja.20261104.basic.verb.sit');render(<MemoryRouter><HangmanGame forcedLanguage="ja" forcedHintLanguage="da" initialHintDifficulty={mode}/></MemoryRouter>);expect(screen.getByTestId('vocabulary-round').textContent).toBe('すわる:');expect(screen.getByText(mode==='easy'?/At sætte sig ned på en stol/:/Du står foran en stol/)).toBeTruthy();for(const key of ['す','わ','る'])fireEvent.keyDown(window,{key});expect(screen.getByTestId('vocabulary-round').textContent).toBe('すわる:すわる');
});
