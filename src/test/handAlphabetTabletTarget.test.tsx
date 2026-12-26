import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render} from '@testing-library/react';
import ToddlerDragDrop from '@/components/ToddlerDragDrop';

vi.mock('@/hooks/useLetterSounds',()=>({useLetterSounds:()=>({playCorrectSound:()=>{}})}));

afterEach(()=>{
 cleanup();
 document.querySelectorAll('[data-test-answer-host]').forEach(el=>el.remove());
 vi.restoreAllMocks();
});

const pointer=(type:string,clientX:number,clientY:number)=>{
 const event=new MouseEvent(type,{bubbles:true,cancelable:true,button:0,clientX,clientY});
 Object.defineProperties(event,{isPrimary:{value:true},pointerId:{value:1}});
 return event;
};

it('uses the single live middle drop target, judges the real location, and fills the letter',()=>{
 const host=document.createElement('div');
 host.dataset.testAnswerHost='';
 document.body.appendChild(host);
 const onGuess=vi.fn();
 const props={word:'A',guessedLetters:new Set<string>(),onGuess,language:'sv' as const,gameOver:false,letterSize:1 as const,rowCount:3 as const,onRowCountChange:()=>{},userSetRowCount:true,alphabetRound:true};
 const {container,rerender}=render(<ToddlerDragDrop {...props} answerTarget={host}/>);
 const slot=host.querySelector<HTMLElement>('[data-sign-drop-slot]')!;
 expect(slot).toBeInTheDocument();
 expect(container.querySelector('[data-sign-round-answer]')).toBeNull();
 expect(document.querySelectorAll('[data-sign-round-answer]')).toHaveLength(1);
 expect(slot).toHaveTextContent('?');
 expect(container.querySelectorAll('[data-drag-keys] > div > div')).toHaveLength(29);
 vi.spyOn(slot,'getBoundingClientRect').mockReturnValue({x:100,y:100,left:100,top:100,right:200,bottom:200,width:100,height:100,toJSON:()=>({})});
 const key=[...container.querySelectorAll('[data-drag-keys] > div > div')].find(el=>el.textContent==='A')!;
 fireEvent(key,pointer('pointerdown',30,400));
 fireEvent(window,pointer('pointerup',150,150));
 expect(onGuess).toHaveBeenCalledWith('A');
 expect(slot).toHaveTextContent('A');
 rerender(<ToddlerDragDrop {...props} answerTarget={null}/>);
 expect(host.querySelector('[data-sign-round-answer]')).toBeNull();
 expect(container.querySelector('[data-sign-round-answer]')).toBeInTheDocument();
});

it('does not expose the answer before a drop and preserves wrong-letter handling',()=>{
 const host=document.createElement('div');host.dataset.testAnswerHost='';document.body.appendChild(host);
 const onGuess=vi.fn();
 const {container}=render(<ToddlerDragDrop word="A" guessedLetters={new Set()} onGuess={onGuess} language="sv" gameOver={false} letterSize={1} rowCount={3} onRowCountChange={()=>{}} userSetRowCount alphabetRound answerTarget={host}/>);
 const slot=host.querySelector<HTMLElement>('[data-sign-drop-slot]')!;
 vi.spyOn(slot,'getBoundingClientRect').mockReturnValue({x:100,y:100,left:100,top:100,right:200,bottom:200,width:100,height:100,toJSON:()=>({})});
 const wrong=[...container.querySelectorAll('[data-drag-keys] > div > div')].find(el=>el.textContent==='B')!;
 fireEvent(wrong,pointer('pointerdown',30,400));
 fireEvent(window,pointer('pointerup',150,150));
 expect(onGuess).toHaveBeenCalledWith('B');
 expect(slot).toHaveTextContent('?');
 expect(slot).not.toHaveTextContent('A');
});

it('lights up the same way for right and wrong letters, only over the target, and a drop outside costs nothing',()=>{
 const host=document.createElement('div');host.dataset.testAnswerHost='';document.body.appendChild(host);
 const onGuess=vi.fn();
 const {container}=render(<ToddlerDragDrop word="A" guessedLetters={new Set()} onGuess={onGuess} language="sv" gameOver={false} letterSize={1} rowCount={3} onRowCountChange={()=>{}} userSetRowCount alphabetRound answerTarget={host}/>);
 const slot=host.querySelector<HTMLElement>('[data-sign-drop-slot]')!;
 vi.spyOn(slot,'getBoundingClientRect').mockReturnValue({x:100,y:100,left:100,top:100,right:200,bottom:200,width:100,height:100,toJSON:()=>({})});
 for(const letter of ['A','B']){
  const key=[...container.querySelectorAll('[data-drag-keys] > div > div')].find(el=>el.textContent===letter)!;
  fireEvent(key,pointer('pointerdown',30,400));
  expect(document.querySelector('[data-sign-dragged-letter]')).toHaveTextContent(letter);
  expect(slot).not.toHaveAttribute('data-over');
  fireEvent(window,pointer('pointermove',150,150));
  expect(slot).toHaveAttribute('data-over','true');
  expect(slot).toHaveTextContent('?');
  fireEvent(window,pointer('pointermove',30,300));
  expect(slot).not.toHaveAttribute('data-over');
  fireEvent(window,pointer('pointerup',30,300));
  expect(document.querySelector('[data-sign-dragged-letter]')).toBeNull();
 }
 expect(onGuess).not.toHaveBeenCalled();
});

it('shows the dragged letter at 75 % with a mouse and in full size with a finger',()=>{
 const {container}=render(<ToddlerDragDrop word="A" guessedLetters={new Set()} onGuess={vi.fn()} language="sv" gameOver={false} letterSize={1} rowCount={3} onRowCountChange={()=>{}} userSetRowCount alphabetRound/>);
 const size=(pointerType: string)=>{
  const key=[...container.querySelectorAll('[data-drag-keys] > div > div')].find(el=>el.textContent==='B')!;
  const event=pointer('pointerdown',30,400);Object.defineProperty(event,'pointerType',{value:pointerType});
  fireEvent(key,event);
  const px=Number.parseFloat(document.querySelector<HTMLElement>('[data-sign-dragged-letter]')!.style.fontSize);
  fireEvent(window,pointer('pointerup',30,300));
  return px;
 };
 const finger=size('touch');
 expect(finger).toBeGreaterThan(0);
 expect(size('mouse')).toBeCloseTo(finger*.75,3);
});
