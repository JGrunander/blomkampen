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
import {publishedCatalog} from '@/content/runtime';
import {languageOptions} from '@/content/languages';
const require=createRequire(import.meta.url);
const {compileSources,candidatePair,candidateAnswerMatches}=require('../../scripts/icelandic-source-01.cjs');
const {audit}=require('../../scripts/audit-icelandic-source-06.cjs');
const sources=[s1,s2,s3,s4,s6,s7,s8],candidate=compileSources(sources,publishedCatalog);
for(const row of s8.rows){
 it(`preserves the selected answer,Unicode and level of ${row.displayWord}`,()=>{
  expect(candidateAnswerMatches(candidate,row.entryId,row.displayWord.toLocaleLowerCase('is-IS').normalize('NFD'))).toBe(true);
  expect(candidateAnswerMatches(candidate,row.entryId,'ANNAÐ ORÐ')).toBe(false);
  const plain=row.displayWord.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/Ð/g,'D').replace(/Æ/g,'AE');
  if(plain!==row.displayWord)expect(candidateAnswerMatches(candidate,row.entryId,plain)).toBe(false);
  expect(candidate.levels.is[row.entryId]).toEqual({word:row.displayWord,level:row.level});
 });
 for(const locale of s8.clueLocales)it(`resolves both staged ${locale} clues for ${row.displayWord}`,()=>{
  const pair=candidatePair(candidate,row.entryId,locale);
  expect(pair).toEqual(locale==='is'?{hint:row.hint,vagueHint:row.vagueHint}:row.hintTranslations[locale as keyof typeof row.hintTranslations]);
  expect(pair.hint).not.toBe(pair.vagueHint);
 });
}
for(const locale of s8.clueLocales)it(`retains localized adjective instructions for ${locale}`,()=>{
 const {candidateAnswerInstruction}=require('../../scripts/icelandic-source-01.cjs');
 for(const row of s8.rows)expect(candidateAnswerInstruction(candidate,row.entryId,locale)).toBe(row.answerFormInstructions[locale as keyof typeof row.answerFormInstructions]);
});
it('keeps selected adjective agreement and rejects other genders as answer aliases',()=>{
 for(const row of s8.rows){const e=candidate.entries.find((e:{entryId:string})=>e.entryId===row.entryId);expect(e.grammaticalGender).toBe('masculine');expect(e.grammaticalNumber).toBe('singular');expect(e.grammaticalCase).toBe('nominative');expect(e.adjectiveDegree).toBe('positive');expect(e.adjectiveInflection).toBe('strong');}
 const row=s8.rows.find(r=>r.displayWord==='RAUÐUR')!;expect(candidateAnswerMatches(candidate,row.entryId,'RAUTT')).toBe(false);expect(candidateAnswerMatches(candidate,row.entryId,'RAUÐ')).toBe(false);
 const bad=structuredClone(s8);bad.rows[0].acceptedAnswers.push('RAUTT');expect(()=>compileSources([bad],publishedCatalog)).toThrow();
});
it('audits category/level/lexical coverage without granting acceptance or exposing Icelandic',()=>{
 const result=audit(publishedCatalog,sources,s5);
 const allEntries=[...candidate.entries,...require('../../scripts/icelandic-grammar-source-05.cjs').compileGrammar(s5,candidate,publishedCatalog).entries];
 expect(result.candidateEntries).toBe(228);expect(result.vocabularyCandidates).toBe(216);expect(result.grammarCandidates).toBe(12);expect(result.candidateCluePairs).toBe(2964);
 expect(result.lexical).toEqual({noun:{candidates:128,primaryEvidence:37,open:91},verb:{candidates:32,primaryEvidence:25,open:7},adjective:{candidates:56,primaryEvidence:28,open:28}});
 expect(Object.values(result.levels).reduce((a,b)=>Number(a)+Number(b),0)).toBe(228);
 expect(result.ledger).toHaveLength(216);expect(new Set(result.ledger.map((r:{entryId:string})=>r.entryId)).size).toBe(216);
 expect(result.registeredCategoryInventory).toHaveLength(publishedCatalog.categories.length);
 // Two themes from December 2026 have only Swedish and English words so far.
  expect(result.unrepresentedCategoryIds.filter((id:string)=>!['time-weather','vehicles-town'].includes(id))).toHaveLength(52);
 expect(result.unacceptedEasyVocabularyAnswers).toBe(33);
 for(const [id,category] of Object.entries(result.categories) as Array<[string,{entryIds:string[];vocabulary:number;grammar:number}]>){
  expect(category.entryIds).toHaveLength(category.vocabulary+category.grammar);
  for(const entryId of category.entryIds)expect(allEntries.find((e:{entryId:string;categoryIds:string[]})=>e.entryId===entryId).categoryIds).toContain(id);
 }
 expect(result.targetAccepted).toBe(false);expect(result.publishedIcelandicEntries).toBe(0);expect(result.runtimeCatalogueEntries).toBe(publishedCatalog.entries.length);
 expect(languageOptions.some(o=>String(o.code)==='is')).toBe(false);
});
it('rejects inaccurate primary/open metadata counters',()=>{
 const bad=structuredClone(s7);bad.dictionaryReviewCounts.primaryLemmaGenderEvidenceRead++;
 expect(()=>audit(publishedCatalog,[s1,s2,s3,s4,s6,bad,s8],s5)).toThrow('primary evidence counter');
 const open=structuredClone(s4);open.lexicalEvidenceCounts.primarySelectedFormConfirmationOpen--;
 expect(()=>audit(publishedCatalog,[s1,s2,s3,open,s6,s7,s8],s5)).toThrow('open evidence counter');
});
