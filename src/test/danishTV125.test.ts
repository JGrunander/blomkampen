import {latestClue} from './readClues';
import later136 from '../../content/source/danish-136.json';
const later136Ids=new Set(later136.rows.map(r=>r.entry.entryId));
import later135 from '../../content/source/danish-135.json';
const later135Ids=new Set(later135.rows.map(r=>r.entry.entryId));
import latest133 from '../../content/source/danish-133.json';
import continuation130 from '../../content/source/danish-130.json';
// Frozen historical totals exclude the128 noun and129 definite-form IDs; current totals are checked by the latest block.
import {it,expect} from 'vitest';
import s from '../../content/source/danish-125.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {formatHintText} from '@/content/hintOrthography';
const entry=(id:string)=>publishedCatalog.entries.find(e=>e.entryId===id)!;
const pair=(id:string,l:any)=>exerciseHint(publishedCatalog,entry(id),l)!;
it('keeps US, German and Finnish singing contests distinct in Danish clues',()=>{
 for(const l of ['en','sr','es','fr','zh-Hans','ja','ko']){expect(pair('pop.tv.idol.'+l,'da').hint).toContain('amerikansk');expect(pair('pop.tv.idol.'+l,'da').hint).toContain('Kelly Clarkson');}
 expect(pair('pop.tv.idol.de','da').hint).toContain('Alexander Klaws');expect(pair('pop.tv.idol.de','da').hint).toContain('tysk');
 expect(pair('pop.tv.idol.fi','da').vagueHint).toContain('Hanna Pakarinen');
 expect(pair('pop.tv.talang.sv.nb','da').hint).toContain('svenske');
});
it('clarifies local titles without inferring every programme country from its answer language',()=>{
 expect(pair('pop.image.legomasters.fi','da').hint).toContain('finske');expect(pair('pop.image.maskedsinger.fi','da').hint).toContain('finske');expect(pair('pop.tv.talang.fr','da').hint).toContain('franske');expect(pair('pop.tv.talang.zh-Hans','da').hint).toContain('kinesiske');
 expect(entry('danish.tv.94.10').acceptedAnswers).toEqual(['DANMARK HAR TALENT']);expect(entry('danish.tv.5').acceptedAnswers).toEqual(['MASKORAMA']);
 expect(publishedWords('da').filter(w=>!later136Ids.has(w.entryId!)).filter(w=>!later135Ids.has(w.entryId!)).filter(w=>!continuation130.rows.some(r=>r.entry.entryId===w.entryId)).filter(w=>!w.entryId?.startsWith('da.grammar.129.')).filter(w=>w.entryId!=='danish.context.128.home-noun')).toHaveLength(1676);expect(s.newEntries).toBe(0);expect(s.complete).toBe(false);
});
it('preserves source answers and source clues while every specifically reviewed pair resolves',()=>{
 for(const o of s.originalEntries){const e=entry(o.entryId);expect(e.acceptedAnswers).toEqual(o.acceptedAnswers);expect(e.categoryIds).toEqual(o.categoryIds);expect(e.requiredMediaId).toBe((o as any).requiredMediaId);expect(e.hint).toBe(latestClue(e,'hint',formatHintText(o.hint,o.language as any)));expect(e.vagueHint).toBe(latestClue(e,'vagueHint',formatHintText(o.vagueHint,o.language as any)));}
 for(const r of s.reviewed){const p=pair(r.entryId,r.language);const update=r.language==='da'?latest133.changes.find(c=>c.entryId===r.entryId):undefined;if(update)expect(update.before).toEqual(r.pair);const expected=update?.after??r.pair;const e=entry(r.entryId),own=e.language===r.language;for(const field of ['hint','vagueHint'] as const){const text=formatHintText(expected[field],r.language as any);expect(p[field]).toBe(own?latestClue(e,field,text):text);}}
 expect(new Set(s.reviewed.map(r=>r.entryId+'/'+r.language)).size).toBe(148);
});
