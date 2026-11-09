import {expect,it} from 'vitest';
import {catalog} from '@/content/catalog';
import {publishedCatalog} from '@/content/runtime';
import {validatePackage} from '@/content/validation';
import {exerciseHint} from '@/content/exercises';
import review from '../../content/source/danish-73.json';
it('accepts the neuter schema value and rejects unrecognised gender metadata',()=>{
 const entry=catalog.entries[0];expect(validatePackage({...catalog,entries:[{...entry,grammaticalGender:'neuter'}]}).valid).toBe(true);expect(validatePackage({...catalog,entries:[{...entry,grammaticalGender:'unrecognised'}]}).valid).toBe(false);
});
it('publishes all407 reviewed native article decisions,including86 neuters and321 common nouns',()=>{
 expect(review.reviewedArticles).toHaveLength(407);expect(review.changes).toHaveLength(86);let neuter=0,common=0;
 for(const p of review.reviewedArticles){const e=publishedCatalog.entries.find(e=>e.entryId===p.entryId)!;expect(e.displayWord).toBe(p.word);expect(e.partOfSpeech).toBe('noun');expect(e.grammaticalGender).toBe(p.reviewedGender);expect(e.grammaticalNumber).toBe(p.priorNumber??undefined);if(e.grammaticalGender==='neuter')neuter++;else common++;}
 expect({neuter,common}).toEqual({neuter:86,common:321});
});
it('distinguishes neuter from singular,mass,plural and absent gender',()=>{
 const e=(word:string)=>publishedCatalog.entries.find(e=>e.language==='da'&&e.displayWord===word)!;
 for(const word of ['HÅR','BADETØJ','JORDNØDDESMØR','SKILØB','SELVVÆRD']){expect(e(word).grammaticalGender).toBe('neuter');expect(e(word).grammaticalNumber).toBeUndefined();}
 expect(e('SLIPS').grammaticalGender).toBe('neuter');expect(e('LAMETTA').grammaticalGender).toBe('common');expect(e('LAMETTA').grammaticalNumber).toBeUndefined();expect(e('BRILLER').grammaticalNumber).toBe('plural');expect(e('BRILLER').grammaticalGender).toBeUndefined();expect(e('LYS').partOfSpeech).toBe('adjective');expect(e('LYS').grammaticalGender).toBeUndefined();
});
it('keeps two independent clues in every available language for all407 reviewed words',()=>{
 let n=0;for(const p of review.reviewedArticles){const e=publishedCatalog.entries.find(e=>e.entryId===p.entryId)!;for(const language of Object.keys(publishedCatalog.languageVariants)as(keyof typeof publishedCatalog.languageVariants)[]){const clues=exerciseHint(publishedCatalog,e,language)!;expect(clues.hint).toBeTruthy();expect(clues.vagueHint).toBeTruthy();expect(clues.hint).not.toBe(clues.vagueHint);n++;}}expect(n).toBe(4884);
});
