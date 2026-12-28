import {clueReplacement} from './readClues';
import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
import {publishedCatalog} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import source from '../../content/source/danish-54.json';
vi.stubGlobal('ResizeObserver',class{observe(){}unobserve(){}disconnect(){}});
vi.mock('@/hooks/useLetterSounds',()=>({useLetterSounds:()=>({playCorrectSound:vi.fn(),playWrongSound:vi.fn()})}));
vi.mock('@/components/WordDisplay',()=>({default:(p:{word:string;guessedLetters:Set<string>})=><output data-testid="tense-round">{p.word}:{[...p.guessedLetters].join('')}</output>}));
afterEach(()=>{cleanup();localStorage.clear();window.history.replaceState({},'','/');});
it('uses Danish support for all60 original native tense contexts without substituting Danish answers',()=>{
 expect(source.incomingClues).toHaveLength(60);for(const n of source.incomingClues){const e=publishedCatalog.entries.find(e=>e.entryId===n.entryId)!;expect(e.displayWord).toBe(n.expectedAnswer);expect(e.acceptedAnswers).toEqual([n.expectedAnswer]);expect(e.language).toBe(n.originalLanguage);expect(e.exerciseType).toBe(n.originalType);const replaced=clueReplacement(e.entryId,'vagueHint');expect(replaced?.previous??e.vagueHint).toContain(n.originalSentence);if(replaced)expect(e.vagueHint).toBe(replaced.reviewed);const p=exerciseHint(publishedCatalog,e,'da')!;expect(p.hint).toBe(n.pair.hint);expect(p.vagueHint).toBe(n.pair.vagueHint);expect(p.hint).not.toBe(p.vagueHint);}
});
it('retains present,ing,past and Serbian gender/number distinctions in the actual lookup path',()=>{
 const pair=(id:string)=>exerciseHint(publishedCatalog,publishedCatalog.entries.find(e=>e.entryId===id)!,'da')!;expect(pair('legacy.sv.0368').hint).toContain('nutid');expect(pair('legacy.en.0368').hint).toContain('simple past');expect(pair('legacy.en.0367').hint).toContain('ing-form');expect(pair('legacy.en.0372').hint).toContain('/red/');expect(pair('legacy.sr.0370').hint).toContain('tredje person flertal');expect(pair('legacy.sr.0371').hint).toContain('hunkøn ental');expect(pair('legacy.sr.0366').hint).toContain('hankøn ental');expect(pair('legacy.sr.0381').vagueHint).toContain('Дечак се сада ___');
});
it.each(['easy','hard']as const)('plays original English RAN with independent Danish %s support',(mode)=>{
 localStorage.setItem('blomkampen.audioIntroSeen','1');window.history.replaceState({},'','/?entry=legacy.en.0366');render(<MemoryRouter><HangmanGame forcedLanguage="en" forcedHintLanguage="da" initialHintDifficulty={mode}/></MemoryRouter>);expect(screen.getByTestId('tense-round').textContent).toBe('RAN:');expect(screen.getByText(mode==='easy'?/Svar på engelsk med verbets datid/:/Handlingen er afsluttet i fortiden/)).toBeTruthy();for(const key of ['r','a','n'])fireEvent.keyDown(window,{key});expect(screen.getByTestId('tense-round').textContent).toBe('RAN:RAN');
});
