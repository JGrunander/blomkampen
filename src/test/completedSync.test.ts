import {describe,it,expect} from 'vitest';
import {catalog} from '@/content/catalog';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {validatePackage} from '@/content/validation';
const get=(id:string)=>catalog.entries.find(e=>e.entryId===id)!;
const languages=Object.keys(catalog.languageVariants) as Array<keyof typeof catalog.languageVariants>;
describe('completed published vocabulary synchronization',()=>{
 it('separates related sports and precise family relationships',()=>{
  for(const language of languages){
   const floorball=equivalentEntry(catalog,get('legacy.sv.0474'),language)!;
   const baseball=equivalentEntry(catalog,get('legacy.en.0474'),language)!;
   expect(floorball).not.toBeNull();expect(baseball).not.toBeNull();
   expect(floorball.conceptId).not.toBe(baseball.conceptId);
   expect(equivalentEntry(catalog,get('legacy.sv.0299'),language)!.conceptId).not.toBe(equivalentEntry(catalog,get('legacy.en.0299'),language)!.conceptId);
   expect(equivalentEntry(catalog,get('legacy.sv.0163'),language)!.conceptId).not.toBe(equivalentEntry(catalog,get('legacy.sv.0178'),language)!.conceptId);
  }
  expect(get('legacy.sv.0444').displayWord).toBe('TROLL');
  expect(equivalentEntry(catalog,get('legacy.sv.0457'),'en')!.displayWord).toBe('PASTRY CHEF');
 });
 it('preserves compound exercises and gives them all support languages',()=>{
  const source=get('legacy.sv.0591');
  expect(source.learningGoals).toContain('compound');
  expect(source.displayWord).toBe('BARNBOK');
  expect(source.supportCluesFromEntryId).toBeDefined();
  for(const language of languages){
   expect(exerciseHint(catalog,source,language)?.hint.length).toBeGreaterThan(4);
   expect(exerciseHint(catalog,source,language)?.vagueHint?.length).toBeGreaterThan(4);
  }
  expect(get(source.supportCluesFromEntryId!).learningGoals??[]).not.toContain('compound');
 });
 it('keeps Swedish sign identities and alphabet independent of clue language',()=>{
  const source=get('legacy.sv.0622');
  for(const language of languages){
   const target=equivalentEntry(catalog,source,language)!;
   expect(target).not.toBeNull();expect(target.acceptedAnswers).toEqual(['A']);
   expect(target.inputAlphabetId).toBe('sv');expect(target.requiredMediaId).toBe(source.requiredMediaId);
  }
  const bad=structuredClone(catalog);
  const chinese=bad.entries.find(e=>e.language==='zh-Hans'&&e.exerciseType==='swedish-fingerspelling')!;
  chinese.exerciseType='character-vocabulary';
  expect(validatePackage(bad).valid).toBe(false);
 });
 it('describes the source language grammar instead of treating unlike forms as translations',()=>{
  const sv=get('legacy.sv.0368'),en=get('legacy.en.0368');
  expect(sv.displayWord).toBe('SOVER');expect(en.displayWord).toBe('SLEPT');
  expect(exerciseHint(catalog,sv,'en')?.hint).toContain('present');
  expect(exerciseHint(catalog,en,'sv')?.hint).toContain('dåtid');
  expect(equivalentEntry(catalog,sv,'en')).toBeNull();
 });
});
