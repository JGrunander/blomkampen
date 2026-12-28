import {latestAnswer} from './readClues';
import titleClues from '../../content/source/norwegian-bokmal-66.json';
import copies from '../../content/source/norwegian-bokmal-64.json';
import {it,expect} from 'vitest';
import words from '../../content/source/norwegian-bokmal-54.json';
import links from '../../content/source/norwegian-bokmal-55.json';
import fixes from '../../content/source/norwegian-bokmal-56.json';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {exerciseHint,equivalentEntry} from '@/content/exercises';
import {formatEntryHint} from '@/content/hintOrthography';
import {gameplayWordLevel} from '@/utils/wordLevels';
import {validatePackage,type ContentLanguage} from '@/content/validation';
it('preserves seven distinct new answers and individual levels for both clues in eleven languages',()=>{
 const bank=publishedCatalog;expect(publishedWords('nb')).toHaveLength(1160);
 for(const r of words.items){const e=bank.entries.find(e=>e.entryId===r.entryId)!,w=publishedWords('nb').find(w=>w.entryId===r.entryId)!;
 expect(e.acceptedAnswers).toEqual([r.word].map(word=>latestAnswer(e.entryId,word)));expect(e.categoryIds).toEqual(r.categoryIds);
 for(const l of Object.keys(bank.languageVariants) as ContentLanguage[]){const p=exerciseHint(bank,e,l)!;const expected=copies.entries.find(x=>x.entryId===e.entryId&&x.clueLanguage===l)?.pair??(l==='nb'?r:(r.clues as Record<string,{hint:string;vagueHint:string}>)[l]);expect(p).toEqual({hint:formatEntryHint(expected.hint,e,l),vagueHint:formatEntryHint(expected.vagueHint,e,l)});expect(p.hint).not.toBe(p.vagueHint);for(const h of [p.hint,p.vagueHint])expect(gameplayWordLevel({...w,hint:h},'nb')).toBe(r.level);}}
});
it('preserves native reading systems and explicit meaning clues in all 28 links',()=>{
 for(const r of links.entries){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,r.expectedAnswer));expect(equivalentEntry(publishedCatalog,e,'nb')?.entryId).toBe(r.targetEntryId);
 const p=exerciseHint(publishedCatalog,e,'nb')!;expect(p).toEqual({hint:formatEntryHint(r.expectedBokmalClue.hint,e,'nb'),vagueHint:formatEntryHint(r.expectedBokmalClue.vagueHint,e,'nb')});
 if(e.entryId.startsWith('shared.next.')){expect(['character-vocabulary','kana-reading','hangul-vocabulary']).toContain(e.exerciseType);expect(e.reading).toBeTruthy();expect(e.inputAlphabetId).toBe(e.language);}}
});
it('keeps geometric cube and sit-down clues consistent without changing the Finnish/Japanese answers',()=>{
 const c=publishedCatalog.entries.find(e=>e.entryId===fixes.cube.entryId)!;expect(c.acceptedAnswers[0]).toBe('KUUTIO');
 for(const [l,p] of Object.entries(fixes.cube.translations))expect(exerciseHint(publishedCatalog,c,l as ContentLanguage)).toEqual(p);
 const s=publishedCatalog.entries.find(e=>e.entryId===fixes.sitting.entryId)!;expect(s.acceptedAnswers[0]).toBe('すわる');expect(s.hint).toBe(fixes.sitting.hint);
});
it('continues to reject grammar exercises as targets for explicit vocabulary links',()=>{
 const source=publishedCatalog.entries.find(e=>e.entryId==='shared.next.bookshelf.zh-Hans')!,target=publishedCatalog.entries.find(e=>e.entryId==='practice.nb.present')!;
 const bad={...source,translationEntryIds:{nb:target.entryId}};
 expect(equivalentEntry({...publishedCatalog,entries:[bad,target]},bad,'nb')).toBeNull();
 expect(validatePackage({...publishedCatalog,entries:[bad,target]}).issues.some(i=>i.field==='translationEntryIds')).toBe(true);
});

import support from '../../content/source/norwegian-bokmal-57.json';
it('supports all fourteen distinct source contexts without inventing equivalent Norwegian exercises',()=>{
 expect(support.entries).toHaveLength(14);
 for(const r of support.entries){const e=publishedCatalog.entries.find(e=>e.entryId===r.entryId)!;expect(e.acceptedAnswers[0]).toBe(latestAnswer(e.entryId,r.expectedAnswer));expect(exerciseHint(publishedCatalog,e,'nb')).toEqual({hint:formatEntryHint(titleClues.entries.find(x=>x.entryId===e.entryId)?.pairs.nb?.hint??r.hint,e,'nb'),vagueHint:formatEntryHint(titleClues.entries.find(x=>x.entryId===e.entryId)?.pairs.nb?.vagueHint??r.vagueHint,e,'nb')});}
});

import {wordMatchesFilter} from '@/utils/wordSelection';
it('keeps the old loose nursery words outside All and the active Music nursery category',()=>{
 for(const language of Object.keys(publishedCatalog.languageVariants) as ContentLanguage[]){
  const old=publishedWords(language).filter(w=>w.categoryIds?.includes('legacy-4261726e7669736f72')&&w.exerciseType!=='nursery-lyric');
  for(const w of old){expect(wordMatchesFilter(w,{type:'all',includeThemes:true})).toBe(false);expect(wordMatchesFilter(w,{type:'category',categoryKey:'id:legacy-4261726e7669736f72'})).toBe(false);}
 }
});
