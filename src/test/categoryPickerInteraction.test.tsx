import {fireEvent, render, screen, cleanup} from '@testing-library/react';
import {afterEach, expect, it, vi} from 'vitest';
import {soundPlayDisplayName} from '@/content/soundPlayDisplayName';
import GameCategorySelector from '@/components/GameCategorySelector';
import {soundShareOptions} from '@/components/SoundPlayModePicker';
import {sharedSoundSelection,soundShareUrl} from '@/utils/categorySharing';

vi.mock('@/content/categoryMenu', async importOriginal => {
 const actual = await importOriginal<typeof import('@/content/categoryMenu')>();
 return {...actual, buildCategoryMenu: () => ({classes:[
  {id:'noun',label:'Substantiv',filter:{type:'wordclass',wordClass:'substantiv'}},
  {id:'verb',label:'Verb',filter:{type:'wordclass',wordClass:'verb'}},
 ],grammar:[],themes:[],stories:[],music:[],world:[],early:[],gymnasium:[],signs:[
  {id:'sign-alphabet',label:'Handalfabetet',filter:{type:'category',categoryKey:'Teckenspråk Alfabet'}},
  {id:'sign-common',label:'Vanliga tecken',filter:{type:'category',categoryKey:'Teckenspråk Vanliga'}},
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


it.each([false,true])('selects either or both sign exercises directly in the category menu (reduced=%s)', reduced => {
 const onChange=vi.fn();
 render(<GameCategorySelector reduced={reduced} language="sv" wordFilter={{type:'all'}} onWordFilterChange={onChange}/>);
 fireEvent.click(screen.getByRole('button',{name:'Alla ord'}));
 expect(screen.getByRole('heading',{name:'Teckenspråk'})).toBeVisible();
 const alphabet=screen.getByRole('button',{name:/^Handalfabetet$/});
 const commonSigns=screen.getByRole('button',{name:/^Vanliga tecken$/});
 fireEvent.click(alphabet);
 expect(screen.getByRole('button',{name:'Träna på Handalfabetet'})).toBeEnabled();
 fireEvent.click(commonSigns);
 expect(alphabet).toHaveAttribute('aria-pressed','true');
 expect(commonSigns).toHaveAttribute('aria-pressed','true');
 expect(onChange).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole('button',{name:'Träna på valda kategorier'}));
 expect(onChange).toHaveBeenCalledWith({type:'multi',selections:[
  {type:'category',categoryKey:'Teckenspråk Alfabet'},
  {type:'category',categoryKey:'Teckenspråk Vanliga'},
 ]});
});

it.each(['sv', 'en', 'fi'] as const)('uses only the localized sound play name in the category menu (%s)', language => {
 const name = soundPlayDisplayName(language);
 render(<GameCategorySelector language={language} soundPlay onSoundPlay={vi.fn()}
  wordFilter={{type:'category', categoryKey:'Mat'}} onWordFilterChange={vi.fn()}/>);
 const trigger = screen.getByRole('button', {name});
 expect(trigger.firstElementChild?.innerHTML).toBe(name);
 fireEvent.click(trigger);
 const optionTitle = screen.getByRole('radio', {checked:true}).querySelector('strong');
 expect(optionTitle?.innerHTML).toBe(name);
});

it.each([false,true])('selects one or more sound categories and starts only on confirmation (reduced=%s)', reduced => {
 const onSoundCategories=vi.fn(),onSoundPlay=vi.fn(),onWordFilterChange=vi.fn();
 render(<GameCategorySelector reduced={reduced} language="sv" wordFilter={{type:'all'}} onSoundPlay={onSoundPlay} onSoundCategories={onSoundCategories} onWordFilterChange={onWordFilterChange}/>);
 fireEvent.click(screen.getByRole('button',{name:'Alla ord'}));
 fireEvent.click(screen.getByRole('radio',{name:'Välj en kategori inom Språklekar'}));
 const apply=screen.getByRole('button',{name:'Träna på valda kategorier'});
 expect(apply).toBeDisabled();
 fireEvent.click(screen.getByRole('button',{name:'Hitta rim'}));
 fireEvent.click(screen.getByRole('button',{name:'Första ljudet'}));
 expect(onSoundCategories).not.toHaveBeenCalled();
 expect(apply).toBeEnabled();fireEvent.click(apply);
 expect(onSoundCategories).toHaveBeenCalledWith([{mode:'rhyme'},{mode:'onset'}]);
 expect(onSoundPlay).not.toHaveBeenCalled();expect(onWordFilterChange).not.toHaveBeenCalled();
});

it('offers beginner Blomkampen separately and starts it on confirmation', () => {
 const onSoundCategories=vi.fn();
 const onSoundPlay=vi.fn();
 const onWordFilterChange=vi.fn();
 render(<GameCategorySelector language="sv" wordFilter={{type:'all'}}
  onSoundPlay={onSoundPlay} onSoundCategories={onSoundCategories} onWordFilterChange={onWordFilterChange}/>);
 fireEvent.click(screen.getByRole('button',{name:'Alla ord'}));
 const sound=screen.getByRole('radio',{name:'Språklekar'});
 const beginner=screen.getByRole('radio',{name:'Blomkampen för nybörjare'});
 const allWords=screen.getByRole('radio',{name:'Alla ord'});
 expect(sound.compareDocumentPosition(beginner) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
 expect(beginner.compareDocumentPosition(allWords) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
 expect(beginner).toHaveAccessibleDescription('Ord med tre bokstäver');
 expect(screen.getByRole('heading', {name:/^Blomkampen$/})).toBeVisible();
 expect(screen.getByText('7 år och uppåt')).toBeVisible();
 fireEvent.click(beginner);
 expect(beginner).toBeChecked();
 expect(sound).not.toBeChecked();
 expect(onSoundCategories).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole('button', {name:'Starta Blomkampen för nybörjare'}));
 expect(onSoundCategories).toHaveBeenCalledWith([{mode:'beginner'}]);
 expect(onSoundPlay).not.toHaveBeenCalled();
 expect(onWordFilterChange).not.toHaveBeenCalled();
});

it.each([false,true])('shows and prepares sharing for selected sound categories even before applying (reduced=%s)',reduced=>{
 render(<GameCategorySelector reduced={reduced} language="sv" wordFilter={{type:'all'}} onSoundPlay={vi.fn()} onSoundCategories={vi.fn()} onWordFilterChange={vi.fn()}/>);
 fireEvent.click(screen.getByRole('button',{name:'Alla ord'}));
 fireEvent.click(screen.getByRole('radio',{name:'Välj en kategori inom Språklekar'}));
 fireEvent.click(screen.getByRole('button',{name:'Dela övningen'}));
 expect(screen.getByRole('button',{name:'Visa QR-kod'})).toBeDisabled();
 fireEvent.click(screen.getByRole('button',{name:'Hitta rim'}));
 fireEvent.click(screen.getByRole('button',{name:'Första ljudet'}));
 fireEvent.click(screen.getByRole('button',{name:'Dela valda kategorier'}));
 const url=new URL((screen.getByRole('textbox') as HTMLInputElement).value);
 expect(url.searchParams.getAll('sound')).toEqual(['["rhyme",null]','["onset",null]']);
 expect(url.pathname).toBe(reduced?'/dela':'/');
});

it.each(['sv','en','fi','nb','da','de','es','fr','sr','zh-Hans','ja','ko'] as const)('round trips every available named sound option (%s)',language=>{
 const options=soundShareOptions(language);
 expect(options.length).toBeGreaterThan(0);
 for(const option of options){
  const link=new URL(soundShareUrl('https://example.com',language,language,[option]));
  expect(sharedSoundSelection(link.search,options)).toEqual([{mode:option.mode,...(option.categoryId?{categoryId:option.categoryId}:{})}]);
 }
});
