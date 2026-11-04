import connectors09 from '../../content/source/connectors-09-2026-11-04.json';
import pronouns07 from '../../content/source/pronouns-07-2026-11-03.json';
import connectors from '../../content/source/connectors-06-2026-11-03.json';
import {describe,expect,it} from 'vitest';
import manifest from '@/content/word-levels.json';
import audit from '../../docs/content-review/word-level-review-fr-2026-11-03.json';
describe('complete French level review',()=>{
 it('covers all 1425 entries exactly once and keeps grammar above Easy',()=>{
  const table=manifest.fr as Record<string,{word:string;level:string}>;
  expect(audit.decisions).toHaveLength(1425);
  expect(new Set(audit.decisions.map(d=>d.entryId)).size).toBe(1425);
  expect([...audit.decisions.map(d=>d.entryId),...pronouns07.entries.filter(e=>e.language==='fr').map(e=>e.entryId),...connectors09.entries.filter(e=>e.language==='fr').map(e=>e.entryId),...connectors.entries.filter(e=>e.language==='fr').map(e=>e.entryId)].sort()).toEqual(Object.keys(table).sort());
  for(const d of audit.decisions){
   expect(table[d.entryId]).toEqual({word:d.word,level:d.level});
   if(d.level==='easy')expect([...d.word].length).toBeLessThanOrEqual(4);
   if(d.entryId.startsWith('geo.')||d.entryId.startsWith('practice.')||(d.reviewInput as {practiceKind?:string}).practiceKind==='sentence-completion')expect(d.level).not.toBe('easy');
  }
 });
 it('retains ligatures, accents and apostrophes and distinguishes grammatical use',()=>{
  const table=manifest.fr as Record<string,{word:string;level:string}>;
  expect(table['core.egg.fr']).toEqual({word:'ŒUF',level:'medium'});
  expect(table['shared-game.bicycle.fr']).toEqual({word:'VÉLO',level:'easy'});
  expect(table['practice.fr.elision']).toEqual({word:"L'",level:'medium'});
  expect(table['extension.fr.sv.0069'].level).toBe('medium');
  expect(table['practice.fr.agreement-orange'].level).toBe('hard');
  expect(table['wordclass.foundation.fr.pronoun.speaker'].level).toBe('medium');
 });
});
