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
import s15 from '../../content/source/icelandic-15.json';
import s18 from '../../content/source/icelandic-18.json';
import s19 from '../../content/source/icelandic-19.json';
import s22 from '../../content/source/icelandic-22.json';
import s21 from '../../content/source/icelandic-21.json';
import evidence20 from '../../content/source/icelandic-primary-evidence-20.json';
import s16 from '../../content/source/icelandic-16.json';
import evidence17 from '../../content/source/icelandic-primary-evidence-17.json';
import s12 from '../../content/source/icelandic-12.json';
import evidence from '../../content/source/icelandic-primary-evidence-13.json';
import {publishedCatalog} from '@/content/runtime';
import {languageOptions} from '@/content/languages';
const require=createRequire(import.meta.url);
const {compileSources,candidatePair,candidateAnswerMatches}=require('../../scripts/icelandic-source-01.cjs');
const {auditWithEvidence}=require('../../scripts/audit-icelandic-source-13.cjs');
const audit=(bank:unknown,sources:unknown[])=>auditWithEvidence(bank,sources,[s5,s10,s12,s16,s21],[evidence,evidence17,evidence20]);
const sources=[s1,s2,s3,s4,s6,s7,s8,s9,s11,s14,s15,s18,s19,s22],candidate=compileSources(sources,publishedCatalog);
for(const row of s22.rows){
 it(`preserves the selected answer,Unicode and level of ${row.displayWord}`,()=>{
  expect(candidateAnswerMatches(candidate,row.entryId,row.displayWord.toLocaleLowerCase('is-IS').normalize('NFD'))).toBe(true);
  expect(candidateAnswerMatches(candidate,row.entryId,'ANNAÐ ORÐ')).toBe(false);
  const plain=row.displayWord.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/Ð/g,'D').replace(/Æ/g,'AE');
  if(plain!==row.displayWord)expect(candidateAnswerMatches(candidate,row.entryId,plain)).toBe(false);
  expect(candidate.levels.is[row.entryId]).toEqual({word:row.displayWord,level:row.level});
 });
 for(const locale of s22.clueLocales)it(`resolves both staged ${locale} clues for ${row.displayWord}`,()=>{
  const pair=candidatePair(candidate,row.entryId,locale);
  expect(pair).toEqual(locale==='is'?{hint:row.hint,vagueHint:row.vagueHint}:row.hintTranslations[locale as keyof typeof row.hintTranslations]);
  expect(pair.hint).not.toBe(pair.vagueHint);
 });
}
for(const row of s22.rows)it(`preserves explicit grammatical number for ${row.displayWord}`,()=>{
 expect(candidate.entries.find((e:{entryId:string})=>e.entryId===row.entryId).grammaticalNumber).toBe(row.grammaticalNumber);
 expect(row.dictionary.externalEntryRead).toBe(false);
});
it('rejects invalid noun number while retaining the earlier singular default',()=>{
 const bad=structuredClone(s22);bad.rows[0].grammaticalNumber='invalid';expect(()=>compileSources([bad],publishedCatalog)).toThrow();
 for(const source of [s1,s2,s6])for(const row of source.rows)expect(candidate.entries.find((e:{entryId:string})=>e.entryId===row.entryId).grammaticalNumber).toBe('singular');
 expect(s22.rows.filter(r=>r.grammaticalNumber==='plural').map(r=>r.displayWord)).toEqual([]);
});
it('audits category/level/lexical coverage without granting acceptance or exposing Icelandic',()=>{
 const result=audit(publishedCatalog,sources);
 const {compileGrammar}=require('../../scripts/icelandic-grammar-source-05.cjs');
 const allEntries=[...candidate.entries,...compileGrammar(s5,candidate,publishedCatalog).entries,...compileGrammar(s10,candidate,publishedCatalog).entries,...compileGrammar(s12,candidate,publishedCatalog).entries,...compileGrammar(s16,candidate,publishedCatalog).entries,...compileGrammar(s21,candidate,publishedCatalog).entries];
 expect(result.candidateEntries).toBe(484);expect(result.vocabularyCandidates).toBe(424);expect(result.grammarCandidates).toBe(60);expect(result.candidateCluePairs).toBe(6292);
 expect(result.lexical).toEqual({noun:{candidates:336,primaryEvidence:88,open:248},verb:{candidates:32,primaryEvidence:25,open:7},adjective:{candidates:56,primaryEvidence:35,open:21}});
 expect(Object.values(result.levels).reduce((a,b)=>Number(a)+Number(b),0)).toBe(484);
 expect(result.ledger).toHaveLength(424);expect(new Set(result.ledger.map((r:{entryId:string})=>r.entryId)).size).toBe(424);
 expect(result.registeredCategoryInventory).toHaveLength(publishedCatalog.categories.length);
 // Two themes from December 2026 have only Swedish and English words so far.
  expect(result.unrepresentedCategoryIds.filter((id:string)=>!['time-weather','vehicles-town'].includes(id))).toHaveLength(50);
 expect(result.unacceptedEasyVocabularyAnswers).toBe(80);
 for(const [id,category] of Object.entries(result.categories) as Array<[string,{entryIds:string[];vocabulary:number;grammar:number}]>){
  expect(category.entryIds).toHaveLength(category.vocabulary+category.grammar);
  for(const entryId of category.entryIds)expect(allEntries.find((e:{entryId:string;categoryIds:string[]})=>e.entryId===entryId).categoryIds).toContain(id);
 }
 expect(result.targetAccepted).toBe(false);expect(result.publishedIcelandicEntries).toBe(0);expect(result.runtimeCatalogueEntries).toBe(publishedCatalog.entries.length);
 expect(languageOptions.some(o=>String(o.code)==='is')).toBe(false);
});
it('rejects inaccurate primary/open metadata counters',()=>{
 const bad=structuredClone(s22);bad.dictionaryReviewCounts.primaryLemmaGenderEvidenceRead++;
 expect(()=>audit(publishedCatalog,[s1,s2,s3,s4,s6,s7,s8,s9,s11,s14,s15,s18,s19,bad])).toThrow('primary evidence counter');
 const open=structuredClone(s4);open.lexicalEvidenceCounts.primarySelectedFormConfirmationOpen--;
 expect(()=>audit(publishedCatalog,[s1,s2,s3,open,s6,s7,s8,s9,s11,s14,s15,s18,s19,s22])).toThrow('open evidence counter');
}, 20_000);

it('keeps scooter and binocular reference senses with explicit Icelandic number',()=>{
 const scooter=s22.rows.find(r=>r.displayWord==='HLAUPAHJÓL')!;
 expect(scooter.reusedSupportEvidence.answer).toBe('SCOOTER');expect(scooter.hint).toContain('öðrum fæti');
 const optic=s22.rows.find(r=>r.displayWord==='KÍKIR')!;
 expect(optic.reusedSupportEvidence.answer).toBe('BINOCULARS');expect(optic.grammaticalNumber).toBe('singular');
});
it('keeps the limited primary fact and avoids both known duplicate answers',()=>{
 expect(s22.rows.filter(r=>r.dictionary.primaryLemmaGenderEvidenceRead).map(r=>r.displayWord)).toEqual(['STRÆTÓ']);
 expect(s22.rows.some(r=>['FLAUTA','BÓKAHILLA'].includes(r.displayWord))).toBe(false);
 expect(s22.rows.find(r=>r.displayWord==='FINGRAFAR')?.reusedSupportEvidence.answer).toBe('FINGERPRINT');
 expect(s22.rows.find(r=>r.displayWord==='VITI')?.hint).toContain('skipum');
});
