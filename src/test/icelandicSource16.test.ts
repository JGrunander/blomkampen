import {it,expect} from 'vitest';
import {createRequire} from 'node:module';
import s1 from '../../content/source/icelandic-01.json';
import s2 from '../../content/source/icelandic-02.json';
import s3 from '../../content/source/icelandic-03.json';
import s4 from '../../content/source/icelandic-04.json';
import s5 from '../../content/source/icelandic-16.json';
import s12 from '../../content/source/icelandic-12.json';
import s14 from '../../content/source/icelandic-14.json';
import s15 from '../../content/source/icelandic-15.json';
import evidence from '../../content/source/icelandic-primary-evidence-13.json';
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
const vocab=compileSources([s1,s2,s3,s4,s6,s7,s8,s9,s11,s14,s15],publishedCatalog),grammar=compileGrammar(s5,vocab,publishedCatalog);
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
}
it('keeps12 mixed grammar drafts and344 vocabulary candidates outside runtime',()=>{
 expect(grammar.entries).toHaveLength(12);expect(vocab.entries).toHaveLength(344);expect(grammar.entries.every((e:{reviewStatus:string})=>e.reviewStatus==='draft')).toBe(true);
 expect(grammar.publishedEntries).toBe(0);expect(grammar.visibleInLanguageOptions).toBe(false);
 expect(new Set([...vocab.entries,...grammar.entries].map((e:{entryId:string})=>e.entryId)).size).toBe(356);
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
it('audits all four grammar blocks with current evidence without duplicate IDs or contexts',()=>{
 const {auditWithEvidence}=require('../../scripts/audit-icelandic-source-13.cjs');
 const sources=[s1,s2,s3,s4,s6,s7,s8,s9,s11,s14,s15];
 const result=auditWithEvidence(publishedCatalog,sources,[oldGrammar,previousGrammar,s12,s5],[evidence]);
 expect(result.candidateEntries).toBe(392);expect(result.vocabularyCandidates).toBe(344);expect(result.grammarCandidates).toBe(48);expect(result.candidateCluePairs).toBe(5096);expect(result.grammarLedger).toHaveLength(48);expect(result.unacceptedEasyVocabularyAnswers).toBe(62);
 expect(result.lexical).toEqual({noun:{candidates:256,primaryEvidence:68,open:188},verb:{candidates:32,primaryEvidence:25,open:7},adjective:{candidates:56,primaryEvidence:25,open:31}});
 expect(()=>auditWithEvidence(publishedCatalog,sources,[oldGrammar,previousGrammar,s12,s5,s5],[evidence])).toThrow();
});
it('retains syncretic STÓR and the irregular BROSTI without invented suffixes',()=>{
 const same=s5.rows.find(r=>r.parentLemma==='STÓR')!;
 expect(same.displayWord).toBe('STÓR');expect(same.target.grammaticalGender).toBe('feminine');
 expect(candidateAnswerMatches(grammar,same.entryId,'STÓRA')).toBe(false);
 const smile=s5.rows.find(r=>r.parentLemma==='BROSA')!;
 expect(smile.displayWord).toBe('BROSTI');expect(candidateAnswerMatches(grammar,smile.entryId,'BROSAÐI')).toBe(false);
 expect(s5.rows.filter(r=>r.kind==='verb-past')).toHaveLength(6);
 for(const row of s5.rows.filter(r=>r.kind==='verb-past')){
  const entry=grammar.entries.find((e:{entryId:string})=>e.entryId===row.entryId);
  expect(entry.tense).toBe('past');expect(entry.person).toBe(3);expect(entry.grammaticalNumber).toBe('singular');
 }
});
it('retains the chosen adjective meaning and target when the answer changes',()=>{
 for(const [lemma,female,neuter] of [['GLAÐUR','GLÖÐ','GLATT'],['MJÚKUR','MJÚK','MJÚKT']]){
  const rows=s5.rows.filter(r=>r.parentLemma===lemma);expect(rows).toHaveLength(2);
  expect(rows.map(r=>r.displayWord)).toEqual([female,neuter]);
  expect(rows[0].baseEntryId).toBe(rows[1].baseEntryId);
  expect(rows[0].reusedSemanticFragments).toEqual(rows[1].reusedSemanticFragments);
 }
});
