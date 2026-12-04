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

it('shows the reviewed English card labels, names each picture aloud and retains placements after retry',()=>{
  const deck=createSoundPlayDeck(playableSoundRounds('en','ending'),'ending',()=>0);
  render(<SwedishSoundPlay language="en" trainingMode="ending"/>);
  const task=deck[0],positions=()=>screen.getAllByRole('button').filter(b=>b.classList.contains('flex-1')).map(b=>b.getAttribute('aria-label'));
  expect(screen.queryByText(task[0])).toBeNull();for(const word of task[2])expect(screen.getByText(word.charAt(0).toUpperCase()+word.slice(1))).toBeVisible();
  const before=positions();fireEvent.click(screen.getByRole('button',{name:'Play: '+task[2][0].charAt(0).toUpperCase()+task[2][0].slice(1)}));
  expect(speakText).toHaveBeenLastCalledWith(task[2][0].charAt(0).toUpperCase()+task[2][0].slice(1),'en');
  fireEvent.click(screen.getByRole('button',{name:before.find(w=>w?.toLowerCase()!==task[1])!}));expect(positions()).toEqual(before);
  fireEvent.click(screen.getByRole('button',{name:'Play the question'}));expect(speakText).toHaveBeenLastCalledWith(task[0],'en');expect(positions()).toEqual(before);
});

it('counts and retries the same English sentence without showing its text',()=>{
  const task=playableSoundRounds('en','sentence')[0];vi.spyOn(rounds,'playableSoundRounds').mockReturnValue([task]);
  render(<SwedishSoundPlay language="en" trainingMode="sentence"/>);
  expect(screen.queryByText('Dogs bark.')).toBeNull();expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining('Dogs bark.'),'en');
  const tap=()=>fireEvent.click(screen.getByRole('button',{name:/Tap here/}));
  const done=()=>fireEvent.click(screen.getByRole('button',{name:/Check answer/}));
  tap();done();expect(screen.getByText('1 tap')).toBeTruthy();
  fireEvent.click(screen.getByRole('button',{name:'Play the question'}));expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining('Dogs bark.'),'en');
  tap();tap();done();expect(speakText).toHaveBeenLastCalledWith('Correct! Dogs bark. 2 words.','en');
  fireEvent.click(screen.getByRole('button',{name:'Next game'}));expect(screen.getByText('0 taps')).toBeTruthy();expect(screen.queryByText('Dogs bark.')).toBeNull();
});

it('plays an English instruction before the same environmental clip on replay',async()=>{
  let finish:(r:'spoken')=>void;vi.mocked(speakText).mockImplementation(()=>new Promise(r=>{finish=r;}));
  const clips:string[]=[],play=vi.fn().mockResolvedValue(undefined),pause=vi.fn();vi.stubGlobal('Audio',class {play=play;pause=pause;constructor(src:string){clips.push(src);}});
  render(<SwedishSoundPlay language="en" trainingMode="listen"/>);
  expect(play).not.toHaveBeenCalled();expect(speakText).toHaveBeenCalledWith('What can you hear? Listen and choose a picture.','en');
  await act(async()=>finish('spoken'));fireEvent.click(screen.getByRole('button',{name:'Play the question'}));await act(async()=>finish('spoken'));
  expect(clips).toHaveLength(2);expect(clips[0]).toBe(clips[1]);expect(pause).toHaveBeenCalled();
});

it('handles missing English speech and mute without silently passing the task',async()=>{
  vi.mocked(speakText).mockResolvedValue('unavailable');const view=render(<SwedishSoundPlay language="en" trainingMode="syllables"/>);
  await waitFor(()=>expect(screen.getByText(/Check the English voice/)).toBeTruthy());
  view.rerender(<SwedishSoundPlay language="en" trainingMode="syllables" muted/>);vi.mocked(speakText).mockClear();
  fireEvent.click(screen.getByRole('button',{name:'Play the question'}));expect(speakText).not.toHaveBeenCalled();expect(screen.getByText(/Turn on sound/)).toBeTruthy();
});

it('resets the English queue and count after switching away and back',()=>{
  const view=render(<SwedishSoundPlay language="en" trainingMode="sentence"/>);
  fireEvent.click(screen.getByRole('button',{name:/Tap here/}));view.rerender(<SwedishSoundPlay language="sv" trainingMode="sentence"/>);
  expect(screen.getByText('0 tryck')).toBeTruthy();expect(speakText).toHaveBeenLastCalledWith(expect.any(String),'sv');
  view.rerender(<SwedishSoundPlay language="en" trainingMode="sentence"/>);expect(screen.getByText('0 taps')).toBeTruthy();expect(cancelSpeech).toHaveBeenCalled();expect(speakText).toHaveBeenLastCalledWith(expect.any(String),'en');
});

it('replays the unchanged multiword memory sequence and card placements after an incorrect answer',()=>{
  const task=playableSoundRounds('en','memory').find(r=>r[1]==='bald man')!;
  expect(task).toBeTruthy();expect(task[3]?.sequence?.[task[3]!.position!]).toBe('bald man');
  vi.spyOn(rounds,'playableSoundRounds').mockReturnValue([task]);
  render(<SwedishSoundPlay language="en" trainingMode="memory"/>);
  const positions=()=>screen.getAllByRole('button').filter(b=>b.classList.contains('flex-1')).map(b=>b.getAttribute('aria-label'));
  const before=positions();const wrong=task[2].find(w=>w!==task[1])!;
  fireEvent.click(screen.getByRole('button',{name:wrong.charAt(0).toUpperCase()+wrong.slice(1)}));
  expect(positions()).toEqual(before);
  fireEvent.click(screen.getByRole('button',{name:'Play the question'}));
  expect(speakText).toHaveBeenLastCalledWith(task[0],'en');expect(positions()).toEqual(before);
  fireEvent.click(screen.getByRole('button',{name:'Play: Bald man'}));
  expect(speakText).toHaveBeenLastCalledWith('Bald man','en');expect(positions()).toEqual(before);
});
