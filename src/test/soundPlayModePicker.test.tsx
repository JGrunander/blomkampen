import React from 'react';
import {test,expect,vi} from 'vitest';
import {render,screen,fireEvent} from '@testing-library/react';
import SoundPlayModePicker from '../components/SoundPlayModePicker';
HTMLElement.prototype.hasPointerCapture=()=>false;
HTMLElement.prototype.scrollIntoView=()=>{};
test('keyboard opens the Swedish activities, marks current selection and applies a new mode',async()=>{
 const changed=vi.fn();
 render(<SoundPlayModePicker value="all" onChange={changed}/>);
 const trigger=screen.getByRole('combobox',{name:'Träningssätt'});
 fireEvent.keyDown(trigger,{key:'ArrowDown'});
 const options=await screen.findAllByRole('option');
 expect(options).toHaveLength(11);
 expect(screen.getByRole('option',{name:'Alla lägen'}).getAttribute('data-state')).toBe('checked');
 fireEvent.click(screen.getByRole('option',{name:'Rim'}));
 expect(changed).toHaveBeenCalledWith('rhyme');
});

