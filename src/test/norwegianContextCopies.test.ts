import {latestAnswer} from './readClues';
import meanings from '../../content/source/norwegian-bokmal-65.json';
import {expect,it} from 'vitest';
import contexts from '../../content/source/norwegian-bokmal-63.json';
import copies from '../../content/source/norwegian-bokmal-64.json';
import {publishedCatalog} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {formatEntryHint} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
it('preserves answer identity and both temporal/spatial contexts with explicit selected-context Norwegian targets',()=>{
 let count=0;
 for(const r of contexts.entries){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,r.expectedAnswer));expect(equivalentEntry(publishedCatalog,e,'nb')?.entryId).toBe(meanings.links.find(x=>x.entryId===e.entryId)!.targetEntryId);
 for(const [l,p] of Object.entries(r.pairs)){const lang=l as ContentLanguage;expect(exerciseHint(publishedCatalog,e,lang)).toEqual({hint:formatEntryHint(p.hint,e,lang),vagueHint:formatEntryHint(p.vagueHint,e,lang)});expect(p.hint).not.toBe(p.vagueHint);expect(p.hint.toUpperCase()).not.toContain(r.expectedAnswer);count++;}}
 expect(count).toBe(28);
});
it('propagates all reviewed noun-agreement copies while preserving the direct clue and exact answer',()=>{
 expect(copies.entries).toHaveLength(136);expect(new Set(copies.entries.map(r=>r.entryId)).size).toBe(109);
 for(const r of copies.entries){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;const l=r.clueLanguage as ContentLanguage;expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,r.expectedAnswer));expect(r.pair.hint).toBe(r.expectedPair.hint);expect(exerciseHint(publishedCatalog,e,l)).toEqual({hint:formatEntryHint(r.pair.hint,e,l),vagueHint:formatEntryHint(r.pair.vagueHint,e,l)});}
});
it('uses German singular scissors, French plural scissors and Spanish feminine nouns in Norwegian rounds',()=>{
 const e=publishedCatalog.entries.find(e=>e.entryId==='beginner.sv.20261104.noun.11.nb')!;
 expect(exerciseHint(publishedCatalog,e,'de')?.vagueHint).toContain('du sie');expect(exerciseHint(publishedCatalog,e,'fr')?.vagueHint).toContain('les ouvrent');expect(exerciseHint(publishedCatalog,e,'es')?.vagueHint).toContain('las abren');
 const box=publishedCatalog.entries.find(e=>e.entryId==='sync.nb.54.003')!;expect(exerciseHint(publishedCatalog,box,'fr')?.vagueHint).toMatch(/^Elle/);
});
