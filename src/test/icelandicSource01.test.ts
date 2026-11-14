import {it,expect} from 'vitest';
import {createRequire} from 'node:module';
import source from '../../content/source/icelandic-01.json';
import {publishedCatalog} from '@/content/runtime';
import {languageOptions} from '@/content/languages';
const require=createRequire(import.meta.url);
const {compile,candidatePair,candidateAnswerMatches}=require('../../scripts/icelandic-source-01.cjs');
const {progressFor}=require('../../scripts/build-progress.cjs');
const candidate=compile(source,publishedCatalog);
for(const row of source.rows)it(`preserves Icelandic case/Unicode and exact lemma for ${row.displayWord}`,()=>{
 expect(candidateAnswerMatches(candidate,row.entryId,row.displayWord.toLocaleLowerCase('is-IS').normalize('NFD'))).toBe(true);
 expect(candidateAnswerMatches(candidate,row.entryId,'ANNAÐ ORÐ')).toBe(false);
 const plain=row.displayWord.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/Ð/g,'D').replace(/Æ/g,'AE');
 if(plain!==row.displayWord)expect(candidateAnswerMatches(candidate,row.entryId,plain)).toBe(false);
});
for(const row of source.rows)for(const locale of source.clueLocales)it(`resolves the staged ${locale} pair for ${row.displayWord}`,()=>{
 const pair=candidatePair(candidate,row.entryId,locale);
 expect(pair).toEqual(locale==='is'?{hint:row.hint,vagueHint:row.vagueHint}:row.hintTranslations[locale as keyof typeof row.hintTranslations]);
 expect(pair.hint).not.toBe(pair.vagueHint);
 expect(candidate.levels.is[row.entryId]).toEqual({word:row.displayWord,level:row.level});
});
it('keeps24 source candidates outside the playable bank and language selectors',()=>{
 expect(candidate.entries).toHaveLength(24);expect(candidate.publishedEntries).toBe(0);
 expect(candidate.entries.every((entry:{reviewStatus:string})=>entry.reviewStatus==='draft')).toBe(true);
 expect(publishedCatalog.entries.some(e=>String(e.language)==='is')).toBe(false);
 expect(languageOptions.some(o=>String(o.code)==='is')).toBe(false);
 expect(new Set([...candidate.languageDefinition.alphabet]).size).toBe(32);
 expect(candidate.languageDefinition.alphabet).toContain('Þ');expect(candidate.languageDefinition.alphabet).toContain('Ð');
});
it('projects the Icelandic source stage while preserving open Danish follow-up',()=>{
 const work={activeLanguageSequence:{orderedLocales:['da','is','it'],activeLocale:'is'},languageContinuation:{latestVerifiedRun:{complete:false,date:source.date,next:'Fortsätt isländskt källbygge; språket är dolt.'}},danish175:{date:source.date,handoff:{nextOrdinaryLocale:'is'}}};
 const progress=progressFor(work,[]);
 expect(progress.active).toBe('is');expect(progress.languages.is.status).toBe('Pågår');
 expect(progress.languages.da.status).toBe('Underlag sammanfört – uppföljning återstår');
 expect(progress.languages.da.remaining).toContain('Trollmor');
});
it('fails closed for missing support, duplicate answers or missing individual level decisions',()=>{
 for(const alter of [
  (s:typeof source)=>{delete (s.rows[0].hintTranslations as Partial<typeof s.rows[0]['hintTranslations']>).fi;},
  (s:typeof source)=>{s.rows[1].displayWord=s.rows[0].displayWord;},
  (s:typeof source)=>{s.rows[0].levelReason='';}
 ]){const bad=structuredClone(source);alter(bad);expect(()=>compile(bad,publishedCatalog)).toThrow();}
 expect(()=>candidatePair(candidate,source.rows[0].entryId,'missing')).toThrow();
});
