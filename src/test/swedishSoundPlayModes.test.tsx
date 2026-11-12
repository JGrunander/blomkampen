import React from 'react';
import {test,expect,vi} from 'vitest';
import {render,screen,fireEvent} from '@testing-library/react';
import {soundPlayRounds,soundPlayModes,soundPlayText,soundPlayRoundMode} from '../content/swedishSoundPlayWords';
vi.mock('@/utils/speechHelper',()=>({cancelSpeech:vi.fn(),speakText:vi.fn()}));
vi.mock('@/components/FlowerDisplay',()=>({default:()=> <div/>}));
vi.mock('@/components/WordDisplay',()=>({default:()=> <div/>}));
import SwedishSoundPlay from '../pages/SwedishSoundPlay';
test('all questions and labels use initial capitals; every mode has valid rounds',()=>{
 expect(soundPlayText('Vilken bild nämns först? apa hör inget. hjul. man med vit käpp.')).toBe('Vilken bild nämns först? Apa hör inget. Hjul. Man med vit käpp.');
 expect(soundPlayText('dvd-skiva')).toBe('DVD-skiva');
 for(const [question,answer,options] of soundPlayRounds){
  expect(/(^|[.!?]\s+)\p{Ll}/u.test(question)).toBe(false);
  expect(options.filter(option=>option===answer)).toHaveLength(1);
  for(const option of options) expect(/^\p{Lu}/u.test(soundPlayText(option))).toBe(true);
 }
 const counts=Object.fromEntries(soundPlayModes.map(mode=>[mode.value,mode.value==='all'?soundPlayRounds.length:soundPlayRounds.filter(round=>soundPlayRoundMode(round[0])===mode.value).length]));
 for(const count of Object.values(counts))expect(count).toBeGreaterThan(0);
});
test('starts immediately and switches mode during a solved round',()=>{
 const view=render(<SwedishSoundPlay muted trainingMode="all"/>);
 expect(screen.queryByRole('button',{name:'Starta Bornholmslek'})).toBeNull();
 expect(screen.getByRole('heading').textContent).toBe('Vad hör du?');
 view.rerender(<SwedishSoundPlay muted trainingMode="first"/>);
 const first=soundPlayRounds.find(round=>soundPlayRoundMode(round[0])==='first')!;
 expect(screen.getByRole('heading').textContent).toBe('Lyssna och välj en bild');
 fireEvent.click(screen.getByRole('button',{name:soundPlayText(first[1])}));
 expect(screen.getByText('Rätt!',{exact:true})).toBeTruthy();
 view.rerender(<SwedishSoundPlay muted trainingMode="rhyme"/>);
 expect(screen.queryByText('Rätt!',{exact:true})).toBeNull();
 expect(screen.getByRole('heading').textContent).toBe("Lyssna och välj en bild");
 expect(screen.getByRole('button',{name:'Spela upp frågan'})).toBeTruthy();
});

vi.mock("@/content/soundRoundQueue",()=>({createSoundPlayDeck:(rounds:unknown[])=>rounds}));

test('Next stays available before and after answering in picture-choice modes',()=>{
 const view=render(<SwedishSoundPlay muted trainingMode="rhyme"/>);
 const next=screen.getByRole('button',{name:'Nästa lek'});
 expect(next).toBeTruthy();
 fireEvent.click(next);
 expect(screen.getByRole('button',{name:'Nästa lek'})).toBeTruthy();
 view.rerender(<SwedishSoundPlay muted trainingMode="compounds"/>);
 expect(screen.getByRole('button',{name:'Nästa lek'})).toBeTruthy();
 expect(screen.queryByRole('button',{name:'✓ Rätta svar'})).toBeNull();
});

test('counting modes retain wrong counts for correction and Next skips without an answer',()=>{
 for(const mode of ['syllables','sentence'] as const){
  const view=render(<SwedishSoundPlay muted trainingMode={mode}/>);
  const tap=screen.getByRole('button',{name:'👏 Tryck här'});
  fireEvent.click(tap);
  fireEvent.click(tap);
  fireEvent.click(tap);
  fireEvent.click(tap);
  fireEvent.click(tap);
  fireEvent.click(tap);
  expect(screen.getByText('6 tryck')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'✓ Rätta svar'}));
  expect(screen.getByText('6 tryck')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'Börja om'}));
  expect(screen.getByText('0 tryck')).toBeTruthy();
  fireEvent.click(tap);
  fireEvent.click(screen.getByRole('button',{name:'Nästa lek'}));
  expect(screen.getByText('0 tryck')).toBeTruthy();
  view.unmount();
 }
});
