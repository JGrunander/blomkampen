import {it,expect} from 'vitest';
import {createRequire} from 'node:module';
import source01 from '../../content/source/icelandic-01.json';
import source02 from '../../content/source/icelandic-02.json';
import evidence from '../../docs/content-review/icelandic-primary-evidence-02.json';
import {publishedCatalog} from '@/content/runtime';
import {languageOptions} from '@/content/languages';
const require=createRequire(import.meta.url);
const {compile,compileSources,candidatePair,candidateAnswerMatches}=require('../../scripts/icelandic-source-01.cjs');
const candidate=compileSources([source01,source02],publishedCatalog);

for(const row of source02.rows){
 it(`keeps the exact staged Icelandic answer and Unicode for ${row.displayWord}`,()=>{
  expect(candidateAnswerMatches(candidate,row.entryId,row.displayWord.toLocaleLowerCase('is-IS').normalize('NFD'))).toBe(true);
  expect(candidateAnswerMatches(candidate,row.entryId,'ANNAÐ ORÐ')).toBe(false);
  const plain=row.displayWord.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/Ð/g,'D').replace(/Æ/g,'AE');
  if(plain!==row.displayWord)expect(candidateAnswerMatches(candidate,row.entryId,plain)).toBe(false);
 });
 for(const locale of source02.clueLocales)it(`resolves staged ${locale} direct/vague clues for ${row.displayWord}`,()=>{
  const pair=candidatePair(candidate,row.entryId,locale);
  expect(pair).toEqual(locale==='is'?{hint:row.hint,vagueHint:row.vagueHint}:row.hintTranslations[locale as keyof typeof row.hintTranslations]);
  expect(pair.hint).not.toBe(pair.vagueHint);
  expect(candidate.levels.is[row.entryId]).toEqual({word:row.displayWord,level:row.level});
 });
}

for(const item of evidence.rows)it(`records only the observed primary lemma/gender evidence for ${item.word}`,()=>{
 const row=[...source01.rows,...source02.rows].find(r=>r.entryId===item.entryId)!;
 expect(row.displayWord).toBe(item.word);expect(row.grammaticalGender).toBe(item.gender);
 expect(row.dictionary.primaryLemmaGenderEvidenceRead).toBe(true);
 expect((row.dictionary as {primaryLemmaGenderEvidenceSource?:string}).primaryLemmaGenderEvidenceSource).toBe(item.url);
 expect(row.dictionary.externalEntryRead).toBe(false);
 expect(item.scope.length).toBeGreaterThan(20);
});

it('combines72 draft candidates without changing the published bank or exposing Icelandic',()=>{
 expect(candidate.entries).toHaveLength(72);expect(new Set(candidate.entries.map((e:{displayWord:string})=>e.displayWord)).size).toBe(72);
 expect(Object.keys(candidate.levels.is)).toHaveLength(72);expect(candidate.publishedEntries).toBe(0);expect(candidate.visibleInLanguageOptions).toBe(false);
 expect(candidate.entries.every((e:{reviewStatus:string})=>e.reviewStatus==='draft')).toBe(true);
 expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);
 expect(publishedCatalog.entries.some(e=>String(e.language)==='is')).toBe(false);
 expect(languageOptions.some(o=>String(o.code)==='is')).toBe(false);
 expect(source01.dictionaryReviewCounts.primaryLemmaGenderConfirmationOpen).toBe(7);
 expect(source02.dictionaryReviewCounts.primaryLemmaGenderConfirmationOpen).toBe(40);
 expect(evidence.existingCandidatesNewlyConfirmed).toBe(7);
 expect(evidence.newCandidatesWithReadPrimaryEvidence).toBe(6);
});
it('rejects duplicated answers and IDs across independently valid source blocks',()=>{
 const repeated=structuredClone(source01);
 expect(()=>compileSources([source01,repeated],publishedCatalog)).toThrow('Duplicate candidate ID');
 const [row]=repeated.rows;
 const duplicateAnswer={
  ...repeated,
  rows:[{...row,entryId:`${row.entryId}-copy`}],
  stagedEntries:1,
  newNativePairs:1,
  reusedSupportPairs:repeated.clueLocales.length-1,
  sourcePairs:repeated.clueLocales.length,
 };
 expect(()=>compileSources([source01,duplicateAnswer],publishedCatalog)).toThrow('Duplicate candidate answer');
});
it('rejects false source counters, wrong locale and premature publication flags',()=>{
 for(const alter of [
  (s:typeof source02)=>{s.stagedEntries=49;},
  (s:typeof source02)=>{s.sourcePairs=625;},
  (s:typeof source02)=>{s.reusedSupportPairs=577;},
  (s:typeof source02)=>{s.newNativePairs=49;},
  (s:typeof source02)=>{s.visibleInLanguageOptions=true;},
  (s:typeof source02)=>{s.publishedEntries=48;},
  (s:typeof source02)=>{s.locale='en-US';}
 ]){const bad=structuredClone(source02);alter(bad);expect(()=>compile(bad,publishedCatalog)).toThrow();}
});
it('rejects changed reference identity or a stale reused support pair',()=>{
 const bad=structuredClone(source02);bad.rows[0].reusedSupportEvidence.answer='OTHER';
 expect(()=>compile(bad,publishedCatalog)).toThrow();
 const stale=structuredClone(source02);stale.rows[0].hintTranslations.da.hint='Et andet dyr.';
 expect(()=>compile(stale,publishedCatalog)).toThrow();
});
