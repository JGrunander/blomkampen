import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import Keyboard from '@/components/Keyboard';
import HangmanGame from '@/components/HangmanGame';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {alphabetFor,guessLetters} from '@/utils/gameLanguageRules';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
vi.stubGlobal('ResizeObserver',class{observe(){}unobserve(){}disconnect(){}});
vi.mock('@/hooks/useLetterSounds',()=>({useLetterSounds:()=>({playCorrectSound:vi.fn(),playWrongSound:vi.fn()})}));
vi.mock('@/components/WordDisplay',()=>({default:(p:{word:string;guessedLetters:Set<string>})=><output data-testid="round-state">{p.word}:{[...p.guessedLetters].join('')}</output>}));
afterEach(()=>{cleanup();localStorage.clear();});
const entry=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
const renderKeyboard=(language:'nb'|'fi'|'sv')=>render(<Keyboard language={language} guessedLetters={new Set()} correctLetters={new Set()} onGuess={vi.fn()} disabled={false} letterSize={1} rowCount={3} onRowCountChange={vi.fn()} userSetRowCount/>);
it('keeps all four complete Norwegian place/landmark spellings with exact hard decisions and existing identities',()=>{
 for(const [id,word]of [['geo.capital.BR.sv.nb','BRASÍLIA'],['geo.capital.RO.sv.nb','BUCUREȘTI'],['geo.capital.MD.sv.nb','CHIȘINĂU'],['building.brasilia-cathedral.nb','KATEDRALEN I BRASÍLIA']]){const e=entry(id),w=publishedWords('nb').find(w=>w.entryId===id)!;expect(e.acceptedAnswers).toEqual([word]);expect(w.word).toBe(word);expect(gameplayWordLevel(w,'nb')).toBe('hard');expect(e.inputAlphabetId).toBe('nb');}
 expect(publishedWords('nb').find(w=>w.word==='CHIȘINĂU')?.geoEntityId).toBe('capital:MD');expect(entry('building.brasilia-cathedral.nb').requiredMediaId).toBe('building.brasilia-cathedral');
});
it('keeps published alphabet metadata and the valid input alphabets synchronized',()=>{
 expect(publishedCatalog.languageVariants.nb.alphabet).toBe(alphabetFor('nb'));expect(publishedCatalog.languageVariants.fi.alphabet).toBe(alphabetFor('fi'));
 for(const language of ['nb','fi']as const){expect(new Set(alphabetFor(language)).size).toBe(35);for(const l of ['Ș','Ă','Í'])expect(alphabetFor(language)).toContain(l);}
 expect(guessLetters('S','nb')).toEqual(['S']);expect(guessLetters('A','fi')).toEqual(['A']);expect(guessLetters('I','nb')).toEqual(['I']);
});
it.each(['nb','fi']as const)('renders every %s input key in both the alphabetical and QWERTY layouts',language=>{
 renderKeyboard(language);const expected=Array.from(alphabetFor(language));
 for(const letter of expected)expect(screen.getByRole('button',{name:letter,exact:true})).toBeTruthy();
 expect(screen.getAllByTestId('letter-row').flatMap(row=>Array.from(row.querySelectorAll('button')))).toHaveLength(35);
 fireEvent.click(screen.getByRole('button',{name:/ABCD/}));
 for(const letter of expected)expect(screen.getByRole('button',{name:letter,exact:true})).toBeTruthy();
 expect(screen.getAllByTestId('letter-row').flatMap(row=>Array.from(row.querySelectorAll('button')))).toHaveLength(35);
});
it.each(['nb','fi']as const)('accepts actual Unicode key events and on-screen place-name letters in a %s round',language=>{
 localStorage.setItem('blomkampen.audioIntroSeen','1');
 render(<MemoryRouter><HangmanGame forcedLanguage={language} customWords={[{word:'CHIȘINĂU',hint:'En hovedstad.',vagueHint:'En by.',category:'Ord',difficulty:'easy'}]}/></MemoryRouter>);
 fireEvent.keyDown(window,{key:'s'});expect(screen.getByTestId('round-state').textContent?.split(':')[1]).toBe('S');
 fireEvent.keyDown(window,{key:'ș'});fireEvent.click(screen.getByRole('button',{name:'Ă',exact:true}));fireEvent.click(screen.getByRole('button',{name:/ABCD/}));fireEvent.click(screen.getByRole('button',{name:'Í',exact:true}));
 expect(screen.getByTestId('round-state').textContent?.split(':')[1]).toBe('SȘĂÍ');
});
it('preserves the Swedish 29 visible keys and its existing E/É guessing rule in both layouts',()=>{
 renderKeyboard('sv');for(let i=0;i<2;i++){expect(screen.getAllByTestId('letter-row').flatMap(row=>Array.from(row.querySelectorAll('button')))).toHaveLength(29);expect(screen.queryByRole('button',{name:'É',exact:true})).toBeNull();expect(screen.queryByRole('button',{name:'Ș',exact:true})).toBeNull();if(i===0)fireEvent.click(screen.getByRole('button',{name:/ABCD/}));}
 expect(guessLetters('E','sv')).toEqual(['E','É']);
});
it('corrects country-clue references without changing Brazilian adjectives and resolves real foreign clues for the corrected words',()=>{
 expect(entry('geo.country.RO.sv.nb').hint).toContain('București');expect(entry('geo.country.MD.sv.nb').hint).toContain('Chișinău');expect(entry('geo.capital.BJ.sv.nb').vagueHint).toContain('brasiliansk kirke');
 const w=publishedWords('nb').find(w=>w.word==='BRASÍLIA')!;expect(getHintInLanguage(w,'nb','en').hint).toContain('Norwegian city name');expect(getHintInLanguage(w,'nb','ja').vagueHint).toContain('ノルウェー語');
});
