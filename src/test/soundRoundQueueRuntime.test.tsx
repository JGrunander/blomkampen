import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {act, cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react';
import SwedishSoundPlay from '@/pages/SwedishSoundPlay';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import * as roundSource from '@/content/playableSoundRounds';
import {soundPlayText} from '@/content/swedishSoundPlayWords';
import {shortSoundPrompt} from '@/content/soundPlayAdaptive';
import {createSoundPlayDeck} from '@/content/soundRoundQueue';
import {speakText, cancelSpeech} from '@/utils/speechHelper';

vi.mock('@/components/FlowerDisplay', () => ({default: () => <div/>}));
vi.mock('@/utils/speechHelper', () => ({speakText: vi.fn(), cancelSpeech: vi.fn()}));
beforeEach(() => {vi.mocked(speakText).mockResolvedValue("spoken");});
const settleSpeech=async()=>{await act(async()=>{});};
const feedback=()=>document.querySelector('.sound-play-compact-actions p[role="status"]')!;
afterEach(() => {cleanup(); vi.restoreAllMocks(); vi.clearAllMocks(); vi.unstubAllGlobals();});

it('explains the actual compound after the child solves the skola task', async () => {
  const task = playableSoundRounds('sv', 'compounds').find(round => round[1] === 'skolväska')!;
  vi.spyOn(roundSource, 'playableSoundRounds').mockReturnValue([task]);
  vi.spyOn(Math,'random').mockReturnValue(0);
  const shuffled=createSoundPlayDeck([task],'compounds',()=>0)[0];
  const view=render(<SwedishSoundPlay trainingMode="compounds"/>);
  await settleSpeech();
  const cards=view.container.querySelectorAll<HTMLButtonElement>('.sound-play-picture-card');
  expect(cards).toHaveLength(3);
  expect(screen.queryByText('Skolväska')).toBeNull();
  const calls=vi.mocked(speakText).mock.calls.length;
  fireEvent.click(cards[shuffled[2].indexOf(task[1])]);
  expect(feedback().textContent).toMatch(/Rätt!\s*Skola och väska blir skolväska\./i);
  expect(cards[shuffled[2].indexOf(task[1])].style.backgroundColor).toBe('rgb(187, 247, 208)');
  expect(speakText).toHaveBeenCalledTimes(calls);
});

it('keeps the real shuffled task and picture positions on wrong answer and replay', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const deck = createSoundPlayDeck(playableSoundRounds('sv', 'ending'), 'ending', () => 0);
  render(<SwedishSoundPlay trainingMode="ending"/>);
  await settleSpeech();
  const [question, answer, options] = deck[0];
  const positions = () => screen.getAllByRole('button').filter(button => button.classList.contains('flex-1')).map(button => button.getAttribute('aria-label'));
  const before = positions();
  fireEvent.click(screen.getByRole('button', {name: soundPlayText(options.find(word => word !== answer)!)}));
  expect(positions()).toEqual(before);
  fireEvent.click(screen.getByRole('button', {name: 'Hör ordet'}));
  expect(shortSoundPrompt(deck[0],'sv')).toBeTruthy();
  expect(speakText).toHaveBeenLastCalledWith(shortSoundPrompt(deck[0],'sv'), 'sv');
  expect(positions()).toEqual(before);
  fireEvent.click(screen.getByRole('button', {name: soundPlayText(answer)}));
  fireEvent.click(screen.getByRole('button', {name: /^Nästa$/}));
  expect(speakText).toHaveBeenLastCalledWith(shortSoundPrompt(deck[1],'sv'), 'sv');
  expect(deck[1][0]).not.toBe(question);
});

it('resets a progressed same-mode session when the language changes', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const deck = createSoundPlayDeck(playableSoundRounds('sv', 'rhyme'), 'rhyme', () => 0);
  const view = render(<SwedishSoundPlay trainingMode="rhyme"/>);
  await settleSpeech();
  fireEvent.click(screen.getByRole('button', {name: soundPlayText(deck[0][1])}));
  fireEvent.click(screen.getByRole('button', {name: /^Nästa$/}));
  view.rerender(<SwedishSoundPlay language="en" trainingMode="rhyme"/>);
  expect(speakText).toHaveBeenLastCalledWith(expect.any(String),'en');
  expect(screen.getByRole('button', {name: /Next game/})).toBeTruthy();
  expect(cancelSpeech).toHaveBeenCalled();
});

it('plays all nine distinct environmental tasks automatically and stops on mute', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const play = vi.fn().mockResolvedValue(undefined), pause = vi.fn();
  const clips:string[]=[];
  vi.stubGlobal('Audio', class {play = play; pause = pause; constructor(src:string){clips.push(src);}});
  const deck = createSoundPlayDeck(playableSoundRounds('sv', 'listen'), 'listen', () => 0);
  expect(deck).toHaveLength(9);
  const view = render(<SwedishSoundPlay trainingMode="listen"/>);
  expect(play).not.toHaveBeenCalled();
  await waitFor(()=>expect(play).toHaveBeenCalledTimes(1));
  for (let i=1;i<deck.length;i++) {
    fireEvent.click(screen.getByRole('button',{name:/^Nästa$/}));
    await waitFor(()=>expect(play).toHaveBeenCalledTimes(i+1));
  }
  expect(new Set(clips).size).toBe(9);
  expect(clips.every(src=>!/(knock|rain|snowstorm|ticking)/i.test(src))).toBe(true);
  expect(screen.getByRole('button',{name:soundPlayText(deck[8][1])})).not.toBeDisabled();
  fireEvent.click(screen.getByRole('button',{name:'Hör ljudet'}));
  expect(play).toHaveBeenCalledTimes(10);
  expect(clips[9]).toBe(clips[8]);
  view.rerender(<SwedishSoundPlay muted trainingMode="listen"/>);
  expect(pause).toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button',{name:'Hör ljudet'}));
  expect(play).toHaveBeenCalledTimes(10);
});
