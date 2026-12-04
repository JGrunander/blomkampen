import {afterEach,beforeEach,it,expect,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import SwedishSoundPlay from '../pages/SwedishSoundPlay';
vi.mock('@/components/FlowerDisplay',()=>({default:()=>null}));
vi.mock('@/utils/speechHelper',()=>({speakText:vi.fn(),cancelSpeech:vi.fn()}));
vi.mock('@/content/soundRoundQueue',async(importOriginal)=>({...await importOriginal<typeof import('../content/soundRoundQueue')>(),createSoundPlayDeck:(rounds:unknown[])=>rounds}));
beforeEach(()=>{vi.clearAllMocks();});afterEach(cleanup);
for(const mode of ['sentence','syllables'] as const)it(mode+': counting, reset and skipping remain usable with the compact controls',()=>{
 render(<SwedishSoundPlay language="sv" trainingMode={mode} muted />);
 const action=screen.getByRole('button',{name:mode==='sentence'?'Tryck här':'Klappa här'});
 const reset=screen.getByRole('button',{name:'Börja om'});const check=screen.getByRole('button',{name:'Kolla svaret'});
 expect(check.hasAttribute('disabled')).toBe(true);expect(reset.hasAttribute('disabled')).toBe(true);
 fireEvent.click(action);fireEvent.click(action);fireEvent.click(action);expect(screen.getByText('3 gånger')).toBeTruthy();
 expect(check.hasAttribute('disabled')).toBe(false);expect(reset.hasAttribute('disabled')).toBe(false);
 fireEvent.click(reset);expect(screen.getByText('0 gånger')).toBeTruthy();expect(check.hasAttribute('disabled')).toBe(true);
 fireEvent.click(action);fireEvent.click(screen.getByRole('button',{name:'Nästa'}));expect(screen.getByText('0 gånger')).toBeTruthy();
});
