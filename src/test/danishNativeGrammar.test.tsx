import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import type {ContentLanguage} from '@/content/validation';
import {gameplayWordLevel,wordLevelDecisions} from '@/utils/wordLevels';
import {wordMatchesFilter,eligibleGameplayWords} from '@/utils/wordSelection';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import source from '../../content/source/danish-52.json';
vi.stubGlobal('ResizeObserver',class{observe(){}unobserve(){}disconnect(){}});
vi.mock('@/hooks/useLetterSounds',()=>({useLetterSounds:()=>({playCorrectSound:vi.fn(),playWrongSound:vi.fn()})}));
vi.mock('@/components/WordDisplay',()=>({default:(p:{word:string;guessedLetters:Set<string>})=><output data-testid="grammar-round">{p.word}:{[...p.guessedLetters].join('')}</output>}));
afterEach(()=>{cleanup();localStorage.clear();window.history.replaceState({},'','/');});
const entry=(key:string)=>publishedCatalog.entries.find(e=>e.entryId==='practice.da.'+key)!;
it('keeps every native Danish sentence and its two specific clues in all twelve languages',()=>{
 for(const n of source.entries){const e=entry(n.entryId.replace('practice.da.',''));expect(e.exercisePrompt).toBe(n.prompt);expect(e.partOfSpeech).toBe(n.partOfSpeech);expect(e.acceptedAnswers).toEqual([n.word]);expect(e.practiceKind).toBe('sentence-completion');expect(e.exerciseType).toBe('grammar-completion');expect(e.exercisePrompt!.match(/___/g)).toHaveLength(1);for(const l of Object.keys(publishedCatalog.languageVariants)as ContentLanguage[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p.hint).toBe(n.clues[l].hint+'\n'+n.prompt);expect(p.vagueHint).toBe(n.clues[l].vagueHint+'\n'+n.prompt);expect(p.hint).not.toBe(p.vagueHint);if(l!=='da')expect(equivalentEntry(publishedCatalog,e,l)).toBeNull();}}
});
it('assesses each exact form and makes all grammar eligible under its own category and All',()=>{
 const words=publishedWords('da').filter(w=>w.entryId?.startsWith('practice.da.'));expect(words).toHaveLength(27);expect(words.filter(w=>gameplayWordLevel(w,'da')==='medium')).toHaveLength(18);expect(words.filter(w=>gameplayWordLevel(w,'da')==='hard')).toHaveLength(9);for(const w of words){expect(wordMatchesFilter(w,{type:'all'})).toBe(true);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:practice-wordclasses'})).toBe(true);expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(wordLevelDecisions.da[w.entryId!].word).toBe(w.word);expect(w.category).toBe('Grammatik i sætninger');expect(publishedWords('da').filter(x=>x.word===w.word)).toHaveLength(1);}expect(eligibleGameplayWords(words,'easy','da')).toHaveLength(0);expect(eligibleGameplayWords(words,'medium','da')).toHaveLength(18);expect(eligibleGameplayWords(words,'hard','da')).toHaveLength(9);
});
it('teaches Danish morphology and word order without importing Bokmål forms or duplicating lexical answers',()=>{
 for(const[k,w]of [['def-book','BOGEN'],['plural-child','BØRN'],['plural-book','BØGER'],['plural-chair','STOLE'],['little-plural','SMÅ'],['demonstrative-neuter','DETTE'],['perfect-go','GÅET'],['object-me','MIG'],['object-us','OS'],['reflexive-possessive','SIT'],['infinitive-marker','AT'],['modal','VÆRE']])expect(entry(k).displayWord).toBe(w);expect(entry('perfect-go').exercisePrompt).toContain('er ___ hjem');expect(entry('reflexive-possessive').exercisePrompt).toContain('pakker ___ udstyr');expect(entry('subordinate-negation').exercisePrompt).toContain('at hun ___ kommer');expect(entry('main-clause-v2').exercisePrompt).toContain('I dag ___ vi');expect(entry('modal').exercisePrompt).not.toContain('være');expect(exerciseHint(publishedCatalog,entry('plural-child'),'en')!.vagueHint).toContain('changes its vowel');expect(exerciseHint(publishedCatalog,entry('def-book'),'ko')!.hint).toContain('bog의');expect(exerciseHint(publishedCatalog,entry('def-book'),'en')!.hint).not.toContain('a-form');expect(publishedWords('da').filter(w=>w.word==='LILLE')).toHaveLength(1);expect(publishedWords('da').filter(w=>w.word==='LÆSE')).toHaveLength(1);expect(publishedCatalog.entries.find(e=>e.entryId==='practice.nb.perfect-go')?.displayWord).toBe('GÅTT');
});
it.each(['easy','hard']as const)('plays the actual Danish BØRN round with %s English clue support',(clueMode)=>{
 localStorage.setItem('blomkampen.audioIntroSeen','1');window.history.replaceState({},'','/?entry=practice.da.plural-child');render(<MemoryRouter><HangmanGame forcedLanguage="da" forcedHintLanguage="en" initialHintDifficulty={clueMode}/></MemoryRouter>);expect(screen.getByTestId('grammar-round').textContent).toContain('BØRN:');expect(screen.getByText(/Tre ___ leger i haven/)).toBeTruthy();for(const key of ['b','ø','r','n'])fireEvent.keyDown(window,{key});expect(screen.getByTestId('grammar-round').textContent).toBe('BØRN:BØRN');
});
