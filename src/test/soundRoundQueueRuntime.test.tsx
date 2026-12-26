import { APPROVED_OBJECT_SOUND_CLIPS } from './approvedObjectSoundClips';
import { exactRoleName } from './soundChallengeUiTestSupport';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {act, cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react';
import SwedishSoundPlay from '@/pages/SwedishSoundPlay';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import * as roundSource from '@/content/playableSoundRounds';
import {soundPlayText} from '@/content/swedishSoundPlayWords';
import {createSoundPlayDeck} from '@/content/soundRoundQueue';
import {speakText, cancelSpeech} from '@/utils/speechHelper';

vi.mock('@/components/FlowerDisplay', () => ({default: () => <div/>}));
vi.mock('@/utils/speechHelper', () => ({speakText: vi.fn(), cancelSpeech: vi.fn()}));
beforeEach(() => {vi.mocked(speakText).mockResolvedValue("spoken");});
afterEach(() => {cleanup(); vi.restoreAllMocks(); vi.clearAllMocks(); vi.unstubAllGlobals();});
const click=(name:string)=>fireEvent.click(screen.getByRole('button',{name:exactRoleName(name)}));
const flush=()=>act(async()=>{});
const cards=(root:HTMLElement)=>Array.from(root.querySelectorAll<HTMLButtonElement>('.sound-play-picture-card'));
const positions=(root:HTMLElement)=>cards(root).map(button=>button.getAttribute('aria-label'));

it('explains the actual compound after the child solves the skola task', async () => {
  const task = playableSoundRounds('sv', 'compounds').find(round => round[1] === 'skolväska')!;
  expect(task).toBeTruthy();
  vi.spyOn(Math,'random').mockReturnValue(0);
  vi.spyOn(roundSource, 'playableSoundRounds').mockReturnValue([task]);
  const expected=createSoundPlayDeck([task],'compounds',()=>0)[0];
  const view=render(<SwedishSoundPlay trainingMode="compounds"/>);
  await flush();
  // Adaptive compounds intentionally conceal the answer names until solved.
  // The label may be divided into coloured syllables, so read the whole word.
  const label=() => [...view.container.querySelectorAll('.sound-picture-label-text')].find(node => node.textContent==='Skolväska');
  expect(label()).toBeUndefined();
  expect(view.container).not.toHaveTextContent('Skolväska');
  expect(cards(view.container)).toHaveLength(expected[2].length);
  expect(positions(view.container)).toEqual(expected[2].map((_,i)=>'Bild '+(i+1)));
  const calls=vi.mocked(speakText).mock.calls.length;
  fireEvent.click(cards(view.container)[expected[2].indexOf(task[1])]);
  expect(screen.getByRole('status')).toHaveTextContent(/Skola och väska blir skolväska\./i);
  expect(label()).toBeVisible();
  expect(speakText).toHaveBeenCalledTimes(calls);
});

it('keeps the real shuffled task and picture positions on wrong answer and replay', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const deck = createSoundPlayDeck(playableSoundRounds('sv', 'ending'), 'ending', () => 0);
  const view=render(<SwedishSoundPlay trainingMode="ending"/>);
  await flush();
  const [question, answer, options] = deck[0];
  const cue=question.match(/^Vilket ord slutar med samma ljud som (.+)\?$/u)?.[1];
  expect(cue).toBeTruthy();
  const before = positions(view.container);expect(before).toEqual(options.map(soundPlayText));
  click(soundPlayText(options.find(word => word !== answer)!));
  expect(positions(view.container)).toEqual(before);
  click('Hör ordet');expect(speakText).toHaveBeenLastCalledWith('Vilket slutar med samma ljud? … '+cue,'sv');
  expect(positions(view.container)).toEqual(before);
  await flush();
  const calls=vi.mocked(speakText).mock.calls.length;
  click(soundPlayText(answer));expect(screen.getByText('Rätt!')).toBeVisible();
  expect(speakText).toHaveBeenCalledTimes(calls);
  click('Nästa');
  const nextCue=deck[1][0].match(/^Vilket ord slutar med samma ljud som (.+)\?$/u)?.[1];
  expect(nextCue).toBeTruthy();expect(deck[1][0]).not.toBe(question);
  expect(speakText).toHaveBeenLastCalledWith(nextCue,'sv');
  expect(view.container.querySelector('[data-sound-play]')).toHaveAttribute('data-round-index','1');
  expect(positions(view.container)).toEqual(deck[1][2].map(soundPlayText));
});

it('resets a progressed same-mode session when the language changes', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const deck = createSoundPlayDeck(playableSoundRounds('sv', 'rhyme'), 'rhyme', () => 0);
  const view = render(<SwedishSoundPlay trainingMode="rhyme"/>);
  await flush();
  click(soundPlayText(deck[0][1]));click('Nästa');
  expect(view.container.querySelector('[data-sound-play]')).toHaveAttribute('data-round-index','1');
  await flush();
  view.rerender(<SwedishSoundPlay language="en" trainingMode="rhyme"/>);
  expect(view.container.querySelector('[data-sound-play]')).toHaveAttribute('data-round-index','0');
  expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining('What rhymes with?'),'en');
  expect(screen.getByRole('button', {name:'Next game'})).toBeEnabled();
  expect(cancelSpeech).toHaveBeenCalled();
});

// Preserve the historical test identity for exact regression comparisons.
// User decisions superseded its old ten-clip and manual-only assumptions:
// nine distinct active sound sources, autoplay and explicit replay both work.
it('keeps nineteen listening tasks and requires explicit playback', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const clips:string[]=[],play = vi.fn().mockResolvedValue(undefined), pause = vi.fn();
  vi.stubGlobal('Audio', class {play = play; pause = pause;constructor(src:string){clips.push(src);}});
  const deck = createSoundPlayDeck(playableSoundRounds('sv', 'listen'), 'listen', () => 0);
  expect(deck).toHaveLength(19);
  expect(deck.map(round=>round[3]?.clip).sort()).toEqual([...APPROVED_OBJECT_SOUND_CLIPS].sort());
  const view = render(<SwedishSoundPlay trainingMode="listen"/>);
  const heard:string[]=[];
  for(let i=0;i<deck.length;i++){
    await waitFor(()=>expect(clips).toHaveLength(2*i+1));
    heard.push(clips[2*i]);
    click('Hör ljudet');
    await waitFor(()=>expect(clips).toHaveLength(2*i+2));
    expect(clips[2*i+1]).toBe(heard[i]);
    click('Nästa');
  }
  expect(new Set(heard).size).toBe(19);
  await waitFor(()=>expect(clips).toHaveLength(2*deck.length+1));
  expect(clips[2*deck.length]).not.toBe(heard[deck.length-1]); // no immediate repeat across deck boundary
  expect(speakText).toHaveBeenCalledTimes(deck.length+1);
  expect(cards(view.container)).toHaveLength(3);
  expect(cards(view.container).every(button=>!button.disabled)).toBe(true);
  view.rerender(<SwedishSoundPlay muted trainingMode="listen"/>);
  expect(pause).toHaveBeenCalled();
});
