import {describe,it,expect} from 'vitest';
import {categoryShareUrl,selectionIds,sharedSelection,soundShareUrl,sharedSoundSelection,sharedSoundSelectionForLevels,readSharedExerciseSettings,readSharedSignSettings} from '../utils/categorySharing';
import type {MenuOption} from '../content/categoryMenu';
const options: MenuOption[] = [
 {id:'animals',label:'Djur',filter:{type:'category',categoryKey:'Djur'}},
 {id:'class:verb',label:'Verb',filter:{type:'wordclass',wordClass:'verb'}},
 {id:'signs',label:'Teckenspråk',filter:{type:'category',categoryKey:'Teckenspråk Alfabet'}},
];
describe('category sharing',()=>{
 it('round trips combined themes and word classes with independent languages',()=>{
  const filter={type:'multi' as const,selections:options.slice(0,2).map(o=>o.filter)};
  const url=new URL(categoryShareUrl('https://blomkampen.lovable.app/teacher?entry=secret#lista=private','sv','fr',selectionIds(filter as any,options)));
  expect(url.pathname).toBe('/');expect(url.hash).toBe('');expect(url.searchParams.has('entry')).toBe(false);
  expect(url.searchParams.get('lang')).toBe('sv');expect(url.searchParams.get('support')).toBe('fr');
  expect(sharedSelection(url.search,options)).toEqual(filter);
 });
 it('supports all words and special categories',()=>{
  expect(sharedSelection('?category=all',options)).toEqual({type:'all'});
  expect(sharedSelection('?category=signs',options)).toEqual(options[2].filter);
  expect(sharedSelection('?lang=sv',options)).toBeNull();
 });
 it('rejects unknown, removed, empty and mixed all links instead of silently broadening',()=>{
  for(const query of ['?category=unknown','?category=','?category=animals&category=removed','?category=all&category=animals']) expect(()=>sharedSelection(query,options)).toThrow();
  expect(()=>categoryShareUrl('https://example.com','sv','sv',[])).toThrow();
 });
 it('deduplicates categories',()=>expect(sharedSelection('?category=animals&category=animals',options)).toEqual(options[0].filter));
});

describe('sound exercise sharing',()=>{
 const allowed = [{mode:'all' as const},{mode:'course' as const},{mode:'beginner' as const},{mode:'rhyme' as const},{mode:'onset' as const,categoryId:'reviewed-onset'}];
 it.each(['/','/dela','/dela/svenska/engelska','/dela/spraklekar'])('round trips every permitted selection and independent language on %s',path=>{
  for (const choices of [...allowed.map(x=>[x]),allowed.slice(3)]) {
   const url=new URL(soundShareUrl('https://example.com/old#secret','sv','en',choices,path));
   expect(url.pathname).toBe(path);expect(url.hash).toBe('');
   expect(url.searchParams.get('lang')).toBe('sv');expect(url.searchParams.get('support')).toBe('en');
   expect(sharedSoundSelection(url.search,allowed)).toEqual(choices);
   expect(sharedSelection(url.search,options)).toBeNull();
  }
 });
 it('round trips beginner level and opt-in changes',()=>{
  const url=new URL(soundShareUrl('https://example.com','sv','sv',[{mode:'beginner'}],'/',true,{beginnerLevel:'medium'}));
  expect(readSharedExerciseSettings(url.search).beginnerLevel).toBe('medium');
  expect(readSharedSignSettings(url.search).allowDifficultyChange).toBe(true);
 });
 it('rejects unknown mode, unknown bank, missing value, mixed assignment types and incompatible mixed modes',()=>{
  const q=(choices:unknown[])=>'?'+new URLSearchParams(choices.map(c=>['sound',JSON.stringify(c)])).toString();
  for(const query of [q([['missing',null]]),q([['onset','unknown']]),'?sound=',q([['all',null],['rhyme',null]]),q([['rhyme',null]])+'&category=animals']) expect(()=>sharedSoundSelection(query,allowed)).toThrow();
  expect(sharedSoundSelection('?lang=sv',allowed)).toBeNull();
 });
 it('keeps new word settings without changing legacy category identifiers',()=>{
  const url=new URL(categoryShareUrl('https://example.com','sv','en',['signs'],'/dela',{withoutFailure:true,maxWrong:6},{wordLevels:['easy','hard'],hintDifficulty:'hard',signTheme:'Färger'}));
  expect(sharedSelection(url.search,options)).toEqual(options[2].filter);
  expect(readSharedExerciseSettings(url.search)).toEqual({wordLevels:['easy','hard'],hintDifficulty:'hard',signTheme:'Färger'});
  expect(readSharedSignSettings(url.search).withoutFailure).toBe(true);
 });
});

describe('explicit permission to change shared languages',()=>{
 const links=(allowLanguageChange:boolean)=>[
  categoryShareUrl('https://example.com','sv','en',['signs'],'/dela',undefined,{allowLanguageChange}),
  soundShareUrl('https://example.com','sv','en',[{mode:'rhyme'}],'/dela',false,{allowLanguageChange}),
 ];
 it.each([false,true])('preserves both starting languages and permissions (%s)',allow=>{
  for(const href of links(allow)){
   const url=new URL(href);
   expect(url.searchParams.get('lang')).toBe('sv');
   expect(url.searchParams.get('support')).toBe('en');
   expect(readSharedExerciseSettings(url.search).allowLanguageChange===true).toBe(allow);
  }
  expect(readSharedExerciseSettings('?changeLanguage=0').allowLanguageChange).toBeUndefined();
 });
});

describe('locked beginner assignment availability',()=>{
 const allowed = [{mode:'beginner' as const},{mode:'rhyme' as const}];
 const levels = ['easy','medium','hard'] as const;
 const query = (level:string, allow=false) => {
  const url = new URL(soundShareUrl('https://example.com','sv','sv',[{mode:'beginner'}],'/dela',allow,{allowLanguageChange:true}));
  url.searchParams.set('beginnerLevel',level);
  return url.search;
 };
 it.each(levels)('preserves locked %s and rejects an unavailable bank',level=>{
  expect(sharedSoundSelectionForLevels(query(level),allowed,levels)).toEqual([{mode:'beginner'}]);
  if(level==='easy') expect(sharedSoundSelectionForLevels(query(level),allowed,['easy'])).toEqual([{mode:'beginner'}]);
  else expect(()=>sharedSoundSelectionForLevels(query(level),allowed,['easy'])).toThrow('Unavailable beginner level');
  expect(()=>sharedSoundSelectionForLevels(query(level),allowed,[])).toThrow('Unavailable beginner level');
 });
 it('allows a different available level only when explicitly permitted',()=>{
  expect(sharedSoundSelectionForLevels(query('hard',true),allowed,['easy'])).toEqual([{mode:'beginner'}]);
  expect(()=>sharedSoundSelectionForLevels(query('hard',true),allowed,[])).toThrow();
 });
 it('keeps legacy Easy and rejects a malformed specified level',()=>{
  const legacy=new URL(soundShareUrl('https://example.com','sv','sv',[{mode:'beginner'}])).search;
  expect(sharedSoundSelectionForLevels(legacy,allowed,['easy'])).toEqual([{mode:'beginner'}]);
  expect(()=>sharedSoundSelectionForLevels(legacy,allowed,['medium'])).toThrow();
  expect(()=>sharedSoundSelectionForLevels(query('bad'),allowed,levels)).toThrow('Invalid beginner level');
 });
 it('does not impose a beginner level on unrelated exercises',()=>{
  const q=new URL(soundShareUrl('https://example.com','sv','sv',[{mode:'rhyme'}])).search;
  expect(sharedSoundSelectionForLevels(q,allowed,[])).toEqual([{mode:'rhyme'}]);
  expect(sharedSoundSelectionForLevels('?lang=sv',allowed,[])).toBeNull();
 });
});
