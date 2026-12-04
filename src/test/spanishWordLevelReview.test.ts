import connectors09 from '../../content/source/connectors-09-2026-11-04.json';
import pronouns07 from '../../content/source/pronouns-07-2026-11-03.json';
import connectors from '../../content/source/connectors-06-2026-11-03.json';
import {describe,expect,it} from 'vitest';
import manifest from '@/content/word-levels.json';
import audit from '../../docs/content-review/word-level-review-es-2026-11-03.json';

describe('complete Spanish level review',()=>{
 it('covers all 1355 entries exactly once with matching answers',()=>{
  const table=manifest.es as Record<string,{word:string;level:string}>;
  expect(audit.decisions).toHaveLength(1355);
  expect(new Set(audit.decisions.map(d=>d.entryId)).size).toBe(1355);
  expect([...audit.decisions.map(d=>d.entryId),...pronouns07.entries.filter(e=>e.language==='es').map(e=>e.entryId),...connectors09.entries.filter(e=>e.language==='es').map(e=>e.entryId),...connectors.entries.filter(e=>e.language==='es').map(e=>e.entryId)].sort()).toEqual(Object.keys(table).sort());
  for(const d of audit.decisions){
   expect(table[d.entryId]).toEqual({word:d.word,level:d.level});
   if(d.level==='easy')expect([...d.word].length).toBeLessThanOrEqual(4);
   if(d.entryId.startsWith('geo.')||d.entryId.startsWith('practice.')||(d.reviewInput as {practiceKind?:string}).practiceKind==='sentence-completion')expect(d.level).not.toBe('easy');
  }
 });
 it('preserves accents, distinguishes meaning and includes foundation grammar',()=>{
  const table=manifest.es as Record<string,{word:string;level:string}>;
  expect(table['subject.animal.monkey.es'].level).toBe('easy');
  expect(table['subject.clothing.coveralls.es'].level).toBe('medium');
  expect(table['subject.animal.owl.es']).toEqual({word:'BÚHO',level:'medium'});
  expect(table['wordclass.foundation.es.pronoun.speaker'].level).toBe('medium');
  expect(table['wordclass.expansion.20261103.04.es.reflexive'].level).toBe('hard');
 });
});
