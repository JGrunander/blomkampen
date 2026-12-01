import {describe,it,expect} from 'vitest';
import {createRequire} from 'node:module';
import ledger from '../../docs/content-review/is-acceptance-queue-2026-11-14.json';
const require=createRequire(import.meta.url);
const {load}=require('../../scripts/audit-icelandic-review-queue.cjs');
const {createIcelandicRehearsal}=require('../../scripts/rehearse-icelandic-oral-flow.cjs');
describe('Is11: source-only Icelandic round controls',()=>{
 it('keeps 204 tasks nonplayable with neither autoplay nor revealed cue',()=>{
  const s=createIcelandicRehearsal(load(),ledger);
  expect(s.sourceTaskCount).toBe(204);
  expect(ledger.tasks).toHaveLength(204);
  expect(s.current()).toMatchObject({canNext:true,autoplay:false,audioApproved:false,playable:false,cueTextVisible:false});
  expect(JSON.stringify(s.current())).not.toContain('Kötturinn sefur');
 });
 it('permits Next without a response',()=>{
  const s=createIcelandicRehearsal(load(),ledger);expect(s.next().id).not.toBe('is-sentence-001');
 });
 it('keeps options unchanged after answering and requesting replay',()=>{
  const s=createIcelandicRehearsal(load(),ledger);
  const p=s.current();s.answer('choice-1');
  expect(s.current().options).toEqual(p.options);
  expect(s.requestReplay().played).toBe(false);
 });
 it('offers placeholder images only until accepted',()=>{
  const s=createIcelandicRehearsal(load(),ledger);
  for(let i=0;i<83;i++)s.next();
  expect(s.current().options).toHaveLength(3);
  expect(s.current().options.every((o:any)=>o.type==='unapproved-picture-placeholder')).toBe(true);
 });
 it('visits all 204 tasks once on unanswered Next presses',()=>{
  const s=createIcelandicRehearsal(load(),ledger),seen=new Set<string>();
  for(let i=0;i<204;i++){
   const current=s.current();
   expect(current).toMatchObject({canNext:true,autoplay:false,audioApproved:false,playable:false,cueTextVisible:false,pictureRightsAccepted:false,realAudioPlayed:false});
   expect(seen.has(current.id)).toBe(false);
   seen.add(current.id);s.next();
  }
  expect(seen.size).toBe(204);
  expect([...seen].sort()).toEqual(ledger.tasks.map(task=>task.id).sort());
  expect(s.current().done).toBe(true);
 });
 it('rejects a ledger that pretends drafts are playable',()=>{
  const q=JSON.parse(JSON.stringify(ledger));q.activeInGame=true;
  expect(()=>createIcelandicRehearsal(load(),q)).toThrow(/cannot activate gameplay/);
 });
});