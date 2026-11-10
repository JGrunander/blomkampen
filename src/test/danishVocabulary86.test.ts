import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {eligibleGameplayWords,isSeparateLevelWord,wordMatchesFilter} from '@/utils/wordSelection';
import {exerciseHint} from '@/content/exercises';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {answerMatches} from '@/content/answers';
import source from '../../content/source/danish-86.json';
it('plays16 new lexical answers with independent levels and192 two-clue language directions',()=>{
 const words=publishedWords('da'),alphabet=new Set(alphabetFor('da'));expect(words).toHaveLength(1517);let n=0;for(const r of source.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!,w=words.find(w=>w.entryId===e.entryId)!;expect(gameplayWordLevel(w,'da')).toBe(r.level);expect(isWordSolved(w.word,alphabet),e.entryId).toBe(true);expect(answerMatches(e,w.word.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);expect(isSeparateLevelWord(w)).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:false})).toBe(true);for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p?.hint,e.entryId+'/'+l).toBeTruthy();expect(p.hint).not.toBe(p.vagueHint);for(const text of [p.hint,p.vagueHint])expect(text.toUpperCase().match(/[\p{L}\p{M}]+/gu)||[]).not.toContain(e.displayWord);n++;}}expect(n).toBe(192);const easy=eligibleGameplayWords(words,'easy','da');expect(easy).toHaveLength(400);expect(new Set(easy.map(w=>w.word)).size).toBe(400);expect(words.filter(isSeparateLevelWord)).toHaveLength(6);
});
it('retains garden-bed,moss and facial-hair senses without invented counted material units',()=>{const e=(w:string)=>publishedCatalog.entries.find(e=>e.entryId===source.rows.find(r=>r.entry.displayWord===w)!.entry.entryId)!;expect(e('BED').hint).toContain('jord');expect(e('MOS').hint).toContain('planter');expect(e('SKÆG').hint).toContain('hagen');for(const w of ['MOS','KORN','SKÆG','STØJ','BARK'])expect(e(w).grammaticalNumber).toBeUndefined();for(const w of ['BED','HEGN','MOS','KORN','SKÆG'])expect(e(w).grammaticalGender).toBe('neuter');expect(e('LÅGE').hint).toContain('lille dør');expect(e('PORT').hint).toContain('stor indgang');});
