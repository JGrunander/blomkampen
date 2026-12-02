import {fireEvent, render, screen, cleanup} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import GameCategorySelector from '@/components/GameCategorySelector';

vi.mock('@/content/categoryMenu', async importOriginal => {
 const actual = await importOriginal<typeof import('@/content/categoryMenu')>();
 return {...actual, buildCategoryMenu: () => ({classes:[
  {id:'noun',label:'Substantiv',filter:{type:'wordclass',wordClass:'substantiv'}},
  {id:'verb',label:'Verb',filter:{type:'wordclass',wordClass:'verb'}},
 ],grammar:[],themes:[],stories:[],music:[],world:[],early:[],gymnasium:[],signs:[
  {id:'sign-alphabet',label:'Alfabet',filter:{type:'category',categoryKey:'Teckenspråk Alfabet'}},
 ]})};
});
afterEach(cleanup);
it('selects multiple categories directly and applies only on confirmation', () => {
 const onChange=vi.fn();
 render(<GameCategorySelector language="sv" wordFilter={{type:'all'}} onWordFilterChange={onChange}/>);
 fireEvent.click(screen.getByRole('button',{name:'Alla ord'}));
 fireEvent.click(screen.getByRole('radio',{name:/Välj en eller flera kategorier/}));
 fireEvent.click(screen.getByRole('button',{name:'Substantiv'}));
 fireEvent.click(screen.getByRole('button',{name:'Verb'}));
 expect(onChange).not.toHaveBeenCalled();
 expect(screen.getByRole('button',{name:'Substantiv'})).toHaveAttribute('aria-pressed','true');
 expect(screen.getByRole('button',{name:'Verb'})).toHaveAttribute('aria-pressed','true');
 fireEvent.click(screen.getByRole('button',{name:'Träna på valda kategorier'}));
 expect(onChange).toHaveBeenCalledWith({type:'multi',selections:[{type:'wordclass',wordClass:'substantiv'},{type:'wordclass',wordClass:'verb'}]});
});
it('removes selections using chips and lets closing discard a draft', () => {
 const onChange=vi.fn();
 render(<GameCategorySelector language="sv" wordFilter={{type:'all'}} onWordFilterChange={onChange}/>);
 fireEvent.click(screen.getByRole('button',{name:'Alla ord'}));
 fireEvent.click(screen.getByRole('radio',{name:/Välj en eller flera kategorier/}));
 fireEvent.click(screen.getByRole('button',{name:'Substantiv'}));
 fireEvent.click(screen.getByRole('button',{name:'Verb'}));
 fireEvent.click(screen.getByRole('button',{name:'Ta bort: Substantiv'}));
 expect(screen.getByRole('button',{name:'Träna på Verb'})).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:'Stäng'}));
 expect(onChange).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole('button',{name:'Alla ord'}));
 expect(screen.getByRole('button',{name:'Träna på Alla ord'})).toBeVisible();
});

it.each([false, true])('uses the correct category share destination with reduced=%s', reduced => {
 render(<GameCategorySelector reduced={reduced} language="sv" hintLanguage="en" wordFilter={{type:'all'}} onWordFilterChange={vi.fn()} />);
 fireEvent.click(screen.getByRole('button',{name:'Alla ord'}));
 if (reduced) {
  expect(screen.queryByText('Teckenspråk')).not.toBeInTheDocument();
  expect(screen.queryByRole('radio',{name:/Slumpa alla teman/})).not.toBeInTheDocument();
 } else {
  expect(screen.getByText('Teckenspråk')).toBeVisible();
  expect(screen.getByRole('radio',{name:/Slumpa alla teman/})).toBeVisible();
 }
 fireEvent.click(screen.getByRole('radio',{name:reduced ? /Välj en kategori inom Alla ord/ : /Välj en eller flera kategorier/}));
 fireEvent.click(screen.getByRole('button',{name:'Substantiv'}));
 fireEvent.click(screen.getByRole('button',{name:'Dela valda kategorier'}));
 const url = new URL(screen.getByRole<HTMLInputElement>('textbox',{name:'Kopiera länk'}).value);
 expect(url.pathname).toBe(reduced ? '/dela' : '/');
 expect([...url.searchParams]).toEqual([['lang','sv'],['support','en'],['category','noun']]);
});

