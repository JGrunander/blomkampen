import {it,expect} from 'vitest';
import {createRequire} from 'node:module';
import s1 from '../../content/source/icelandic-01.json';
import s2 from '../../content/source/icelandic-02.json';
import s3 from '../../content/source/icelandic-03.json';
import s4 from '../../content/source/icelandic-04.json';
import s5 from '../../content/source/icelandic-10.json';
import oldGrammar from '../../content/source/icelandic-05.json';
import s6 from '../../content/source/icelandic-06.json';
import s7 from '../../content/source/icelandic-07.json';
import s8 from '../../content/source/icelandic-08.json';
import s9 from '../../content/source/icelandic-09.json';
import instructions from '../../content/source/icelandic-form-instructions-05.json';
import {publishedCatalog} from '@/content/runtime';
import {languageOptions} from '@/content/languages';
const require=createRequire(import.meta.url);
const {compileSources,candidateAnswerMatches,candidateAnswerInstruction}=require('../../scripts/icelandic-source-01.cjs');
const {compileGrammar}=require('../../scripts/icelandic-grammar-source-05.cjs');
const {exerciseHint}=require('../../scripts/content-tools.cjs').loadTS('src/content/exercises.ts');
const vocab=compileSources([s1,s2,s3,s4,s6,s7,s8,s9],publishedCatalog),grammar=compileGrammar(s5,vocab,publishedCatalog);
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
  if (row.displayWord === row.parentLemma) {
   expect(pair.hint.match(/[\p{L}\p{M}]+/gu)).not.toContain(row.displayWord);
   expect(pair.vagueHint.match(/[\p{L}\p{M}]+/gu)).not.toContain(row.displayWord);
  } else {
   expect(pair.hint).toContain(row.parentLemma);
  }
  expect(pair.hint).toContain(row.context);expect(pair.vagueHint).toContain(row.context);expect(pair.hint).not.toBe(pair.vagueHint);
  expect(pair.vagueHint).toContain(row.reusedSemanticFragments[locale as keyof typeof row.reusedSemanticFragments]);
 });

 if(row.partOfSpeech==='adjective')it(`uses additive og instead of contradictory en for ${row.displayWord}`,()=>{
  expect(row.context).toContain(' og ');expect(row.context).not.toContain(' en ');
  for(const pair of Object.values(row.pairs)){expect(pair.hint).toContain(row.context);expect(pair.vagueHint).toContain(row.context);}
 });
}
for(const part of ['verb','adjective'] as const)for(const locale of instructions.locales)it(`resolves the ${locale} ${part} form instruction independently`,()=>{
 const rows=part==='verb'?s3.rows:s4.rows;
 for(const row of rows)expect(candidateAnswerInstruction(vocab,row.entryId,locale)).toBe(instructions.instructions[part][locale as keyof typeof instructions.instructions[typeof part]]);
});
it('keeps12 grammar drafts and136 vocabulary candidates outside runtime',()=>{
 expect(grammar.entries).toHaveLength(12);expect(vocab.entries).toHaveLength(248);expect(grammar.entries.every((e:{reviewStatus:string})=>e.reviewStatus==='draft')).toBe(true);
 expect(grammar.publishedEntries).toBe(0);expect(grammar.visibleInLanguageOptions).toBe(false);
 expect(new Set([...vocab.entries,...grammar.entries].map((e:{entryId:string})=>e.entryId)).size).toBe(260);
 expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedCatalog.entries.some(e=>String(e.language)==='is')).toBe(false);expect(languageOptions.some(o=>String(o.code)==='is')).toBe(false);
});
it('rejects missing parent identity,target decisions,locales or a damaged blank',()=>{
 for(const alter of [
  (s:typeof s5)=>{s.rows[0].baseEntryId='missing';},
  (s:typeof s5)=>{s.rows[0].parentLemma='ANNAÐ';},
  (s:typeof s5)=>{s.rows[0].target.grammaticalNumber='singular';},
  (s:typeof s5)=>{s.rows[0].context+=' ___';},
  (s:typeof s5)=>{s.rows[0].pairs.fi.vagueHint='Puuttuva konteksti.';},
  (s:typeof s5)=>{s.rows[0].reusedSemanticFragments.fi='Väärä merkitys.';},
  (s:typeof s5)=>{s.publishedEntries=12;},
  (s:typeof s5)=>{s.visibleInLanguageOptions=true;},
  (s:typeof s5)=>{s.sourcePairs=157;}
 ]){const bad=structuredClone(s5);alter(bad);expect(()=>compileGrammar(bad,vocab,publishedCatalog)).toThrow();}
});
it('rejects unavailable or silently missing answer-form translations',()=>{
 expect(()=>candidateAnswerInstruction(vocab,s3.rows[0].entryId,'missing')).toThrow();
 const bad=structuredClone(s3);bad.rows[0].answerFormInstructions.fi='';expect(()=>compileSources([s1,s2,bad,s4],publishedCatalog)).toThrow();
 const changed=structuredClone(s4);changed.rows[0].answerFormInstructions.is='Önnur fyrirmæli.';expect(()=>compileSources([s1,s2,s3,changed],publishedCatalog)).toThrow();
 expect(()=>candidateAnswerInstruction(vocab,s1.rows[0].entryId,'en')).toThrow();
});

it('audits both grammar blocks without duplicate IDs or contexts',()=>{
 const {auditGrammarBlocks}=require('../../scripts/audit-icelandic-source-10.cjs');
 const result=auditGrammarBlocks(publishedCatalog,[s1,s2,s3,s4,s6,s7,s8,s9],[oldGrammar,s5]);
 expect(result.candidateEntries).toBe(272);expect(result.grammarCandidates).toBe(24);expect(result.candidateCluePairs).toBe(3536);expect(result.grammarLedger).toHaveLength(24);expect(result.unacceptedEasyVocabularyAnswers).toBe(44);
 expect(()=>auditGrammarBlocks(publishedCatalog,[s1,s2,s3,s4,s6,s7,s8,s9],[oldGrammar,s5,s5])).toThrow();
});
