import {describe,it,expect} from 'vitest';
import {catalog,checkAnswer,publishedWords} from '@/content/catalog';
import {exerciseHint} from '@/content/exercises';
import type {ContentLanguage} from '@/content/validation';
const ids=['extension.fr.sv.0306','shared.next.0306.de','shared.next.0307.zh-Hans','shared.next.0307.ko','shared.extra.grandmother.sv','shared.next.grandmother.zh-Hans','shared.extra.grandfather.sv','shared.next.grandfather.zh-Hans','shared.extra.uncle.sv','shared.extra.uncle.sr','shared.extra.aunt.sv','shared.next.aunt.zh-Hans','shared.next.aunt.ko','shared.extra.nephew.sv','shared.extra.nephew.sr','shared.next.nephew.zh-Hans','shared.extra.niece.sv','shared.extra.niece.sr','shared.next.niece.zh-Hans','shared.extra.greatgrandmother.sv','shared.next.greatgrandmother.zh-Hans','shared.extra.greatgrandfather.sv','shared.next.greatgrandfather.zh-Hans','shared.expression.mother-in-law.sr','shared.next.mother-in-law.zh-Hans','shared.next.mother-in-law.ko'];
describe('complete alternatives rather than concatenated spelling answers',()=>{
 it('displays one complete term while accepting both reviewed whole-word answers',()=>{
  for(const id of ids){
   const e=catalog.entries.find(x=>x.entryId===id)!;expect(e.acceptedAnswers,id).toHaveLength(2);
   const runtime=publishedWords(e.language).find(w=>w.entryId===id)!;
   expect(runtime.word).toBe(e.acceptedAnswers[0].toUpperCase());
   for(const answer of e.acceptedAnswers)expect(checkAnswer(e,answer),id+' '+answer).toBe(true);
   for(const language of Object.keys(catalog.languageVariants) as ContentLanguage[]){const clue=exerciseHint(catalog,e,language);expect(clue?.hint.trim(),id+' '+language).toBeTruthy();expect(clue?.vagueHint?.trim()).toBeTruthy();}
  }
 });
 it('keeps the canonical CJK units and readings aligned and rejects the old conjunction phrase',()=>{
  for(const id of ids){const e=catalog.entries.find(x=>x.entryId===id)!;
   if(['zh-Hans','ko'].includes(e.language)){expect(e.answerUnits?.join('')).toBe(e.acceptedAnswers[0]);expect(e.reading).toBeTruthy();if(e.language==='ko')expect(e.reading).toBe(e.acceptedAnswers[0]);}
  }
  const e=catalog.entries.find(x=>x.entryId==='shared.next.0307.zh-Hans')!;
  expect(e.acceptedAnswers).toEqual(['父亲','母亲']);expect(e.reading).toBe('fù qīn');expect(checkAnswer(e,'父亲或母亲')).toBe(false);
 });
});
