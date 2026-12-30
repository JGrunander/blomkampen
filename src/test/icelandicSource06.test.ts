import {it,expect} from 'vitest';
import {createRequire} from 'node:module';
import s1 from '../../content/source/icelandic-01.json';
import s2 from '../../content/source/icelandic-02.json';
import s3 from '../../content/source/icelandic-03.json';
import s4 from '../../content/source/icelandic-04.json';
import s5 from '../../content/source/icelandic-05.json';
import s6 from '../../content/source/icelandic-06.json';
import evidence from '../../docs/content-review/icelandic-primary-evidence-06.json';
import {publishedCatalog} from '@/content/runtime';
import {languageOptions} from '@/content/languages';
const require=createRequire(import.meta.url);
const {compileSources,candidatePair,candidateAnswerMatches}=require('../../scripts/icelandic-source-01.cjs');
const {audit}=require('../../scripts/audit-icelandic-source-06.cjs');
const sources=[s1,s2,s3,s4,s6],candidate=compileSources(sources,publishedCatalog);
for(const row of s6.rows){
 it(`preserves the selected answer,Unicode and level of ${row.displayWord}`,()=>{
  expect(candidateAnswerMatches(candidate,row.entryId,row.displayWord.toLocaleLowerCase('is-IS').normalize('NFD'))).toBe(true);
  expect(candidateAnswerMatches(candidate,row.entryId,'ANNAÐ ORÐ')).toBe(false);
  const plain=row.displayWord.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/Ð/g,'D').replace(/Æ/g,'AE');
  if(plain!==row.displayWord)expect(candidateAnswerMatches(candidate,row.entryId,plain)).toBe(false);
  expect(candidate.levels.is[row.entryId]).toEqual({word:row.displayWord,level:row.level});
 });
 for(const locale of s6.clueLocales)it(`resolves both staged ${locale} clues for ${row.displayWord}`,()=>{
  const pair=candidatePair(candidate,row.entryId,locale);
  expect(pair).toEqual(locale==='is'?{hint:row.hint,vagueHint:row.vagueHint}:row.hintTranslations[locale as keyof typeof row.hintTranslations]);
  expect(pair.hint).not.toBe(pair.vagueHint);
 });
}
for(const item of evidence.rows)it(`limits the observed primary fact for ${item.word}`,()=>{
 const row=sources.flatMap(s=>s.rows as Array<Record<string,unknown>>).find(r=>r.entryId===item.entryId)!;
 expect(row.displayWord).toBe(item.word);expect(row.partOfSpeech).toBe(item.partOfSpeech);
 if(item.partOfSpeech==='noun'){
  expect(row.grammaticalGender).toBe(item.gender);
  const d=row.dictionary as Record<string,unknown>;
  expect(d.primaryLemmaGenderEvidenceRead).toBe(true);expect(d.primaryLemmaGenderEvidenceSource).toBe(item.url);expect(d.externalEntryRead).toBe(false);
 }else{const d=row.lexicalEvidence as Record<string,unknown>;expect(d.primarySelectedFormRead).toBe(true);}
 expect(item.scope.length).toBeGreaterThan(20);expect(evidence.independentNativeAcceptance).toBe(false);
});
it('audits category/level/lexical coverage without granting acceptance or exposing Icelandic',()=>{
 const result=audit(publishedCatalog,sources,s5);
 const allEntries=[...candidate.entries,...require('../../scripts/icelandic-grammar-source-05.cjs').compileGrammar(s5,candidate,publishedCatalog).entries];
 expect(result.candidateEntries).toBe(180);expect(result.vocabularyCandidates).toBe(168);expect(result.grammarCandidates).toBe(12);expect(result.candidateCluePairs).toBe(2340);
 expect(result.lexical).toEqual({noun:{candidates:104,primaryEvidence:32,open:72},verb:{candidates:32,primaryEvidence:25,open:7},adjective:{candidates:32,primaryEvidence:4,open:28}});
 expect(Object.values(result.levels).reduce((a,b)=>Number(a)+Number(b),0)).toBe(180);
 expect(result.ledger).toHaveLength(168);expect(new Set(result.ledger.map((r:{entryId:string})=>r.entryId)).size).toBe(168);
 expect(result.registeredCategoryInventory).toHaveLength(publishedCatalog.categories.length);
 // Two themes from December 2026 have only Swedish and English words so far.
  expect(result.unrepresentedCategoryIds.filter((id:string)=>!['time-weather','vehicles-town'].includes(id))).toHaveLength(55);
 expect(result.unacceptedEasyVocabularyAnswers).toBe(27);
 for(const [id,category] of Object.entries(result.categories) as Array<[string,{entryIds:string[];vocabulary:number;grammar:number}]>){
  expect(category.entryIds).toHaveLength(category.vocabulary+category.grammar);
  for(const entryId of category.entryIds)expect(allEntries.find((e:{entryId:string;categoryIds:string[]})=>e.entryId===entryId).categoryIds).toContain(id);
 }
 expect(result.targetAccepted).toBe(false);expect(result.publishedIcelandicEntries).toBe(0);expect(result.runtimeCatalogueEntries).toBe(publishedCatalog.entries.length);
 expect(languageOptions.some(o=>String(o.code)==='is')).toBe(false);
});
it('rejects inaccurate primary/open metadata counters',()=>{
 const bad=structuredClone(s6);bad.dictionaryReviewCounts.primaryLemmaGenderEvidenceRead++;
 expect(()=>audit(publishedCatalog,[s1,s2,s3,s4,bad],s5)).toThrow('primary evidence counter');
 const open=structuredClone(s4);open.lexicalEvidenceCounts.primarySelectedFormConfirmationOpen--;
 expect(()=>audit(publishedCatalog,[s1,s2,s3,open,s6],s5)).toThrow('open evidence counter');
});
