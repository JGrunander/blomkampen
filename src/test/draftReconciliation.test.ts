import {describe,it,expect} from 'vitest';
import {catalog} from '@/content/catalog';
import {draftDifferences,reconcileDraft} from '@/content/draftReconciliation';
describe('explicit reconciliation of old local drafts',()=>{
 it('keeps current additions and changes unless the editor explicitly chooses a local record',()=>{
  const first=catalog.entries[0],second=catalog.entries[1];
  const local={...catalog,entries:[{...first,hint:'Local hint'},second]};
  const current={...catalog,entries:[{...first,hint:'New shared hint'},{...second,hint:'Another shared change'},...catalog.entries.slice(2)]};
  expect(draftDifferences(local,current)).toHaveLength(2);
  const result=reconcileDraft(local,current,new Set(['entry:'+first.entryId]));
  expect(result.entries).toHaveLength(current.entries.length);
  expect(result.entries[0].hint).toBe('Local hint');
  expect(result.entries[0].reviewStatus).toBe('draft');
  expect(result.entries[1].hint).toBe('Another shared change');
 });
 it('ignores object key order and requires explicit category changes',()=>{
  const category=catalog.categories[0];
  const local={...catalog,categories:[{...category,labels:{...category.labels,sv:'Changed'}}]};
  expect(reconcileDraft(local,catalog,new Set()).categories).toEqual(catalog.categories);
  expect(reconcileDraft(local,catalog,new Set(['category:'+category.id])).categories[0].labels.sv).toBe('Changed');
  const reordered={...catalog,entries:catalog.entries.map(({entryId,...rest})=>({...rest,entryId}))};
  expect(draftDifferences(reordered,catalog)).toEqual([]);
 });
});
