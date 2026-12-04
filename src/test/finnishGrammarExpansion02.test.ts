import {expect,it} from 'vitest';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {exerciseHint} from '@/content/exercises';
import source from '../../content/source/finnish-grammar-expansion-02.json';
it('plays all reviewed syödä present and mennä past forms with Finnish input and individual levels',()=>{
 expect(source.rows.map(r=>r.entry.acceptedAnswers[0])).toEqual(['SYÖN','SYÖT','SYÖ','SYÖMME','SYÖTTE','SYÖVÄT','MENIN','MENIT','MENI','MENIMME','MENITTE','MENIVÄT','LUE','KIRJOITA','SYÖ','JUO','MENE','TULE','OTA','ANNA','HALUA','NÄE','TEE','OLE']);
 const words=publishedWords('fi');for(const r of source.rows){const word=words.find(w=>w.entryId===r.entry.entryId)!;expect(word.exerciseType).toBe('grammar-completion');expect(gameplayWordLevel(word,'fi')).toBe(r.level);expect(isWordSolved(word.word,new Set(alphabetFor('fi')))).toBe(true);expect(word.inputAlphabetId).toBe('fi');}
});
it('keeps Finnish context and distinct direct and vague choices for all288 clue-language lookups',()=>{
 let n=0;for(const r of source.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!;for(const language of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,language)!;expect(p.hint).not.toBe(p.vagueHint);expect(p.hint).toContain(String.fromCharCode(10));expect(p.vagueHint).toContain(String.fromCharCode(10));expect(p.hint.endsWith(e.exercisePrompt!)).toBe(true);expect(p.vagueHint?.endsWith(e.exercisePrompt!)).toBe(true);n++;}}expect(n).toBe(288);
});
