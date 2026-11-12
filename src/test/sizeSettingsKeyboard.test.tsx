import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { useSizeSettingsDismiss } from '@/hooks/useSizeSettingsDismiss';

function Settings() {
 const [open,setOpen]=useState(false);
 const {panelRef,leftTriggerRef,rightTriggerRef}=useSizeSettingsDismiss(open,()=>setOpen(false));
 return <><button ref={leftTriggerRef} onClick={()=>setOpen(true)}>Left</button>
 <button ref={rightTriggerRef} onClick={()=>setOpen(true)}>Right</button>
 {open&&<div ref={panelRef}><input aria-label="Zoom" type="range" defaultValue="50" />
 <input aria-label="Nested" onKeyDown={e=>{if(e.key==='Escape')e.preventDefault();}} /></div>}
 <button>Other</button></>;
}
describe('size panel keyboard dismissal',()=>{
 it.each(['Left','Right'])('returns focus to the actual %s opener after Escape in the panel',label=>{
  render(<Settings/>);const opener=screen.getByRole('button',{name:label});
  opener.focus();fireEvent.click(opener);screen.getByRole('slider').focus();
  fireEvent.keyDown(document.activeElement!,{key:'Escape'});
  expect(screen.queryByRole('slider')).not.toBeInTheDocument();expect(opener).toHaveFocus();
 });
 it('preserves slider keys, IME composition and a nested control that consumes Escape',()=>{
  render(<Settings/>);fireEvent.click(screen.getByText('Left'));const slider=screen.getByRole('slider');slider.focus();
  fireEvent.keyDown(slider,{key:'ArrowRight'});expect(slider).toBeInTheDocument();
  fireEvent.keyDown(slider,{key:'Escape',isComposing:true});expect(slider).toBeInTheDocument();
  fireEvent.keyDown(screen.getByLabelText('Nested'),{key:'Escape'});expect(slider).toBeInTheDocument();
 });
 it('does not steal focus when the user has tabbed outside the nonmodal panel',()=>{
  render(<Settings/>);screen.getByText('Left').focus();fireEvent.click(screen.getByText('Left'));
  const other=screen.getByText('Other');other.focus();fireEvent.keyDown(other,{key:'Escape'});
  expect(screen.queryByRole('slider')).not.toBeInTheDocument();expect(other).toHaveFocus();
 });
 it('removes the keyboard listener after unmount',()=>{
  const {unmount}=render(<Settings/>);fireEvent.click(screen.getByText('Left'));unmount();
  const event=new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true});document.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(false);
 });
});
