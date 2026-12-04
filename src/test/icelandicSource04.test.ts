import {it,expect} from 'vitest';
import {createRequire} from 'node:module';
import s1 from '../../content/source/icelandic-01.json';
import s2 from '../../content/source/icelandic-02.json';
import s3 from '../../content/source/icelandic-03.json';
import s4 from '../../content/source/icelandic-04.json';
import {publishedCatalog} from '@/content/runtime';
import {languageOptions} from '@/content/languages';
const require=createRequire(import.meta.url);
const {compile,compileSources,candidatePair,candidateAnswerMatches}=require('../../scripts/icelandic-source-01.cjs');
const c=compileSources([s1,s2,s3,s4],publishedCatalog);
for(const row of s4.rows){
 it(`keeps the selected adjective form and level for ${row.displayWord}`,()=>{
  const e=c.entries.find((e:{entryId:string})=>e.entryId===row.entryId);
  expect(e.partOfSpeech).toBe('adjective');expect(e.grammaticalGender).toBe('masculine');expect(e.grammaticalNumber).toBe('singular');expect(e.grammaticalCase).toBe('nominative');
  expect(e.adjectiveDegree).toBe('positive');expect(e.adjectiveInflection).toBe('strong');expect(e.answerFormInstruction).toBe(row.answerFormInstruction);expect(e).not.toHaveProperty('verbForm');
  expect(candidateAnswerMatches(c,row.entryId,row.displayWord.toLowerCase().normalize('NFD'))).toBe(true);
  expect(candidateAnswerMatches(c,row.entryId,row.reusedSupportEvidence.answer)).toBe(false);
  const plain=row.displayWord.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/Ð/g,'D').replace(/Þ/g,'TH').replace(/Æ/g,'AE');
  if(plain!==row.displayWord)expect(candidateAnswerMatches(c,row.entryId,plain)).toBe(false);
  expect(c.levels.is[row.entryId]).toEqual({word:row.displayWord,level:row.level});
 });
 for(const locale of s4.clueLocales)it(`resolves ${locale} direct/vague for adjective ${row.displayWord}`,()=>{
  const p=candidatePair(c,row.entryId,locale);
  expect(p).toEqual(locale==='is'?{hint:row.hint,vagueHint:row.vagueHint}:row.hintTranslations[locale as keyof typeof row.hintTranslations]);expect(p.hint).not.toBe(p.vagueHint);
 });
}
it('keeps136 candidates outside runtime and preserves104 earlier candidate records',()=>{
 const before=compileSources([s1,s2,s3],publishedCatalog);
 expect(c.entries).toHaveLength(136);expect(c.entries.slice(0,104)).toEqual(before.entries);
 expect(c.entries.filter((e:{partOfSpeech:string})=>e.partOfSpeech==='adjective')).toHaveLength(32);
 expect(Object.keys(c.levels.is)).toHaveLength(136);expect(c.publishedEntries).toBe(0);expect(c.visibleInLanguageOptions).toBe(false);
 expect(publishedCatalog.entries.length).toBeGreaterThanOrEqual(19483);expect(publishedCatalog.entries.some(e=>String(e.language)==='is')).toBe(false);expect(languageOptions.some(o=>String(o.code)==='is')).toBe(false);
 expect(s4.rows.filter(r=>r.lexicalEvidence.primarySelectedFormRead)).toHaveLength(4);
});
it('rejects missing or contradictory adjective agreement and degree decisions',()=>{
 for(const patch of [{grammaticalGender:'feminine'},{grammaticalNumber:'plural'},{grammaticalCase:'accusative'},{adjectiveDegree:'comparative'},{adjectiveInflection:'weak'},{answerFormInstruction:''},{verbForm:'infinitive'}]){
  const bad=structuredClone(s4);Object.assign(bad.rows[0],patch);expect(()=>compile(bad,publishedCatalog)).toThrow();
 }
});
it('rejects feminine,neuter,comparative and adverb answers rather than adding them as aliases',()=>{
 for(const [word,wrong] of [['STÓR','STÓRT'],['STÓR','STÆRRI'],['LÍTILL','LÍTIL'],['GAMALL','GÖMUL'],['HRAÐUR','HRATT'],['HÆGUR','HÆGAR']]){
  const row=s4.rows.find(r=>r.displayWord===word)!;expect(candidateAnswerMatches(c,row.entryId,wrong)).toBe(false);
  const bad=structuredClone(s4);bad.rows.find(r=>r.displayWord===word)!.acceptedAnswers.push(wrong);expect(()=>compile(bad,publishedCatalog)).toThrow();
 }
});
it('keeps corrected brave lemma and rejects the pre-review draft spelling',()=>{
 const row=s4.rows.find(r=>r.reusedSupportEvidence.answer==='BRAVE')!;expect(row.displayWord).toBe('HUGRAKKUR');expect(candidateAnswerMatches(c,row.entryId,'HRAKKUR')).toBe(false);
});
