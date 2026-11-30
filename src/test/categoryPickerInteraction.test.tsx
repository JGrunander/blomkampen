import {fireEvent, render, screen, cleanup} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import GameCategorySelector from '@/components/GameCategorySelector';

vi.mock('@/content/categoryMenu', async importOriginal => {
 const actual = await importOriginal<typeof import('@/content/categoryMenu')>();
 return {...actual, buildCategoryMenu: () => ({classes:[
  {id:'noun',label:'Substantiv',filter:{type:'wordclass',wordClass:'substantiv'}},
  {id:'verb',label:'Verb',filter:{type:'wordclass',wordClass:'verb'}},
 ],grammar:[],themes:[],stories:[],music:[],world:[],early:[],signs:[],gymnasium:[]} satisfies ReturnType<typeof actual.buildCategoryMenu>)};
});
afterEach(cleanup);
it('selects multiple categories directly and applies only on confirmation', () => {
 const onChange=vi.fn();
 render(<GameCategorySelector language="sv" wordFilter={{type:'all'}} onWordFilterChange={onChange}/>);
 fireEvent.click(screen.getByRole('button',{name:'Alla ord'}));
 fireEvent.click(screen.getByRole('radio',{name:/^Välj en eller flera kategorier/}));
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
 fireEvent.click(screen.getByRole('radio',{name:/^Välj en eller flera kategorier/}));
 fireEvent.click(screen.getByRole('button',{name:'Substantiv'}));
 fireEvent.click(screen.getByRole('button',{name:'Verb'}));
 fireEvent.click(screen.getByRole('button',{name:'Ta bort: Substantiv'}));
 expect(screen.getByRole('button',{name:'Träna på Verb'})).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:'Stäng'}));
 expect(onChange).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole('button',{name:'Alla ord'}));
 expect(screen.getByRole('button',{name:'Träna på Alla ord'})).toBeVisible();
});

