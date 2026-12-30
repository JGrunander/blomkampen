import {it,expect} from 'vitest';
import {createRequire} from 'node:module';
import s1 from '../../content/source/icelandic-01.json';
import s2 from '../../content/source/icelandic-02.json';
import s3 from '../../content/source/icelandic-03.json';
import s4 from '../../content/source/icelandic-04.json';
import s5 from '../../content/source/icelandic-05.json';
import s6 from '../../content/source/icelandic-06.json';
import s7 from '../../content/source/icelandic-07.json';
import s8 from '../../content/source/icelandic-08.json';
import s9 from '../../content/source/icelandic-09.json';
import s10 from '../../content/source/icelandic-10.json';
import s11 from '../../content/source/icelandic-11.json';
import s14 from '../../content/source/icelandic-14.json';
import s12 from '../../content/source/icelandic-12.json';
import evidence from '../../content/source/icelandic-primary-evidence-13.json';
import {publishedCatalog} from '@/content/runtime';
import {languageOptions} from '@/content/languages';
const require=createRequire(import.meta.url);
const {compileSources,candidatePair,candidateAnswerMatches}=require('../../scripts/icelandic-source-01.cjs');
const {auditWithEvidence}=require('../../scripts/audit-icelandic-source-13.cjs');
const audit=(bank:unknown,sources:unknown[])=>auditWithEvidence(bank,sources,[s5,s10,s12],[evidence]);
const sources=[s1,s2,s3,s4,s6,s7,s8,s9,s11,s14],candidate=compileSources(sources,publishedCatalog);
for(const row of s14.rows){
 it(`preserves the selected answer,Unicode and level of ${row.displayWord}`,()=>{
  expect(candidateAnswerMatches(candidate,row.entryId,row.displayWord.toLocaleLowerCase('is-IS').normalize('NFD'))).toBe(true);
  expect(candidateAnswerMatches(candidate,row.entryId,'ANNAÐ ORÐ')).toBe(false);
  const plain=row.displayWord.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/Ð/g,'D').replace(/Æ/g,'AE');
  if(plain!==row.displayWord)expect(candidateAnswerMatches(candidate,row.entryId,plain)).toBe(false);
  expect(candidate.levels.is[row.entryId]).toEqual({word:row.displayWord,level:row.level});
 });
 for(const locale of s14.clueLocales)it(`resolves both staged ${locale} clues for ${row.displayWord}`,()=>{
  const pair=candidatePair(candidate,row.entryId,locale);
  expect(pair).toEqual(locale==='is'?{hint:row.hint,vagueHint:row.vagueHint}:row.hintTranslations[locale as keyof typeof row.hintTranslations]);
  expect(pair.hint).not.toBe(pair.vagueHint);
 });
}
for(const row of s14.rows)it(`preserves explicit grammatical number for ${row.displayWord}`,()=>{
 expect(candidate.entries.find((e:{entryId:string})=>e.entryId===row.entryId).grammaticalNumber).toBe(row.grammaticalNumber);
 expect(row.dictionary.externalEntryRead).toBe(false);
});
it('rejects invalid noun number while retaining the earlier singular default',()=>{
 const bad=structuredClone(s14);bad.rows[0].grammaticalNumber='invalid';expect(()=>compileSources([bad],publishedCatalog)).toThrow();
 for(const source of [s1,s2,s6])for(const row of source.rows)expect(candidate.entries.find((e:{entryId:string})=>e.entryId===row.entryId).grammaticalNumber).toBe('singular');
 expect(s14.rows.filter(r=>r.grammaticalNumber==='plural').map(r=>r.displayWord)).toEqual(['VAXLITIR','FRÍMÍNÚTUR']);
});
it('audits category/level/lexical coverage without granting acceptance or exposing Icelandic',()=>{
 const result=audit(publishedCatalog,sources);
 const {compileGrammar}=require('../../scripts/icelandic-grammar-source-05.cjs');
 const allEntries=[...candidate.entries,...compileGrammar(s5,candidate,publishedCatalog).entries,...compileGrammar(s10,candidate,publishedCatalog).entries,...compileGrammar(s12,candidate,publishedCatalog).entries];
 expect(result.candidateEntries).toBe(348);expect(result.vocabularyCandidates).toBe(312);expect(result.grammarCandidates).toBe(36);expect(result.candidateCluePairs).toBe(4524);
 expect(result.lexical).toEqual({noun:{candidates:224,primaryEvidence:63,open:161},verb:{candidates:32,primaryEvidence:25,open:7},adjective:{candidates:56,primaryEvidence:33,open:23}});
 expect(Object.values(result.levels).reduce((a,b)=>Number(a)+Number(b),0)).toBe(348);
 expect(result.ledger).toHaveLength(312);expect(new Set(result.ledger.map((r:{entryId:string})=>r.entryId)).size).toBe(312);
 expect(result.registeredCategoryInventory).toHaveLength(publishedCatalog.categories.length);
 // Two themes from December 2026 have only Swedish and English words so far.
  expect(result.unrepresentedCategoryIds.filter((id:string)=>!['time-weather','vehicles-town'].includes(id))).toHaveLength(52);
 expect(result.unacceptedEasyVocabularyAnswers).toBe(57);
 for(const [id,category] of Object.entries(result.categories) as Array<[string,{entryIds:string[];vocabulary:number;grammar:number}]>){
  expect(category.entryIds).toHaveLength(category.vocabulary+category.grammar);
  for(const entryId of category.entryIds)expect(allEntries.find((e:{entryId:string;categoryIds:string[]})=>e.entryId===entryId).categoryIds).toContain(id);
 }
 expect(result.targetAccepted).toBe(false);expect(result.publishedIcelandicEntries).toBe(0);expect(result.runtimeCatalogueEntries).toBe(publishedCatalog.entries.length);
 expect(languageOptions.some(o=>String(o.code)==='is')).toBe(false);
});
it('rejects inaccurate primary/open metadata counters',()=>{
 const bad=structuredClone(s14);bad.dictionaryReviewCounts.primaryLemmaGenderEvidenceRead++;
 expect(()=>audit(publishedCatalog,[s1,s2,s3,s4,s6,s7,s8,s9,s11,bad])).toThrow('primary evidence counter');
 const open=structuredClone(s4);open.lexicalEvidenceCounts.primarySelectedFormConfirmationOpen--;
 expect(()=>audit(publishedCatalog,[s1,s2,s3,open,s6,s7,s8,s9,s11,s14])).toThrow('open evidence counter');
});

it('keeps the water spring sense and explicit plural answers',()=>{
 const row=s14.rows.find(r=>r.reusedSupportEvidence.entryId==='legacy.en.0181');expect(row?.displayWord).toBe('UPPSPRETTA');expect(row?.hint).toContain('vatn');expect(s14.rows.some(r=>r.displayWord==='VOR')).toBe(false);
 for(const word of ['VAXLITIR','FRÍMÍNÚTUR'])expect(candidate.entries.find((e:{displayWord:string})=>e.displayWord===word).grammaticalNumber).toBe('plural');
});

it('documents the unmeasured cross-locale report total without changing audio acceptance',async()=>{
 const {default:work}=await import('../../docs/content-review/current-workstream.json');
 const {default:history}=await import('../../docs/content-review/overview-runs.json');
 const {default:icelandicPilot}=await import('@/content/icelandic-ordinary-pilot.json');
 const row=history.find(r=>r.id==='soundPlayCrossLocaleChallengeVoice01QA');
 expect(row?.baseTasks).toBe(null);expect(row?.counterScope).toContain('not measured');expect(row?.machineStructureAuditedExistingChallengeBaseTasks).toBe(465);expect(row?.actualAudioVerified).toBe(false);
 expect(()=>require('../../scripts/build-progress.cjs').assertRunMatches(work,history,publishedCatalog,icelandicPilot)).not.toThrow();
});
