import {latestClues} from './readClues';
import {expect,it} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {eligibleGameplayWords,wordMatchesFilter,isSeparateLevelWord} from '@/utils/wordSelection';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import review from '../../content/source/danish-74.json';
const entry=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
it('offers each new answer in its own category and exact word level independently of24 clue-language choices',()=>{
 const words=publishedWords('da');
 for(const row of review.entries){const w=words.find(w=>w.entryId===row.entryId)!;expect(w.word).toBe(row.word);expect(words.filter(w=>w.word===row.word)).toHaveLength(1);expect(isSeparateLevelWord(w)).toBe(false);expect(wordMatchesFilter(w,{type:'all'})).toBe(true);expect(eligibleGameplayWords(words,row.level as 'easy'|'medium','da',{type:'category',categoryKey:'id:'+row.categoryIds[0]})).toContain(w);expect(eligibleGameplayWords([w],row.level==='easy'?'medium':'easy','da')).toHaveLength(0);
 for(const lang of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=getHintInLanguage(w,'da',lang);expect(p.translationAvailable).toBe(true);expect(p.hint).toBeTruthy();expect(p.vagueHint).not.toBe(p.hint);for(const hint of [p.hint,p.vagueHint])expect(gameplayWordLevel({...w,hint},'da')).toBe(row.level);}}
});
it('keeps mass wool separate from a singular profession and makes both answers solvable with the Danish keyboard',()=>{
 const wool=entry('danish.material.sheep-wool'),pastry=entry('danish.job.pastry-specialist');expect(wool.grammaticalGender).toBe('common');expect(wool.grammaticalNumber).toBeUndefined();expect(pastry.grammaticalGender).toBe('common');expect(pastry.grammaticalNumber).toBe('singular');for(const e of [wool,pastry]){for(const letter of e.displayWord)expect(alphabetFor('da')).toContain(letter);expect(isWordSolved(e.displayWord,new Set([...e.displayWord]))).toBe(true);expect(isWordSolved(e.displayWord,new Set())).toBe(false);}
});
it('resolves all56 reviewed incoming meanings without changing native answers or category exceptions',()=>{
 expect(review.bindings).toHaveLength(56);for(const p of review.bindings){const e=entry(p.entryId),t=equivalentEntry(publishedCatalog,e,'da');expect(e.displayWord).toBe(p.expectedAnswer);expect(t?.entryId).toBe(p.targetEntryId);expect(t?.displayWord).toBe(p.targetWord);expect(e.language).toBe(p.originalLanguage);expect(e.exerciseType).toBe(p.originalType);expect(exerciseHint(publishedCatalog,e,e.language)).toEqual(latestClues(e,{hint:p.originalHint,vagueHint:p.originalVagueHint}));}
});
it('does not confuse baker with pastry-maker,Christmas with Serbian New Year or definite-form questions with animal lemmas',()=>{
 const target=(id:string)=>equivalentEntry(publishedCatalog,entry(id),'da')?.displayWord;
 expect(target('legacy.en.0457')).toBe('BAGER');expect(target('legacy.sr.0457')).toBe('BAGER');expect(target('shared.next.0457.en')).toBe('KONDITOR');expect(target('legacy.sv.0457')).toBe('KONDITOR');expect(target('legacy.en.0455')).toBe('JULEMAND');expect(target('legacy.sr.0455')).not.toBe('JULEMAND');expect(target('legacy.sv.0454')).not.toBe('RÆV');expect(target('legacy.sv.0456')).not.toBe('BJØRN');
 for(const language of ['zh-Hans','ja','ko']){expect(target('shared.next.0454.'+language)).toBe('RÆV');expect(target('shared.next.0456.'+language)).toBe('BJØRN');}expect(target('legacy.en.0630')).toBe('KUNSTIG');
});
it('keeps both independent clue forms available for the two new words across all12 languages',()=>{
 let count=0;for(const r of review.entries)for(const lang of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,entry(r.entryId),lang)!;expect(p.hint).toBe(r.pairs[lang].hint);expect(p.vagueHint).toBe(r.pairs[lang].vagueHint);expect(p.hint).not.toBe(p.vagueHint);count++;}expect(count).toBe(24);
});
