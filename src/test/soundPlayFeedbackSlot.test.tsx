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
// Preserve the historical test identities; assert the current shared action grid.
const retryClass = 'border-[#f59e0b]';
const correctClass = 'border-[#68b876]';
function actionStatus(container: HTMLElement) {
 const actions = container.querySelector('.sound-play-compact-actions')!;
 expect(actions).not.toBeNull();
 const status = actions.querySelector('[role="status"]') as HTMLElement;
 expect(status).not.toBeNull();
 expect(status.getAttribute('aria-live')).toBe('polite');
 expect(actions.children).toHaveLength(3);
 expect(actions.children[0].contains(status)).toBe(true);
 return {actions,status};
}
const locales:ContentLanguage[]=['sv','en','fi','nb','da','de','es','fr','sr','zh-Hans','ja','ko'];
for(const language of locales)it(language+': retry and success share one header slot and only the correct picture turns green',()=>{
 const round=playableSoundRounds(language,'rhyme')[0];const view=render(<SwedishSoundPlay language={language} trainingMode="rhyme" muted/>);
 const {actions,status}=actionStatus(view.container);expect(status.textContent).toBe('');
 const wrong=round[2].find(w=>w!==round[1])!;const wrongButton=screen.getByRole('button',{name:soundPlayText(wrong)});
 fireEvent.click(wrongButton);expect(status.classList.contains(retryClass)).toBe(true);expect(status.textContent?.trim()).not.toBe('');expect(status.classList.contains(correctClass)).toBe(false);expect((wrongButton as HTMLButtonElement).disabled).toBe(false);
 expect((wrongButton as HTMLElement).style.background).toBe('');
 const right=screen.getByRole('button',{name:soundPlayText(round[1])});fireEvent.click(right);
 expect(actions.querySelector('[role="status"]')).toBe(status);expect(status.classList.contains(correctClass)).toBe(true);expect(status.classList.contains(retryClass)).toBe(false);
 expect(right.style.backgroundColor).toBe('rgb(187, 247, 208)');expect(right.style.color).toBe('rgb(20, 83, 45)');expect((right as HTMLButtonElement).disabled).toBe(true);expect(wrongButton.style.backgroundColor).toBe('');
 // No second feedback paragraph remains below the answer options.
 expect(view.container.querySelectorAll('[role="status"]')).toHaveLength(1);
 const next=actions.children[2].querySelector('button')!;fireEvent.click(next);expect(status.textContent).toBe('');expect(status.classList.contains('invisible')).toBe(true);
 expect([...view.container.querySelectorAll<HTMLButtonElement>('.sound-play-picture-card')].every(button=>!button.disabled)).toBe(true);
});
it('uses the same left slot for wrong and correct counts, and clears retry on undo',()=>{
 const view=render(<SwedishSoundPlay language="sv" trainingMode="sentence" muted/>);const {actions,status}=actionStatus(view.container);
 const tap=screen.getByRole('button',{name:'Tryck här'}),check=screen.getByRole('button',{name:'Kolla svaret'}),undo=screen.getByRole('button',{name:'Ångra ett tryck'}) as HTMLButtonElement;
 fireEvent.click(tap);fireEvent.click(tap);fireEvent.click(tap);fireEvent.click(check);
 expect(within(status).getByText('Försök igen!')).toBeTruthy();
 expect(status.classList.contains(retryClass)).toBe(true);
 expect(view.container.querySelector('output')?.textContent).toContain('0 gånger');
 expect(undo.disabled).toBe(true);
 // Current approved behavior resets after a wrong check. Edit and undo
 // a fresh count to prove that retry clears and the same slot shows success.
 fireEvent.click(tap);expect(status.textContent).toBe('');
 fireEvent.click(tap);fireEvent.click(tap);fireEvent.click(undo);
 expect(view.container.querySelector('output')?.textContent).toContain('2 gånger');
 fireEvent.click(check);expect(within(status).getByText('Rätt!')).toBeTruthy();
 expect(actions.querySelector('[role="status"]')).toBe(status);
 expect(status.classList.contains(correctClass)).toBe(true);expect(status.textContent).toContain('2');
 expect(view.getByTestId('sound-play-revealed-answer').textContent).toContain('2');
 expect(view.container.querySelectorAll('p[role="status"]')).toHaveLength(1);
});
