import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {eligibleGameplayWords,isSeparateLevelWord,wordMatchesFilter} from '@/utils/wordSelection';
import {exerciseHint} from '@/content/exercises';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {answerMatches} from '@/content/answers';
import source from '../../content/source/danish-87.json';
it('plays10 new lexical answers with independent levels and120 two-clue language directions',()=>{
 const words=publishedWords('da'),alphabet=new Set(alphabetFor('da'));expect(words).toHaveLength(1529);let n=0;for(const r of source.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!,w=words.find(w=>w.entryId===e.entryId)!;expect(gameplayWordLevel(w,'da')).toBe(r.level);expect(isWordSolved(w.word,alphabet),e.entryId).toBe(true);expect(answerMatches(e,w.word.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);expect(isSeparateLevelWord(w)).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:false})).toBe(true);for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p?.hint,e.entryId+'/'+l).toBeTruthy();expect(p.hint).not.toBe(p.vagueHint);for(const text of [p.hint,p.vagueHint])expect(text.toUpperCase().match(/[\p{L}\p{M}]+/gu)||[]).not.toContain(e.displayWord);n++;}}expect(n).toBe(120);const easy=eligibleGameplayWords(words,'easy','da');expect(easy).toHaveLength(400);expect(new Set(easy.map(w=>w.word)).size).toBe(400);expect(words.filter(isSeparateLevelWord)).toHaveLength(6);
});
it('keeps singular body parts distinct from material tissue and the existing broader neck meaning',()=>{const rows=source.rows;const e=(word:string)=>rows.find(r=>r.entry.displayWord===word)!.entry;expect(e('NAKKE').hint).toContain('bageste');expect(e('NÆSEBOR').grammaticalGender).toBe('neuter');expect(e('TANDKØD').grammaticalGender).toBe('neuter');for(const word of ['HUD','TANDKØD'])expect(e(word)).not.toHaveProperty('grammaticalNumber');expect(e('LÆBE').grammaticalNumber).toBe('singular');expect(e('RYG').vagueHint.toUpperCase()).not.toContain('RYG');expect(rows.filter(r=>r.level==='easy')).toHaveLength(3);expect(rows.filter(r=>r.level==='medium')).toHaveLength(5);expect(rows.filter(r=>r.level==='hard')).toHaveLength(2);});
