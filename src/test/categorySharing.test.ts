import {describe,it,expect} from 'vitest';
import {categoryShareUrl,selectionIds,sharedSelection} from '../utils/categorySharing';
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
