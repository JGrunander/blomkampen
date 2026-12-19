import { exactRoleName } from './soundChallengeUiTestSupport';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {act,cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import SwedishSoundPlay from '@/pages/SwedishSoundPlay';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import * as rounds from '@/content/playableSoundRounds';
import {createSoundPlayDeck} from '@/content/soundRoundQueue';
import {speakText,cancelSpeech} from '@/utils/speechHelper';
vi.mock('@/components/FlowerDisplay',()=>({default:()=> <div/>}));
vi.mock('@/utils/speechHelper',()=>({speakText:vi.fn(),cancelSpeech:vi.fn()}));
beforeEach(()=>{vi.mocked(speakText).mockResolvedValue('spoken');vi.spyOn(Math,'random').mockReturnValue(0);});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.clearAllMocks();vi.unstubAllGlobals();});
const label=(word:string)=>word.charAt(0).toUpperCase()+word.slice(1);
const positions=(root:HTMLElement)=>Array.from(root.querySelectorAll('.sound-play-picture-card'),b=>b.getAttribute('aria-label'));
const hear=(name:string)=>fireEvent.click(screen.getByRole('button',{name:exactRoleName(name)}));
const flush=()=>act(async()=>{});
// The counter itself is a native output, independent of status badge text.
const counter=(root:HTMLElement)=>root.querySelector('output');

it('shows the reviewed English card labels, names each picture aloud and retains placements after retry',async()=>{
  const deck=createSoundPlayDeck(playableSoundRounds('en','ending'),'ending',()=>0);
  const view=render(<SwedishSoundPlay language="en" trainingMode="ending"/>);
  const task=deck[0], cue=task[0].match(/^Which word ends with the same sound as (.+)\?$/u)?.[1];
  expect(cue).toBeTruthy();
  await flush();
  expect(speakText).toHaveBeenLastCalledWith('Which ends with the same sound? … '+cue,'en',{exerciseId:expect.stringMatching(/^sound-play:en:/)});
  expect(screen.queryByText(task[0])).toBeNull();
  for(const word of task[2])expect(screen.getByText(label(word))).toBeVisible();
  const before=positions(view.container);
  expect(before).toEqual(task[2].map(label));
  hear('Play: '+label(task[2][0]));
  expect(speakText).toHaveBeenLastCalledWith(label(task[2][0]),'en',{exerciseId:expect.stringMatching(/^sound-play:en:/)});
  hear(label(task[2].find(w=>w!==task[1])!));
  expect(positions(view.container)).toEqual(before);
  hear('Hear the word');expect(speakText).toHaveBeenLastCalledWith('Which ends with the same sound? … '+cue,'en',{exerciseId:expect.stringMatching(/^sound-play:en:/)});
  expect(positions(view.container)).toEqual(before);
});

it('counts and retries the same English sentence without showing its text',async()=>{
  const [task,other]=playableSoundRounds('en','sentence');
  expect(task[0]).toBe('Dogs bark.');expect(task[3]?.taps).toBe(2);
  // Random zero puts the second of these two distinct real source tasks first.
  vi.spyOn(rounds,'playableSoundRounds').mockReturnValue([other,task]);
  const view=render(<SwedishSoundPlay language="en" trainingMode="sentence"/>);
  await flush();
  expect(screen.queryByText('Dogs bark.')).toBeNull();
  expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining('Dogs bark.'),'en',{exerciseId:expect.stringMatching(/^sound-play:en:/)});
  const tap=()=>hear('Tap here'), done=()=>hear('Check answer');
  tap();expect(counter(view.container)).toHaveTextContent('1 time');done();
  expect(counter(view.container)).toHaveTextContent('0 times');
  expect(screen.getByText('Try again')).toBeVisible();
  expect(screen.queryByTestId('sound-play-revealed-answer')).toBeNull();
  hear('Hear the sentence');expect(speakText).toHaveBeenLastCalledWith(expect.stringMatching(/^.+ … Dogs bark\.$/),'en',{exerciseId:expect.stringMatching(/^sound-play:en:/)});
  await flush();
  tap();tap();const calls=vi.mocked(speakText).mock.calls.length;done();
  const reveal=screen.getByTestId('sound-play-revealed-answer');
  expect(reveal).toHaveTextContent('2 words');
  expect(reveal.querySelector('.flex-nowrap')?.textContent).toBe('Dogs|bark');
  expect(speakText).toHaveBeenCalledTimes(calls); // feedback is visual, never a new spoken answer
  hear('Next game');expect(counter(view.container)).toHaveTextContent('0 times');
  expect(screen.queryByTestId('sound-play-revealed-answer')).toBeNull();
  expect(speakText).toHaveBeenLastCalledWith(other[0],'en',{exerciseId:expect.stringMatching(/^sound-play:en:/)});
  expect(view.container.querySelector('[data-sound-play]')).toHaveAttribute('data-round-index','1');
});

it('plays an English instruction before the same environmental clip on replay',async()=>{
  let finish!:(r:'spoken')=>void;vi.mocked(speakText).mockImplementation(()=>new Promise(r=>{finish=r;}));
  const clips:string[]=[],play=vi.fn().mockResolvedValue(undefined),pause=vi.fn();
  vi.stubGlobal('Audio',class {play=play;pause=pause;constructor(src:string){clips.push(src);}});
  render(<SwedishSoundPlay language="en" trainingMode="listen"/>);
  expect(play).not.toHaveBeenCalled();
  expect(speakText).toHaveBeenCalledWith('What is making that sound?','en',{exerciseId:expect.stringMatching(/^sound-play:en:object:[^:]+:instruction$/)});
  await act(async()=>finish('spoken'));
  expect(play).toHaveBeenCalledTimes(1);
  hear('Hear the sound');
  await act(async()=>finish('spoken'));
  await waitFor(()=>expect(play).toHaveBeenCalledTimes(2));
  expect(speakText).toHaveBeenCalledTimes(2); // manual replay includes the instruction
  expect(clips).toHaveLength(2);expect(clips[0]).toBe(clips[1]);expect(pause).toHaveBeenCalled();
});

it('handles missing English speech and mute without silently passing the task',async()=>{
  vi.mocked(speakText).mockResolvedValue('unavailable');const view=render(<SwedishSoundPlay language="en" trainingMode="syllables"/>);
  await waitFor(()=>expect(screen.getByText(/Check the English voice/)).toBeTruthy());
  view.rerender(<SwedishSoundPlay language="en" trainingMode="syllables" muted/>);vi.mocked(speakText).mockClear();
  hear('Hear the word');expect(speakText).not.toHaveBeenCalled();
  expect(screen.getByText(/Turn on sound/)).toBeTruthy();
  expect(screen.queryByTestId('sound-play-revealed-answer')).toBeNull();
});

it('resets the English queue and count after switching away and back',async()=>{
  const view=render(<SwedishSoundPlay language="en" trainingMode="sentence"/>);
  await flush();
  hear('Tap here');expect(counter(view.container)).toHaveTextContent('1 time');
  view.rerender(<SwedishSoundPlay language="sv" trainingMode="sentence"/>);
  expect(counter(view.container)).toHaveTextContent('0 gånger');expect(speakText).toHaveBeenLastCalledWith(expect.any(String),'sv',{exerciseId:expect.stringMatching(/^sound-play:sv:/)});
  await flush();
  view.rerender(<SwedishSoundPlay language="en" trainingMode="sentence"/>);
  expect(counter(view.container)).toHaveTextContent('0 times');expect(cancelSpeech).toHaveBeenCalled();expect(speakText).toHaveBeenLastCalledWith(expect.any(String),'en',{exerciseId:expect.stringMatching(/^sound-play:en:/)});
});

it('replays the unchanged multiword memory sequence and card placements after an incorrect answer',async()=>{
  const task=playableSoundRounds('en','memory').find(r=>r[1]==='bald man')!;
  expect(task).toBeTruthy();expect(task[3]?.sequence?.[task[3]!.position!]).toBe('bald man');
  vi.spyOn(rounds,'playableSoundRounds').mockReturnValue([task]);
  const view=render(<SwedishSoundPlay language="en" trainingMode="memory"/>);
  await flush();
  const before=positions(view.container);expect(before).toHaveLength(3);
  const wrong=task[2].find(w=>w!==task[1])!;
  hear(label(wrong));expect(positions(view.container)).toEqual(before);
  hear('Hear the words');
  expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining(' … '+task[3]!.sequence!.join(' … ')),'en',{exerciseId:expect.stringMatching(/^sound-play:en:/)});expect(positions(view.container)).toEqual(before);
  hear('Play: Bald man');
  expect(speakText).toHaveBeenLastCalledWith('Bald man','en',{exerciseId:expect.stringMatching(/^sound-play:en:/)});expect(positions(view.container)).toEqual(before);
});
