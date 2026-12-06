import {it,expect} from 'vitest';
import {createRequire} from 'node:module';
import s1 from '../../content/source/icelandic-01.json';
import s2 from '../../content/source/icelandic-02.json';
import s3 from '../../content/source/icelandic-03.json';
import s4 from '../../content/source/icelandic-04.json';
import s5 from '../../content/source/icelandic-12.json';
import oldGrammar from '../../content/source/icelandic-05.json';
import s6 from '../../content/source/icelandic-06.json';
import s7 from '../../content/source/icelandic-07.json';
import s8 from '../../content/source/icelandic-08.json';
import s9 from '../../content/source/icelandic-09.json';
import previousGrammar from '../../content/source/icelandic-10.json';
import s11 from '../../content/source/icelandic-11.json';
import {publishedCatalog} from '@/content/runtime';
import {languageOptions} from '@/content/languages';
const require=createRequire(import.meta.url);
const {compileSources,candidateAnswerMatches}=require('../../scripts/icelandic-source-01.cjs');
const {compileGrammar}=require('../../scripts/icelandic-grammar-source-05.cjs');
const {exerciseHint}=require('../../scripts/content-tools.cjs').loadTS('src/content/exercises.ts');
const vocab=compileSources([s1,s2,s3,s4,s6,s7,s8,s9,s11],publishedCatalog),grammar=compileGrammar(s5,vocab,publishedCatalog);
for(const row of s5.rows){
 it(`accepts only the selected grammar answer ${row.displayWord}`,()=>{
  const e=grammar.entries.find((e:{entryId:string})=>e.entryId===row.entryId);
  const parent=vocab.entries.find((e:{entryId:string})=>e.entryId===row.baseEntryId);
  if(row.partOfSpeech==='noun'){expect(e.grammaticalGender).toBe(parent.grammaticalGender);expect(e.grammaticalNumber).toBe('plural');}
  expect(candidateAnswerMatches(grammar,row.entryId,row.displayWord.toLowerCase().normalize('NFD'))).toBe(true);
  expect(candidateAnswerMatches(grammar,row.entryId,row.parentLemma)).toBe(row.displayWord===row.parentLemma);
  const plain=row.displayWord.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(plain!==row.displayWord)expect(candidateAnswerMatches(grammar,row.entryId,plain)).toBe(false);
  expect(grammar.levels.is[row.entryId]).toEqual({word:row.displayWord,level:row.level});
 });
 for(const locale of s5.clueLocales)it(`uses the real ${locale} resolver for grammar ${row.displayWord}`,()=>{
  const e=grammar.entries.find((e:{entryId:string})=>e.entryId===row.entryId);
  const pair=exerciseHint(publishedCatalog,e,locale);expect(pair).toEqual(row.pairs[locale as keyof typeof row.pairs]);
  expect(pair.hint).toContain(row.parentLemma);expect(pair.hint).toContain(row.context);expect(pair.vagueHint).toContain(row.context);expect(pair.hint).not.toBe(pair.vagueHint);
  expect(pair.vagueHint).toContain(row.reusedSemanticFragments[locale as keyof typeof row.reusedSemanticFragments]);
 });
}
it('keeps12 verb drafts and280 vocabulary candidates outside runtime',()=>{
 expect(grammar.entries).toHaveLength(12);expect(vocab.entries).toHaveLength(280);expect(grammar.entries.every((e:{reviewStatus:string})=>e.reviewStatus==='draft')).toBe(true);
 expect(grammar.publishedEntries).toBe(0);expect(grammar.visibleInLanguageOptions).toBe(false);
 expect(new Set([...vocab.entries,...grammar.entries].map((e:{entryId:string})=>e.entryId)).size).toBe(292);
 expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedCatalog.entries.some(e=>String(e.language)==='is')).toBe(false);expect(languageOptions.some(o=>String(o.code)==='is')).toBe(false);
});
it('rejects missing parent identity,target decisions,locales or a damaged blank',()=>{
 for(const alter of [
  (s:typeof s5)=>{s.rows[0].baseEntryId='missing';},
  (s:typeof s5)=>{s.rows[0].parentLemma='ANNAÐ';},
  (s:typeof s5)=>{s.rows[0].target.grammaticalNumber='plural';},
  (s:typeof s5)=>{s.rows[0].context+=' ___';},
  (s:typeof s5)=>{s.rows[0].pairs.fi.vagueHint='Puuttuva konteksti.';},
  (s:typeof s5)=>{s.rows[0].reusedSemanticFragments.fi='Väärä merkitys.';},
  (s:typeof s5)=>{s.publishedEntries=12;},
  (s:typeof s5)=>{s.visibleInLanguageOptions=true;},
  (s:typeof s5)=>{s.sourcePairs=157;}
 ]){const bad=structuredClone(s5);alter(bad);expect(()=>compileGrammar(bad,vocab,publishedCatalog)).toThrow();}
});
it('audits three grammar blocks without duplicate IDs or contexts',()=>{
 const {auditGrammarBlocks}=require('../../scripts/audit-icelandic-source-10.cjs');
 const result=auditGrammarBlocks(publishedCatalog,[s1,s2,s3,s4,s6,s7,s8,s9,s11],[oldGrammar,previousGrammar,s5]);
 expect(result.candidateEntries).toBe(316);expect(result.grammarCandidates).toBe(36);expect(result.candidateCluePairs).toBe(4108);expect(result.grammarLedger).toHaveLength(36);expect(result.unacceptedEasyVocabularyAnswers).toBe(52);
 expect(()=>auditGrammarBlocks(publishedCatalog,[s1,s2,s3,s4,s6,s7,s8,s9,s11],[oldGrammar,previousGrammar,s5,s5])).toThrow();
});

it('repairs only the unmeasured regional report total without granting sound acceptance',async()=>{
 const {default:work}=await import('../../docs/content-review/current-workstream.json');
 const {default:history}=await import('../../docs/content-review/overview-runs.json');
 const {default:icelandicPilot}=await import('@/content/icelandic-ordinary-pilot.json');
 const {assertRunMatches}=require('../../scripts/build-progress.cjs');
 const row=history.find(r=>r.id==='soundPlayEnUS01RegionalChallengeReviewQueueQA');
 expect(row?.baseTasks).toBe(null);expect(row?.inheritedEnglishBaseTasks).toBe(34);expect(row?.regionAcceptedBaseTasks).toBe(0);
 expect(work.soundPlayContinuation.languages['en-US'].actualAudioVerified).toBe(false);
 expect(work.soundPlayContinuation.languages['en-US'].complete).toBe(false);
 expect(()=>assertRunMatches(work,history,publishedCatalog,icelandicPilot)).not.toThrow();
});
