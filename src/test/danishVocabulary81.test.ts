import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {eligibleGameplayWords,isSeparateLevelWord,wordMatchesFilter} from '@/utils/wordSelection';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {answerMatches} from '@/content/answers';
import source from '../../content/source/danish-81.json';
it('plays35 distinct new native contexts with independent levels,12 clue choices and the existing Danish keyboard',()=>{
 const words=publishedWords('da'),alphabet=new Set(alphabetFor('da'));expect(words).toHaveLength(1366);expect(alphabet.size).toBe(32);let n=0;for(const r of source.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!,w=words.find(w=>w.entryId===e.entryId)!;expect(gameplayWordLevel(w,'da')).toBe(r.level);expect(isWordSolved(w.word,alphabet),e.entryId).toBe(true);expect(answerMatches(e,w.word.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p?.hint,e.entryId+'/'+l).toBeTruthy();expect(p.hint).not.toBe(p.vagueHint);for(const text of [p.hint,p.vagueHint])expect(text.toUpperCase().match(/[\p{L}\p{M}]+/gu)||[]).not.toContain(e.displayWord);n++;}}expect(n).toBe(420);const easy=eligibleGameplayWords(words,'easy','da');expect(easy).toHaveLength(349);expect(new Set(easy.map(w=>w.word)).size).toBe(349);expect(words.filter(isSeparateLevelWord)).toHaveLength(6);for(const w of words.filter(isSeparateLevelWord))expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(false);
});
it('keeps direction/location,straw/hay and cardinal/ordinal answers in separate exact contexts',()=>{
 const entry=(word:string)=>publishedCatalog.entries.find(e=>e.entryId===source.rows.find(r=>r.entry.displayWord===word)!.entry.entryId)!;
 for(const [direction,location] of [['IND','INDE'],['UD','UDE']]){expect(answerMatches(entry(direction),location,publishedCatalog.languageVariants.da)).toBe(false);expect(answerMatches(entry(location),direction,publishedCatalog.languageVariants.da)).toBe(false);expect(entry(direction).partOfSpeech).toBe('adverb');expect(entry(location).partOfSpeech).toBe('adverb');}
 expect(entry('HALM').grammaticalNumber).toBeUndefined();expect(answerMatches(entry('HALM'),'HØ',publishedCatalog.languageVariants.da)).toBe(false);expect(entry('TORV').grammaticalGender).toBe('neuter');expect(entry('SKI').grammaticalNumber).toBe('singular');
 const ordinal=entry('HUNDREDE'),cardinal=publishedCatalog.entries.find(e=>e.entryId==='danish.number.100')!;expect(ordinal.conceptId).toBe('math.ordinal.100');expect(cardinal.conceptId).toBe('math.cardinal.100');expect(ordinal.categoryIds).toEqual(['math-ordinals']);expect(ordinal.hint).not.toBe(cardinal.hint);for(const e of publishedCatalog.entries.filter(e=>e.conceptId==='math.ordinal.100'&&e.language!=='da'))expect(equivalentEntry(publishedCatalog,e,'da')?.entryId).toBe(ordinal.entryId);
});
