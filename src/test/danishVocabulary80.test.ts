import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {eligibleGameplayWords,isSeparateLevelWord,wordMatchesFilter} from '@/utils/wordSelection';
import {exerciseHint} from '@/content/exercises';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {answerMatches} from '@/content/answers';
import source from '../../content/source/danish-80.json';
it('plays eleven additional native nouns with exact independent levels and132 clue directions',()=>{
 const words=publishedWords('da'),alphabet=new Set(alphabetFor('da'));expect(words).toHaveLength(1406);let n=0;for(const r of source.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!,w=words.find(w=>w.entryId===e.entryId)!;expect(e.exerciseType).toBe('vocabulary');expect(gameplayWordLevel(w,'da')).toBe(r.level);expect(isWordSolved(w.word,alphabet),e.entryId).toBe(true);expect(answerMatches(e,w.word.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p?.hint,e.entryId+'/'+l).toBeTruthy();expect(p.hint).not.toBe(p.vagueHint);for(const text of [p.hint,p.vagueHint])expect(text.toUpperCase().match(/[\p{L}\p{M}]+/gu)||[]).not.toContain(e.displayWord);n++;}}expect(n).toBe(132);const easy=eligibleGameplayWords(words,'easy','da');expect(easy).toHaveLength(368);expect(new Set(easy.map(w=>w.word)).size).toBe(368);
});
it('treats the ordinary baby object and generic tower as vocabulary while preserving all six separate exceptions',()=>{
 const words=publishedWords('da');for(const word of ['SUT','TÅRN']){const w=words.find(w=>w.word===word)!;expect(isSeparateLevelWord(w)).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:false})).toBe(true);}const separate=words.filter(isSeparateLevelWord);expect(separate).toHaveLength(6);for(const w of separate)expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(false);const hay=publishedCatalog.entries.find(e=>e.entryId===source.rows.find(r=>r.entry.displayWord==='HØ')!.entry.entryId)!;expect(hay.grammaticalGender).toBe('neuter');expect(hay.grammaticalNumber).toBeUndefined();
});
