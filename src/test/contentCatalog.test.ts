import { describe, expect, it } from 'vitest';
import { catalog, checkAnswer, inspectImport, publishedWords } from '@/content/catalog';
import { validatePackage, composeHangul, decomposeHangul, type ContentEntry } from '@/content/validation';
import { publishedCatalog } from '@/content/runtime';
import { englishWords } from '@/data/englishWords';
import { eligibleWords } from '@/utils/wordSelection';
describe('versioned content',()=>{
 it('validates every legacy and pilot record',()=>{expect(validatePackage(catalog)).toEqual({valid:true,issues:[]});expect(new Set(catalog.entries.map(e=>e.entryId)).size).toBe(catalog.entries.length);});
 it('retains the original six word signs and the 33 new Swedish common-sign cards',()=>{
  const originalWords=new Set(['HEJ','HEJDÅ','TACK','SNÄLL','FÖRLÅT','JA']);
  for(const l of ['sv','en','sr'] as const)expect(publishedWords(l).filter(w=>w.category.includes('Teckenspråk Vanliga')&&originalWords.has(w.word))).toHaveLength(6);
  // 19 more words were added on 29 December 2026.
  const later=new Set(['MAMMA','PAPPA','BARN','KOMPIS','HUND','KATT','HÄST','SKOLA','LÄRARE','BOK','HUS','VATTEN','ÄTA','DRICKA','SOVA','LEKA','GLAD','LEDSEN','NEJ']);
  const all=publishedCatalog.entries.filter(e=>e.entryId.startsWith('sv.sign.common.'));
  expect(all).toHaveLength(52);expect(all.filter(e=>later.has(e.displayWord))).toHaveLength(19);
  const additions=all.filter(e=>!later.has(e.displayWord));
  expect(additions).toHaveLength(33);expect(additions.every(e=>e.language==='sv'&&e.exerciseType==='swedish-sign'&&e.reviewStatus==='published'&&e.difficulty==='easy')).toBe(true);
  expect(new Set(additions.map(e=>e.entryId)).size).toBe(33);expect(new Set(additions.map(e=>e.requiredMediaId)).size).toBe(33);
 });
 it('finds English animal words through the shared category',()=>expect(eligibleWords(englishWords,'easy',{type:'category',categoryKey:'Djur'}).length).toBeGreaterThan(0));
 it('rejects malformed imports without replacing the bank',()=>{expect(inspectImport({entries:[null]}).valid).toBe(false);expect(inspectImport({...catalog,entries:[{...catalog.entries[0],acceptedAnswers:[123]}]}).valid).toBe(false);});
 it('updates by ID and preserves other entries and prior local edits',()=>{const base={...catalog,entries:catalog.entries.map((e,i)=>i===1?{...e,hint:'Lokal ledtråd'}:e)};const incoming={...catalog,entries:[{...catalog.entries[0],hint:'Importerad ledtråd'}]};const result=inspectImport(incoming,base);expect(result.valid).toBe(true);if('merged' in result){expect(result.merged?.entries.length).toBe(catalog.entries.length);expect(result.merged?.entries.find(e=>e.entryId===base.entries[1].entryId)?.hint).toBe('Lokal ledtråd');}});
 it('keeps accents and Spanish ñ meaningful',()=>{const e={...catalog.entries[0],language:'es',acceptedAnswers:['AÑO']} as ContentEntry;expect(checkAnswer(e,'año')).toBe(true);expect(checkAnswer(e,'ano')).toBe(false);});
 it('normalizes composed Hangul',()=>{const e=catalog.entries.find(e=>e.language==='ko')!;expect(checkAnswer(e,e.acceptedAnswers[0].normalize('NFD'))).toBe(true);expect(composeHangul(...Object.values(decomposeHangul('꽃')) as [string,string,string])).toBe('꽃');});
});
