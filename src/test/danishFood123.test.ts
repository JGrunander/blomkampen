import {latestClue} from './readClues';
import continuation130 from '../../content/source/danish-130.json';
// Frozen historical totals exclude the128 noun and129 definite-form IDs; current totals are checked by the latest block.
import {it,expect} from 'vitest';
import s from '../../content/source/danish-123.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
const entry=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
const pair=(id:string,l:any)=>exerciseHint(publishedCatalog,entry(id),l)!;
it('keeps singular and plural food answers aligned with independent clue languages',()=>{
 expect(pair('danish.vocabulary.0124','sv').hint).toContain('En liten');
 expect(pair('legacy.sv.0124','en').hint).toContain('Small round portions');
 expect(pair('legacy.sv.0124','da').hint).toContain('Små runde');
 expect(entry('danish.vocabulary.0124').acceptedAnswers).toEqual(['KØDBOLLE']);
 expect(pair('da.grammar.expansion.05.01','en').hint).toContain('indefinite plural');
 expect(pair('da.grammar.expansion.05.17','en').hint).toContain('definite plural');
});
it('distinguishes open toppings from a filling enclosed by bread without adding duplicate answers',()=>{
 expect(pair('legacy.sv.0125','en').hint).toContain('on top');
 expect(pair('legacy.en.0125','sv').hint).toContain('mellan');
 expect(equivalentEntry(publishedCatalog,entry('legacy.en.0125'),'sv')).toBeNull();
 expect(equivalentEntry(publishedCatalog,entry('legacy.sv.0125'),'en')).toBeNull();
 expect(pair('legacy.sv.0613','en').hint).toContain('patty');
 expect(pair('danish.food.14','en').hint).toContain('bread roll');
 expect(pair('danish.beginner.88.05','en').hint).toContain('slice of meat');
 expect(publishedWords('da').filter(w=>!continuation130.rows.some(r=>r.entry.entryId===w.entryId)).filter(w=>!w.entryId?.startsWith('da.grammar.129.')).filter(w=>w.entryId!=='danish.context.128.home-noun')).toHaveLength(1676);expect(s.newEntries).toBe(0);
});
it('preserves source answers, categories and native clues while every reviewed language pair resolves',()=>{
 for(const o of s.originalEntries){const e=entry(o.entryId);expect(e.acceptedAnswers).toEqual(o.acceptedAnswers);expect(e.categoryIds).toEqual(o.categoryIds);expect(e.hint).toBe(latestClue(e,'hint',o.hint));expect(e.vagueHint).toBe(latestClue(e,'vagueHint',o.vagueHint));}
 for(const id of s.reviewedIds)for(const l of Object.keys(publishedCatalog.languageVariants)){const p=pair(id,l);expect(p.hint).toBeTruthy();expect(p.vagueHint).toBeTruthy();expect(p.hint).not.toBe(p.vagueHint);}
 for(const r of s.changes)expect(pair(r.entryId,r.language)).toEqual(r.after);
 expect(s.reviewedPairs).toBe(576);expect(s.complete).toBe(false);
});
