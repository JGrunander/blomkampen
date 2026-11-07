import {it,expect} from 'vitest';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import determiners from '../../content/source/norwegian-bokmal-43.json';
import adverbs from '../../content/source/norwegian-bokmal-44.json';
it('retains 548 original answers and native prompts while adding two Norwegian clue forms',()=>{
 expect(Object.keys(determiners.clueSets)).toHaveLength(80);expect(determiners.entries).toHaveLength(403);
 expect(Object.keys(adverbs.clueSets)).toHaveLength(70);expect(adverbs.entries).toHaveLength(145);
 expect(publishedWords('nb')).toHaveLength(1157);
 for(const source of [determiners,adverbs])for(const row of source.entries){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(row.expectedAnswer);expect(e.exercisePrompt).toBe(row.expectedPrompt);
  const expected=(source.clueSets as Record<string,{hint:string;vagueHint:string}>)[row.supportClueKey];
  const append=(s:string)=>row.expectedPrompt==='___'?s+' ___':s+'\n'+row.expectedPrompt;
  const p=exerciseHint(publishedCatalog,e,'nb')!;
  expect(p).toEqual({hint:append(expected.hint),vagueHint:append(expected.vagueHint)});
  expect(p.hint).not.toBe(p.vagueHint);
 }
});
it('keeps sound, case and possessed-object agreement language-specific',()=>{
 const c=publishedCatalog.clueSets!;
 expect(c['rule.en.determiner.1'].nb?.hint).toContain('vokallyd');
 expect(c['rule.de.determiner.5'].nb?.hint).toContain('akkusativ');
 expect(c['rule.de.determiner.6'].nb?.vagueHint).toContain('helfen');
 expect(c['rule.de.determiner.6'].nb?.hint).toContain('hankjønn eller intetkjønn');
 expect(c['rule.en.determiner.16'].nb?.hint).toContain('foran of');
 expect(c['rule.en.determiner.14'].nb?.hint).toContain('nektende');
 expect(c['rule.es.determiner.17'].nb?.vagueHint).toContain('ikke ha aksent');
 expect(c['rule.fr.determiner.7'].nb?.hint).toContain('stum h');
 expect(c['rule.fr.determiner.12'].nb?.vagueHint).toContain('det som eies');
});
it('preserves speaker-directed motion and the original negative/adverb contexts',()=>{
 const c=publishedCatalog.clueSets!;
 expect(c['up-here'].nb?.hint).toContain('den som snakker');
 expect(c['in-here'].nb?.hint).toContain('Innover');
 expect(c['ever'].nb?.vagueHint).toContain('nektelsen');
 expect(c['cannot'].nb?.vagueHint).toContain('nektelse');
 expect(c['please'].nb?.hint).toContain('sterkt og oppriktig ønske');
 expect(c['fear-maybe'].nb?.hint).toContain('bekymret antakelse');
});

import classifiers from '../../content/source/norwegian-bokmal-45.json';
it('uses Mandarin counted-object classes in all 100 original classifier contexts',()=>{
 expect(Object.keys(classifiers.clueSets)).toHaveLength(20);expect(classifiers.entries).toHaveLength(100);
 for(const row of classifiers.entries){
  const e=publishedCatalog.entries.find(e=>e.entryId===row.entryId)!;
  expect(e.acceptedAnswers[0]).toBe(row.expectedAnswer);expect(e.exercisePrompt).toBe(row.expectedPrompt);
  const expected=classifiers.clueSets[row.supportClueKey as keyof typeof classifiers.clueSets];
  expect(exerciseHint(publishedCatalog,e,'nb')).toEqual({hint:expected.hint+'\n'+row.expectedPrompt,vagueHint:expected.vagueHint+'\n'+row.expectedPrompt});
 }
});
