import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react';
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

it('explains the actual compound after the child solves the skola task', () => {
  const task = playableSoundRounds('sv', 'compounds').find(round => round[1] === 'skolväska')!;
  vi.spyOn(roundSource, 'playableSoundRounds').mockReturnValue([task]);
  render(<SwedishSoundPlay trainingMode="compounds"/>);
  fireEvent.click(screen.getByRole('button', {name: 'Skolväska'}));
  expect(speakText).toHaveBeenLastCalledWith('Rätt! Skola och väska blir skolväska.', 'sv');
});

it('keeps the real shuffled task and picture positions on wrong answer and replay', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const deck = createSoundPlayDeck(playableSoundRounds('sv', 'ending'), 'ending', () => 0);
  render(<SwedishSoundPlay trainingMode="ending"/>);
  const [question, answer, options] = deck[0];
  const positions = () => screen.getAllByRole('button').filter(button => button.classList.contains('flex-1')).map(button => button.getAttribute('aria-label'));
  const before = positions();
  fireEvent.click(screen.getByRole('button', {name: soundPlayText(options.find(word => word !== answer)!)}));
  expect(positions()).toEqual(before);
  fireEvent.click(screen.getByRole('button', {name: 'Spela upp frågan'}));
  expect(speakText).toHaveBeenLastCalledWith(question, 'sv');
  expect(positions()).toEqual(before);
  fireEvent.click(screen.getByRole('button', {name: soundPlayText(answer)}));
  fireEvent.click(screen.getByRole('button', {name: /Nästa lek/}));
  expect(speakText).toHaveBeenLastCalledWith(deck[1][0], 'sv');
  expect(deck[1][0]).not.toBe(question);
});

it('resets a progressed same-mode session when the language changes', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const deck = createSoundPlayDeck(playableSoundRounds('sv', 'rhyme'), 'rhyme', () => 0);
  const view = render(<SwedishSoundPlay trainingMode="rhyme"/>);
  fireEvent.click(screen.getByRole('button', {name: soundPlayText(deck[0][1])}));
  fireEvent.click(screen.getByRole('button', {name: /Nästa lek/}));
  view.rerender(<SwedishSoundPlay language="en" trainingMode="rhyme"/>);
  expect(speakText).toHaveBeenLastCalledWith(createSoundPlayDeck(playableSoundRounds('en', 'rhyme'), 'rhyme', () => 0)[0][0], 'en');
  expect(screen.queryByRole('button', {name: /Next game/})).toBeNull();
  expect(cancelSpeech).toHaveBeenCalled();
});

it('starts a fresh deck only after all twelve listening tasks are solved', async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  const play = vi.fn().mockResolvedValue(undefined), pause = vi.fn();
  vi.stubGlobal('Audio', class {play = play; pause = pause;});
  const deck = createSoundPlayDeck(playableSoundRounds('sv', 'listen'), 'listen', () => 0);
  const view = render(<SwedishSoundPlay trainingMode="listen"/>);
  await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
  for (let i = 0; i < deck.length; i++) {
    fireEvent.click(screen.getByRole('button', {name: soundPlayText(deck[i][1])}));
    fireEvent.click(screen.getByRole('button', {name: i === deck.length - 1 ? 'Spela igen' : /Nästa lek/}));
    await waitFor(() => expect(play).toHaveBeenCalledTimes(i + 2));
  }
  expect(play).toHaveBeenCalledTimes(13);
  expect(screen.getByRole('button', {name: soundPlayText(deck[0][1])})).not.toBeDisabled();
  view.rerender(<SwedishSoundPlay muted trainingMode="listen"/>);
  expect(pause).toHaveBeenCalled();
  vi.unstubAllGlobals();
});
