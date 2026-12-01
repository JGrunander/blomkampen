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
 expect(screen.getByRole('heading').textContent).toBe('Vad är det som låter?');
 view.rerender(<SwedishSoundPlay muted trainingMode="first"/>);
 const first=soundPlayRounds.find(round=>soundPlayRoundMode(round[0])==='first')!;
 expect(screen.getByRole('heading').textContent).toBe('Vilket ord hörde du först?');
 fireEvent.click(screen.getByRole('button',{name:soundPlayText(first[1])}));
 expect(screen.getByText('Rätt!',{exact:true})).toBeTruthy();
 view.rerender(<SwedishSoundPlay muted trainingMode="rhyme"/>);
 expect(screen.queryByText('Rätt!',{exact:true})).toBeNull();
 expect(screen.getByRole('heading').textContent).toBe("Vad rimmar på?");
 expect(screen.getByRole('button',{name:'Hör ordet'})).toBeTruthy();
});

vi.mock("@/content/soundRoundQueue",async(importOriginal)=>({...await importOriginal<typeof import("@/content/soundRoundQueue")>(),createSoundPlayDeck:(rounds:unknown[])=>rounds}));

test('Next stays available before and after answering in picture-choice modes',()=>{
 const view=render(<SwedishSoundPlay muted trainingMode="rhyme"/>);
 const next=screen.getByRole('button',{name:'Nästa'});
 expect(next).toBeTruthy();
 fireEvent.click(next);
 expect(screen.getByRole('button',{name:'Nästa'})).toBeTruthy();
 view.rerender(<SwedishSoundPlay muted trainingMode="compounds"/>);
 expect(screen.getByRole('button',{name:'Nästa'})).toBeTruthy();
 expect(screen.queryByRole('button',{name:'Kolla svaret'})).toBeNull();
});

test('counting modes reset wrong counts, support single-tap undo and Next skips without an answer',()=>{
 for(const mode of ['syllables','sentence'] as const){
  const view=render(<SwedishSoundPlay muted trainingMode={mode}/>);
  const tap=screen.getByRole('button',{name:mode==='sentence'?'Tryck här':'Klappa här'});
  fireEvent.click(tap);
  fireEvent.click(tap);
  fireEvent.click(tap);
  fireEvent.click(tap);
  fireEvent.click(tap);
  fireEvent.click(tap);
  expect(screen.getByText('6 gånger')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'Kolla svaret'}));
  expect(screen.getByText('0 gånger')).toBeTruthy();
  expect(screen.getByRole('button',{name:'Kolla svaret'}).hasAttribute('disabled')).toBe(true);
  fireEvent.click(tap);
  fireEvent.click(tap);
  fireEvent.click(screen.getByRole('button',{name:mode==='sentence'?'Ångra ett tryck':'Ångra en klappning'}));
  expect(screen.getByText('1 gång')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'Nästa'}));
  expect(screen.getByText('0 gånger')).toBeTruthy();
  view.unmount();
 }
});
