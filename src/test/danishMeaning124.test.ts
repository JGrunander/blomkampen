import {latestClue} from './readClues';
import continuation130 from '../../content/source/danish-130.json';
// Frozen historical totals exclude the128 noun and129 definite-form IDs; current totals are checked by the latest block.
import {it,expect} from 'vitest';
import s from '../../content/source/danish-124.json';
import {formatHintText} from '@/content/hintOrthography';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
const entry=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
const pair=(id:string,l:any)=>exerciseHint(publishedCatalog,entry(id),l)!;
it('keeps the broad break meanings separate from a specific snapping action and unusable toy',()=>{
 expect(pair('vocabulary.fi.20261105.verb.break','en').hint).toContain('object break');
 expect(pair('sync.nb.49.056','da').hint).toContain('holde op med at virke');
 expect(pair('danish.selected.action.snap','en').hint).toContain('bending');
 expect(pair('danish.selected.action.destroy','en').hint).toContain('no longer');
 expect(entry('danish.selected.action.destroy').translationEntryIds?.nb).toBeUndefined();
});
it('distinguishes a continuous shiny decoration from loose strips, craft particles and a paper chain',()=>{
 expect(pair('extension.fr.sv.0324','da').hint).toContain('lang, bøjelig');
 expect(pair('legacy.sv.0324.fi','da').hint).toContain('lang, bøjelig');
 expect(pair('danish.holiday.scope.1','fr').hint).toContain('lamelles');
 expect(pair('danish.semantic.91.05','en').hint).toContain('particles');
 expect(pair('danish.context.101.garland','en').hint).toContain('connected chain');
 expect(equivalentEntry(publishedCatalog,entry('legacy.sv.0324.fi'),'da')).toBeNull();
 expect(equivalentEntry(publishedCatalog,entry('legacy.sv.0324'),'fi')).toBeNull();
});
it('preserves every reviewed source answer and its native clues while all twelve clue choices resolve',()=>{
 for(const o of s.originalEntries){const e=entry(o.entryId);expect(e.acceptedAnswers).toEqual(o.acceptedAnswers);expect(e.categoryIds).toEqual(o.categoryIds);expect(e.hint).toBe(latestClue(e,'hint',formatHintText(o.hint,o.language as any)));expect(e.vagueHint).toBe(latestClue(e,'vagueHint',formatHintText(o.vagueHint,o.language as any)));}
 for(const id of s.reviewedIds)for(const l of Object.keys(publishedCatalog.languageVariants)){const p=pair(id,l);expect(p.hint).toBeTruthy();expect(p.vagueHint).toBeTruthy();expect(p.hint).not.toBe(p.vagueHint);}
 for(const r of s.changes){
  const own=entry(r.entryId),now=pair(r.entryId,r.language),counterpart=publishedCatalog.entries.find(e=>e.conceptId===own.conceptId&&e.language===r.language);
  // Between Swedish and English a copied clue follows its own word when that clue was read again.
  if(['sv','en'].includes(own.language)&&counterpart)for(const field of ['hint','vagueHint'] as const)expect([r.after[field],latestClue(counterpart,field,r.after[field])]).toContain(now[field]);
  else expect(now).toEqual(r.after);
 }
 expect(publishedWords('da').filter(w=>!continuation130.rows.some(r=>r.entry.entryId===w.entryId)).filter(w=>!w.entryId?.startsWith('da.grammar.129.')).filter(w=>w.entryId!=='danish.context.128.home-noun')).toHaveLength(1676);expect(s.newEntries).toBe(0);expect(s.reviewedPairs).toBe(216);expect(s.complete).toBe(false);
});
