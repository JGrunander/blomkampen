import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {eligibleGameplayWords,isSeparateLevelWord,wordMatchesFilter} from '@/utils/wordSelection';
import {exerciseHint} from '@/content/exercises';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {answerMatches} from '@/content/answers';
import source from '../../content/source/danish-88.json';
it('plays30 new lexical answers with independent levels and360 two-clue language directions',()=>{
 const words=publishedWords('da'),alphabet=new Set(alphabetFor('da'));expect(words).toHaveLength(1446);let n=0;for(const r of source.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!,w=words.find(w=>w.entryId===e.entryId)!;expect(gameplayWordLevel(w,'da')).toBe(r.level);expect(isWordSolved(w.word,alphabet),e.entryId).toBe(true);expect(answerMatches(e,w.word.toLowerCase(),publishedCatalog.languageVariants.da)).toBe(true);expect(isSeparateLevelWord(w)).toBe(false);expect(wordMatchesFilter(w,{type:'all',includeThemes:false})).toBe(true);for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p?.hint,e.entryId+'/'+l).toBeTruthy();expect(p.hint).not.toBe(p.vagueHint);for(const text of [p.hint,p.vagueHint])expect(text.toUpperCase().match(/[\p{L}\p{M}]+/gu)||[]).not.toContain(e.displayWord);n++;}}expect(n).toBe(360);const easy=eligibleGameplayWords(words,'easy','da');expect(easy).toHaveLength(380);expect(new Set(easy.map(w=>w.word)).size).toBe(380);expect(words.filter(isSeparateLevelWord)).toHaveLength(6);
});
it('keeps food material genders and countable room/bird senses explicit',()=>{const rows=source.rows,e=(word:string)=>rows.find(r=>r.entry.displayWord===word)!.entry;for(const w of ['SUKKER','PEBER','MEL']){expect(e(w).grammaticalGender).toBe('neuter');expect(e(w)).not.toHaveProperty('grammaticalNumber');}for(const w of ['RUM','BAD','TOILET','RUGBRØD'])expect(e(w).grammaticalGender).toBe('neuter');expect(e('HAVE').partOfSpeech).toBe('noun');expect(e('HAVE').hint).toContain('jord');expect(e('BLÅMEJSE').hint).toContain('blå isse');expect(e('HJORT').hint).toContain('hannen');expect(e('MUR').hint.toUpperCase()).not.toContain('MUR');expect(e('REOL').hint).toContain('flere hylder');});
