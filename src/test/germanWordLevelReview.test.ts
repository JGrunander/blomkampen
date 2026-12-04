import connectors09 from '../../content/source/connectors-09-2026-11-04.json';
import pronouns07 from '../../content/source/pronouns-07-2026-11-03.json';
import connectors from '../../content/source/connectors-06-2026-11-03.json';
import {describe,expect,it} from 'vitest';
import manifest from '@/content/word-levels.json';
import first from '../../docs/content-review/word-level-review-de-01-2026-11-03.json';
import second from '../../docs/content-review/word-level-review-de-02-2026-11-03.json';
import last from '../../docs/content-review/word-level-review-de-03-2026-11-03.json';

describe('complete German level review',()=>{
 it('covers every manifest entry exactly once with an exact answer guard',()=>{
  const decisions=[...first.decisions,...second.decisions,...last.decisions];
  expect(decisions).toHaveLength(1363);
  expect(new Set(decisions.map(d=>d.entryId)).size).toBe(1363);
  expect([...decisions.map(d=>d.entryId),...pronouns07.entries.filter(e=>e.language==='de').map(e=>e.entryId),...connectors09.entries.filter(e=>e.language==='de').map(e=>e.entryId),...connectors.entries.filter(e=>e.language==='de').map(e=>e.entryId)].sort()).toEqual(Object.keys(manifest.de).sort());
  for(const d of decisions){
   expect((manifest.de as Record<string,unknown>)[d.entryId]).toEqual({word:d.word,level:d.level});
   if(d.level==='easy')expect([...d.word].length).toBeLessThanOrEqual(4);
  }
 });
 it('keeps grammar and geography out of Easy and includes build-added exercises',()=>{
  const table=manifest.de as Record<string,{word:string;level:string}>;
  for(const d of last.decisions){
   if(d.entryId.startsWith('geo.') || (d.reviewInput as {practiceKind?:string}).practiceKind==='sentence-completion')expect(d.level).not.toBe('easy');
  }
  expect(table['wordclass.foundation.de.pronoun.speaker'].level).toBe('medium');
  expect(table['wordclass.capacity.20261101.de.10'].level).toBe('hard');
  expect(table['practice.de.article-masculine'].level).toBe('medium');
  expect(table['wordclass.20261101.de.adjective.017.0'].level).toBe('easy');
 });
});
