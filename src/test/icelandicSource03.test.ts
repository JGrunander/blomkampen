import {it,expect} from 'vitest';
import {createRequire} from 'node:module';
import s1 from '../../content/source/icelandic-01.json';
import s2 from '../../content/source/icelandic-02.json';
import s3 from '../../content/source/icelandic-03.json';
import {publishedCatalog} from '@/content/runtime';
import {languageOptions} from '@/content/languages';
const require=createRequire(import.meta.url);
const {compile,compileSources,candidatePair,candidateAnswerMatches}=require('../../scripts/icelandic-source-01.cjs');
const c=compileSources([s1,s2,s3],publishedCatalog);
for(const row of s3.rows){
 it(`keeps ${row.displayWord} as an exact infinitive with its own level`,()=>{
  const e=c.entries.find((e:{entryId:string})=>e.entryId===row.entryId);
  expect(e.partOfSpeech).toBe('verb');expect(e.verbForm).toBe('infinitive');
  expect(e.answerFormInstruction).toBe(row.answerFormInstruction);
  expect(e).not.toHaveProperty('grammaticalGender');expect(e).not.toHaveProperty('grammaticalNumber');
  expect(candidateAnswerMatches(c,row.entryId,row.displayWord.toLowerCase().normalize('NFD'))).toBe(true);
  expect(candidateAnswerMatches(c,row.entryId,'að '+row.displayWord)).toBe(false);
  expect(candidateAnswerMatches(c,row.entryId,row.reusedSupportEvidence.answer)).toBe(false);
  const plain=row.displayWord.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/Ð/g,'D').replace(/Þ/g,'TH').replace(/Æ/g,'AE');
  if(plain!==row.displayWord)expect(candidateAnswerMatches(c,row.entryId,plain)).toBe(false);
  expect(c.levels.is[row.entryId]).toEqual({word:row.displayWord,level:row.level});
 });
 for(const locale of s3.clueLocales)it(`resolves ${locale} direct/vague for infinitive ${row.displayWord}`,()=>{
  const pair=candidatePair(c,row.entryId,locale);
  expect(pair).toEqual(locale==='is'?{hint:row.hint,vagueHint:row.vagueHint}:row.hintTranslations[locale as keyof typeof row.hintTranslations]);
  expect(pair.hint).not.toBe(pair.vagueHint);
 });
}
it('keeps104 candidates including32 verbs outside the playable catalogue and selectors',()=>{
 expect(c.entries).toHaveLength(104);expect(c.entries.filter((e:{partOfSpeech:string})=>e.partOfSpeech==='noun')).toHaveLength(72);
 expect(c.entries.filter((e:{partOfSpeech:string})=>e.partOfSpeech==='verb')).toHaveLength(32);
 expect(Object.keys(c.levels.is)).toHaveLength(104);expect(c.publishedEntries).toBe(0);expect(c.visibleInLanguageOptions).toBe(false);
 expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedCatalog.entries.some(e=>String(e.language)==='is')).toBe(false);
 expect(languageOptions.some(o=>String(o.code)==='is')).toBe(false);
 expect(s3.rows.filter(r=>r.lexicalEvidence.primaryInfinitiveRead)).toHaveLength(25);
 expect(s3.rows.filter(r=>!r.lexicalEvidence.primaryInfinitiveRead)).toHaveLength(7);
});
it('rejects noun gender,number,finite forms or a wrong source part of speech on verbs',()=>{
 for(const change of [
  (s:typeof s3)=>{Object.assign(s.rows[0],{grammaticalGender:'masculine'});},
  (s:typeof s3)=>{Object.assign(s.rows[0],{grammaticalNumber:'singular'});},
  (s:typeof s3)=>{s.rows[0].verbForm='past';},
  (s:typeof s3)=>{s.rows[0].answerFormInstruction='';},
  (s:typeof s3)=>{s.rows[0].partOfSpeech='adjective';},
  (s:typeof s3)=>{s.rows[0].reusedSupportEvidence={...s1.rows[0].reusedSupportEvidence};}
 ]){const bad=structuredClone(s3);change(bad);expect(()=>compile(bad,publishedCatalog)).toThrow();}
});
it('preserves noun gender/number while extending the candidate compiler to verbs',()=>{
 const nouns=compileSources([s1,s2],publishedCatalog);
 expect(c.entries.slice(0,72)).toEqual(nouns.entries);expect(c.levels.is[s1.rows[0].entryId]).toEqual(nouns.levels.is[s1.rows[0].entryId]);
});
it('rejects conjugated aliases instead of silently broadening exact infinitive answers',()=>{
 const bad=structuredClone(s3);bad.rows[0].acceptedAnswers.push('HLEYPUR');
 expect(()=>compile(bad,publishedCatalog)).toThrow();
});

it('requires the exact reviewed Swedish clue when it diverges from its reference', () => {
 const changed = structuredClone(s3);
 const row = changed.rows.find(row => row.entryId === 'is.ordinary.03.27')!;
 row.hintTranslations.sv.vagueHint = 'Ett samtal.';
 expect(() => compile(changed, publishedCatalog)).toThrow('is.ordinary.03.27/sv/vagueHint reviewed clue changed');
});
