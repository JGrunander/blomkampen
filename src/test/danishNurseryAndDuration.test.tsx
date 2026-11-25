import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import HangmanGame from '@/components/HangmanGame';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import type {ContentLanguage} from '@/content/validation';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {wordMatchesFilter} from '@/utils/wordSelection';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {renderLyricGap} from '@/utils/lyricGap';
import source from '../../content/source/danish-53.json';
vi.stubGlobal('ResizeObserver',class{observe(){}unobserve(){}disconnect(){}});
vi.mock('@/hooks/useLetterSounds',()=>({useLetterSounds:()=>({playCorrectSound:vi.fn(),playWrongSound:vi.fn()})}));
afterEach(()=>{cleanup();localStorage.clear();window.history.replaceState({},'','/');});
it('keeps four source-checked native Danish song gaps and the separate Danish duration exercise',()=>{
 const lyrics=source.entries.filter(e=>e.exerciseType==='nursery-lyric');expect(lyrics).toHaveLength(4);for(const n of source.entries){const e=publishedCatalog.entries.find(e=>e.entryId===n.entryId)!,w=publishedWords('da').find(w=>w.entryId===n.entryId)!;expect(publishedWords('da').filter(x=>x.word===n.word)).toHaveLength(1);expect(isWordSolved(w.word,new Set(alphabetFor('da')))).toBe(true);expect(gameplayWordLevel(w,'da')).toBe(n.level);expect(wordMatchesFilter(w,{type:'all'})).toBe(n.exerciseType!=='nursery-lyric');for(const l of Object.keys(publishedCatalog.languageVariants)as ContentLanguage[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p.hint).toBe(n.clues[l].hint+(n.exerciseType==='grammar-completion'?'\n'+n.prompt:''));expect(p.vagueHint).toBe(n.clues[l].vagueHint+(n.exerciseType==='grammar-completion'?'\n'+n.prompt:''));expect(p.hint).not.toBe(p.vagueHint);}if(n.exerciseType==='nursery-lyric'){expect(e.lyricPrompt).toBe(n.prompt);expect(e.lyricPrompt!.match(/＿+/gu)).toHaveLength(1);expect(e.lyricPrompt!.toUpperCase()).not.toContain(n.word);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-4261726e7669736f72'})).toBe(true);}else{expect(e.exercisePrompt).toBe(n.prompt);expect(equivalentEntry(publishedCatalog,e,'nb')).toBeNull();}}
 expect(publishedWords('da').filter(w=>w.exerciseType==='nursery-lyric')).toHaveLength(4);
});
it('fills all six selected incoming Danish clues while keeping original Norwegian answers and contexts',()=>{
 for(const n of source.incomingClues){const e=publishedCatalog.entries.find(e=>e.entryId===n.entryId)!;expect(e.displayWord).toBe(n.expectedAnswer);expect(e.hintTranslations!.da).toEqual(n.pair);const p=exerciseHint(publishedCatalog,e,'da')!;expect(p.hint).toBe(n.pair.hint);expect(p.vagueHint).toBe(n.pair.vagueHint);}expect(publishedWords('da').filter(w=>w.word==='HUNDREDE')).toHaveLength(2);expect(publishedCatalog.entries.find(e=>e.entryId==='shared.expression.throughout-time.nb')?.acceptedAnswers).toEqual(['GJENNOM HELE']);
});
it('reveals guessed letters inside the lyric without masking or changing the rest of the line',()=>{
 expect(renderLyricGap('Mester Jakob, ＿＿＿ du?','SOVER',new Set())).toBe('Mester Jakob, ＿＿＿ du?');expect(renderLyricGap('Mester Jakob, ＿＿＿ du?','SOVER',new Set(['S']))).toBe('Mester Jakob, S＿＿＿＿ du?');expect(renderLyricGap('Mester Jakob, ＿＿＿ du?','SOVER',new Set(['X']))).toBe('Mester Jakob, ＿＿＿ du?');expect(renderLyricGap('Mester Jakob, ＿＿＿ du?','SOVER',new Set(),true)).toBe('Mester Jakob, SOVER du?');expect(renderLyricGap('C’est ＿＿＿.','L’AMI',new Set(['L','A']))).toBe('C’est L’A＿＿.');expect(renderLyricGap('これは＿＿＿。','ねこ',new Set(['ね']))).toBe('これはね＿。');expect(renderLyricGap('＿＿＿, ＿＿＿, ＿＿＿.','PÍO',new Set(['P','O']))).toBe('P＿O, P＿O, P＿O.');expect(renderLyricGap('＿＿＿＿＿＿-vous ? ＿＿＿＿＿＿-vous ?','DORMEZ',new Set(['D']))).toBe('D＿＿＿＿＿-vous ? D＿＿＿＿＿-vous ?');expect(renderLyricGap(undefined,'SOVER',new Set())).toBeUndefined();
});
it('updates the actual Danish lyric line as physical guesses arrive in the ordinary game',()=>{
 localStorage.setItem('blomkampen.audioIntroSeen','1');window.history.replaceState({},'','/?entry=nursery.lyric.da-jakob.sleep.da');render(<MemoryRouter><HangmanGame forcedLanguage="da" forcedHintLanguage="en"/></MemoryRouter>);expect(screen.getByTestId('nursery-missing-line').textContent).toBe('Mester Jakob, ＿＿＿ du?');fireEvent.keyDown(window,{key:'s'});expect(screen.getByTestId('nursery-missing-line').textContent).toBe('Mester Jakob, S＿＿＿＿ du?');for(const key of ['o','v','e','r'])fireEvent.keyDown(window,{key});expect(screen.getByTestId('nursery-missing-line').textContent).toBe('Mester Jakob, SOVER du?');
});
