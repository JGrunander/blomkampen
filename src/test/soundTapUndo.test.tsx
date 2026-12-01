import {afterEach,it,expect,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import SwedishSoundPlay from '../pages/SwedishSoundPlay';
import {tapControlsFor,tapControlPhrases} from '../content/soundTapControlCopy';
import type {ContentLanguage} from '../content/validation';
vi.mock('@/components/FlowerDisplay',()=>({default:()=>null}));
vi.mock('@/utils/speechHelper',()=>({speakText:vi.fn(),cancelSpeech:vi.fn()}));
vi.mock('@/content/soundRoundQueue',async(importOriginal)=>({...await importOriginal<typeof import('../content/soundRoundQueue')>(),createSoundPlayDeck:(rounds:unknown[])=>rounds}));
afterEach(()=>{cleanup();vi.clearAllMocks();});
for(const language of Object.keys(tapControlPhrases) as ContentLanguage[])it(language+': undo removes just one clap and cannot make the counter negative',()=>{
 const view=render(<SwedishSoundPlay language={language} trainingMode="syllables" muted />);
 const copy=tapControlsFor(language,language==='ja'?'mora':'syllables'),undo=screen.getByRole('button',{name:copy.undo}),clap=screen.getByRole('button',{name:copy.action});
 expect(undo.hasAttribute('disabled')).toBe(true);expect(undo.getAttribute('title')).toBe(copy.undo);
 for(let i=0;i<4;i++)fireEvent.click(clap);
 expect(view.container.querySelector('output')!.textContent).toContain('4');
 fireEvent.click(undo);expect(view.container.querySelector('output')!.textContent).toContain('3');
 for(let i=0;i<5;i++)fireEvent.click(undo);
 expect(view.container.querySelector('output')!.textContent).toContain('0');expect(undo.hasAttribute('disabled')).toBe(true);
});
it('undo works after a wrong answer, clears retry feedback, and locks after a correct answer',()=>{
 const view=render(<SwedishSoundPlay language="sv" trainingMode="sentence" muted />);
 const copy=tapControlsFor('sv','ord'),tap=screen.getByRole('button',{name:copy.action}),undo=screen.getByRole('button',{name:copy.undo}),check=screen.getByRole('button',{name:'Kolla svaret'});
 // First real Swedish sentence is Hunden sover: two spoken words.
 fireEvent.click(tap);fireEvent.click(tap);fireEvent.click(tap);fireEvent.click(check);
 expect(screen.getByText('Försök igen')).toBeTruthy();
 expect(view.container.querySelector('output')!.textContent).toContain('0');
 expect(undo.hasAttribute('disabled')).toBe(true);expect(check.hasAttribute('disabled')).toBe(true);
 fireEvent.click(undo);expect(view.container.querySelector('output')!.textContent).toContain('0');
 // After the reset the learner can count again and undo exactly one new tap.
 fireEvent.click(tap);fireEvent.click(tap);fireEvent.click(tap);
 expect(undo.hasAttribute('disabled')).toBe(false);
 fireEvent.click(undo);expect(view.container.querySelector('output')!.textContent).toContain('2');expect(screen.queryByText('Försök igen')).toBeNull();
 fireEvent.click(check);expect(screen.getByText('Rätt!')).toBeTruthy();expect(undo.hasAttribute('disabled')).toBe(true);fireEvent.click(undo);expect(view.container.querySelector('output')!.textContent).toContain('2');
 fireEvent.click(screen.getByRole('button',{name:'Nästa'}));expect(view.container.querySelector('output')!.textContent).toContain('0');expect(undo.hasAttribute('disabled')).toBe(true);
});
