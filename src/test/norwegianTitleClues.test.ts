import {expect,it} from 'vitest';
import source from '../../content/source/norwegian-bokmal-66.json';
import {publishedCatalog} from '@/content/runtime';
import {exerciseHint} from '@/content/exercises';
import {formatEntryHint} from '@/content/hintOrthography';
import type {ContentLanguage} from '@/content/validation';
it('keeps every original title, native clue and question type when changing clue language',()=>{
 expect(source.entries).toHaveLength(18);let pairs=0;
 for(const r of source.entries){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;expect(e.acceptedAnswers[0]).toBe(r.expectedAnswer);expect(e.hint).toBe(r.expectedHint);expect(e.vagueHint).toBe(r.expectedVagueHint);expect(e.language).toBe(r.sourceLanguage);
 for(const [l,p] of Object.entries(r.pairs)){const language=l as ContentLanguage;expect(language).not.toBe(e.language);expect(exerciseHint(publishedCatalog,e,language)).toEqual({hint:formatEntryHint(p.hint,e,language),vagueHint:formatEntryHint(p.vagueHint,e,language)});expect(p.hint).not.toBe(p.vagueHint);expect(p.hint.toUpperCase()).not.toContain(r.expectedAnswer);pairs++;}}
 expect(pairs).toBe(153);
});
it('asks for the Finnish and German title even with English clues and for Latin letters with Chinese clues',()=>{
 const get=(id:string,l:ContentLanguage)=>exerciseHint(publishedCatalog,publishedCatalog.entries.find(e=>e.entryId===id)!,l)!;
 expect(get('pop.tv.thevoice.fi','en').hint).toContain('in Finnish');expect(get('pop.tv.thevoice.de','en').hint).toContain('in German');expect(get('pop.image.wildkids.es','zh-Hans').hint).toContain('西班牙语');expect(get('pop.tv.thevoice.zh-Hans','ja').vagueHint).toContain('簡体字');
});
