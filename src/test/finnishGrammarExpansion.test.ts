import {expect,it} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {isWordSolved} from '@/utils/letterInput';
import source from '../../content/source/finnish-grammar-expansion-01.json';
it('publishes48 new native Finnish grammar IDs across8 areas with exact assessed levels',()=>{
 expect(source.rows).toHaveLength(48);expect(new Set(source.rows.map(r=>r.area)).size).toBe(8);const words=publishedWords('fi');for(const r of source.rows){const w=words.find(w=>w.entryId===r.entry.entryId)!;expect(w.exerciseType).toBe('grammar-completion');expect(w.inputAlphabetId).toBe('fi');expect(gameplayWordLevel(w,'fi')).toBe(r.level);expect(isWordSolved(w.word,new Set(alphabetFor('fi'))),w.word).toBe(true);}
});
it('keeps12 independent hint languages and both clue modes on every new task',()=>{
 let n=0;for(const r of source.rows){const e=publishedCatalog.entries.find(e=>e.entryId===r.entry.entryId)!;for(const l of Object.keys(publishedCatalog.languageVariants) as (keyof typeof publishedCatalog.languageVariants)[]){const p=exerciseHint(publishedCatalog,e,l)!;expect(p.hint).not.toBe(p.vagueHint);expect(p.hint).toContain(r.entry.exercisePrompt);expect(p.vagueHint).toContain(r.entry.exercisePrompt);n++;}}expect(n).toBe(576);
});
it('preserves native negation,stem changes and agreement rather than translating Swedish grammar',()=>{
 const answer=(area:string,i:number)=>source.rows.filter(r=>r.area===area)[i].entry.acceptedAnswers[0];expect(source.rows.filter(r=>r.area==='negative').map(r=>r.entry.acceptedAnswers[0])).toEqual(['EN','ET','EI','EMME','ETTE','EIVÄT']);expect(answer('plural',4)).toBe('LAPSET');expect(answer('genitive',4)).toBe('MIEHEN');expect(answer('agreement',3)).toBe('UUTTA');expect(answer('partitive',3)).toBe('LASTA');expect(source.rows.filter(r=>r.area==='location').map(r=>r.entry.acceptedAnswers[0])).toEqual(['LAUKUSSA','LAUKUSTA','LAUKKUUN','TUOLILLA','TUOLILTA','TUOLILLE']);
});
