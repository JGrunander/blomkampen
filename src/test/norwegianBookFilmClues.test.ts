import {expect,it} from 'vitest';
import source from '../../content/source/norwegian-bokmal-68.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {formatEntryHint} from '@/content/hintOrthography';
import {getHintInLanguage} from '@/utils/hintLanguageHelper';
import type {ContentLanguage} from '@/content/validation';
it('keeps the twenty Norwegian answers and native clues while explicitly requesting the Norwegian edition in 200 clue pairs',()=>{
 expect(source.entries).toHaveLength(20);let n=0;
 for(const r of source.entries){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;expect(e.acceptedAnswers).toEqual([r.expectedAnswer]);expect(e.hint).toBe(r.expectedNativeHint);expect(e.vagueHint).toBe(r.expectedNativeVagueHint);
 for(const [l,p] of Object.entries(r.pairs)){const language=l as ContentLanguage;expect(exerciseHint(publishedCatalog,e,language)).toEqual({hint:formatEntryHint(p.hint,e,language),vagueHint:formatEntryHint(p.vagueHint,e,language)});expect(p.hint).not.toBe(p.vagueHint);n++;}}
 expect(n).toBe(200);
});
it('never asks for the French name when the required answer is Norwegian and uses singular rock-creature clues',()=>{
 for(const word of ['SLUR','GALTVORT','MARSHMALLOW']){const e=publishedCatalog.entries.find(e=>e.language==='nb'&&e.acceptedAnswers[0]===word)!;const p=exerciseHint(publishedCatalog,e,'fr')!;expect(p.hint).toContain('Nom norvégien');expect(p.hint).not.toContain('Nom français');}
 const e=publishedCatalog.entries.find(e=>e.language==='nb'&&e.acceptedAnswers[0]==='STEINTROLL')!;
 expect(exerciseHint(publishedCatalog,e,'en')?.hint).toMatch(/^A magical rock creature /);expect(exerciseHint(publishedCatalog,e,'fr')?.hint).toMatch(/^Une créature/);
});
it('uses the reviewed foreign-language clue through the actual game hint helper without changing the Norwegian word',()=>{
 const w=publishedWords('nb').find(w=>w.word==='GYGRID')!;for(const l of ['sv','en','de','fr','ja','zh-Hans'] as const){const p=getHintInLanguage(w,'nb',l);expect(p.hint).toBeTruthy();expect(p.vagueHint).toBeTruthy();expect(w.word).toBe('GYGRID');}
 expect(getHintInLanguage(w,'nb','fr').hint).toContain('livres en norvégien');
});
