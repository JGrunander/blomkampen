import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import SwedishSoundPlay from '../pages/SwedishSoundPlay';
import {playableSoundRounds} from '../content/playableSoundRounds';
import {soundPlayText} from '../content/swedishSoundPlayWords';
import type {ContentLanguage} from '../content/validation';
vi.mock('@/components/FlowerDisplay',()=>({default:()=>null}));
vi.mock('@/utils/speechHelper',()=>({speakText:vi.fn(),cancelSpeech:vi.fn()}));
vi.mock('@/content/soundRoundQueue',async(importOriginal)=>({...await importOriginal<typeof import('../content/soundRoundQueue')>(),createSoundPlayDeck:(r:unknown[])=>r}));
afterEach(()=>{cleanup();vi.clearAllMocks();});
const locales:ContentLanguage[]=['sv','en','fi','nb','da','de','es','fr','sr','zh-Hans','ja','ko'];
for(const language of locales)it(language+': retry and success share one header slot and only the correct picture turns green',()=>{
 const round=playableSoundRounds(language,'rhyme')[0];const view=render(<SwedishSoundPlay language={language} trainingMode="rhyme" muted/>);
 const header=view.container.querySelector('header')!;const status=header.querySelector('[role="status"]')!;expect(status.textContent).toBe('');
 expect(header.children).toHaveLength(3);expect(header.children[0].contains(status)).toBe(true);
 const wrong=round[2].find(w=>w!==round[1])!;const wrongButton=screen.getByRole('button',{name:soundPlayText(wrong)});
 fireEvent.click(wrongButton);expect(status.classList.contains('sound-play-retry')).toBe(true);expect(status.textContent?.trim()).not.toBe('');expect(status.classList.contains('sound-play-correct')).toBe(false);expect((wrongButton as HTMLButtonElement).disabled).toBe(false);
 expect((wrongButton as HTMLElement).style.background).toBe('');
 const right=screen.getByRole('button',{name:soundPlayText(round[1])});fireEvent.click(right);
 expect(header.querySelector('[role="status"]')).toBe(status);expect(status.classList.contains('sound-play-correct')).toBe(true);expect(status.classList.contains('sound-play-retry')).toBe(false);
 expect(right.style.backgroundColor).toBe('rgb(187, 247, 208)');expect(right.style.color).toBe('rgb(20, 83, 45)');expect((right as HTMLButtonElement).disabled).toBe(true);expect(wrongButton.style.backgroundColor).toBe('');
 // No second feedback paragraph remains below the answer options.
 expect(view.container.querySelectorAll('[role="status"]')).toHaveLength(1);
 const next=header.children[2].querySelector('button')!;fireEvent.click(next);expect(status.textContent).toBe('');expect(status.classList.contains('invisible')).toBe(true);
});
it('uses the same left slot for wrong and correct counts, and clears retry on undo',()=>{
 const view=render(<SwedishSoundPlay language="sv" trainingMode="sentence" muted/>);const status=view.container.querySelector('header [role="status"]')!;
 const tap=screen.getByRole('button',{name:'Tryck här'}),check=screen.getByRole('button',{name:'Kolla svaret'});fireEvent.click(tap);fireEvent.click(tap);fireEvent.click(tap);fireEvent.click(check);
 expect(within(status as HTMLElement).getByText('Försök igen')).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'Ångra ett tryck'}));expect(status.textContent).toBe('');
 fireEvent.click(check);expect(within(status as HTMLElement).getByText('Rätt!')).toBeTruthy();expect(status.classList.contains('sound-play-correct')).toBe(true);expect(status.textContent).toContain('2');
 expect(view.container.querySelectorAll('p[role="status"]')).toHaveLength(1);
});
