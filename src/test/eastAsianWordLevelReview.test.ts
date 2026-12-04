import connectors09 from '../../content/source/connectors-09-2026-11-04.json';
import pronouns08 from '../../content/source/pronouns-08-2026-11-04.json';
import connectors from '../../content/source/connectors-06-2026-11-03.json';
import {describe,expect,it} from 'vitest';
import manifest from '@/content/word-levels.json';
import zh from '../../docs/content-review/word-level-review-zh-Hans-2026-11-03.json';
import ja from '../../docs/content-review/word-level-review-ja-2026-11-03.json';
import ko from '../../docs/content-review/word-level-review-ko-2026-11-03.json';
import expansion from '../../content/source/pronouns-05-2026-11-03.json';
describe('complete script-specific word level assessments',()=>{
 for(const [lang,audit,count,maxEasy] of [['zh-Hans',zh,1241,2],['ja',ja,1256,4],['ko',ko,1252,3]] as const){
  it(`${lang} covers every exact answer once and respects knowledge/grammar floors`,()=>{
   const table=manifest[lang] as Record<string,{word:string;level:string}>;
   expect(audit.decisions).toHaveLength(count);
   expect(new Set(audit.decisions.map(d=>d.entryId)).size).toBe(count);
   expect([...audit.decisions.map(d=>d.entryId),...pronouns08.entries.filter(e=>e.language===lang).map(e=>e.entryId),...connectors09.entries.filter(e=>e.language===lang).map(e=>e.entryId),...connectors.entries.filter(e=>e.language===lang).map(e=>e.entryId),...expansion.entries.filter(e=>e.language===lang).map(e=>e.entryId)].sort()).toEqual(Object.keys(table).sort());
   for(const d of audit.decisions){
    expect(table[d.entryId]).toEqual({word:d.word,level:d.level});
    const e=d.reviewInput as {exerciseType:string;practiceKind?:string};
    const n=Number(d.entryId.match(/^shared.next\.(\d+)\./)?.[1]);
    if(d.level==='easy')expect([...d.word].length).toBeLessThanOrEqual(maxEasy);
    if(d.entryId.startsWith('geo.')||d.entryId.startsWith('pop.')||(n>=392&&n<=445)||e.exerciseType==='character-image'||e.practiceKind==='sentence-completion'||(e.exerciseType==='grammar-completion'&&e.practiceKind!=='word-recall'))expect(d.level).not.toBe('easy');
   }
  });
 }
 it('distinguishes familiar words, complex spelling and short grammatical answers',()=>{
  const lookup=(audit:typeof zh,word:string,type?:string)=>audit.decisions.filter(d=>d.word===word&&(!type||d.reviewInput.exerciseType===type));
  expect(lookup(zh,'猫')[0].level).toBe('easy');
  expect(lookup(zh,'蝴蝶')[0].level).toBe('medium');
  expect(lookup(zh,'鹳')[0].level).toBe('hard');
  expect(manifest['zh-Hans']['practice.zh-Hans.classifier-book'].level).toBe('medium');
  expect(manifest.ja['core.cat.ja']).toEqual({word:'ねこ',level:'easy'});
  expect(ja.decisions.find(d=>d.word==='ぎゅうにゅう')?.level).toBe('medium');
  expect(manifest.ja['practice.ja.object-particle']).toEqual({word:'を',level:'medium'});
  expect(manifest.ko['core.cat.ko']).toEqual({word:'고양이',level:'easy'});
  expect(ko.decisions.find(d=>d.word==='읽다')?.level).toBe('medium');
  expect(ko.decisions.find(d=>d.word==='꿰매다')?.level).toBe('hard');
  expect(manifest.ko['practice.ko.subject-consonant']).toEqual({word:'이',level:'medium'});
 });
});
