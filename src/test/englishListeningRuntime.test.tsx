import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {act,cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import SwedishSoundPlay from '@/pages/SwedishSoundPlay';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import * as rounds from '@/content/playableSoundRounds';
import {shortSoundPrompt} from '@/content/soundPlayAdaptive';
import {createSoundPlayDeck} from '@/content/soundRoundQueue';
import {speakText,cancelSpeech} from '@/utils/speechHelper';
vi.mock('@/components/FlowerDisplay',()=>({default:()=> <div/>}));
vi.mock('@/utils/speechHelper',()=>({speakText:vi.fn(),cancelSpeech:vi.fn()}));
beforeEach(()=>{vi.mocked(speakText).mockResolvedValue('spoken');vi.spyOn(Math,'random').mockReturnValue(0);});
const settleSpeech=async()=>{await act(async()=>{});};
const feedback=()=>document.querySelector('.sound-play-compact-actions p[role="status"]')!;
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.clearAllMocks();vi.unstubAllGlobals();});

it('shows the reviewed English card labels, names each picture aloud and retains placements after retry',async()=>{
  const deck=createSoundPlayDeck(playableSoundRounds('en','ending'),'ending',()=>0);
  render(<SwedishSoundPlay language="en" trainingMode="ending"/>);
  await settleSpeech();
  const task=deck[0],positions=()=>screen.getAllByRole('button').filter(b=>b.classList.contains('flex-1')).map(b=>b.getAttribute('aria-label'));
  expect(screen.queryByText(task[0])).toBeNull();for(const word of task[2])expect(screen.getByText(word.charAt(0).toUpperCase()+word.slice(1))).toBeVisible();
  const before=positions();fireEvent.click(screen.getByRole('button',{name:'Play: '+task[2][0].charAt(0).toUpperCase()+task[2][0].slice(1)}));
  expect(speakText).toHaveBeenLastCalledWith(task[2][0].charAt(0).toUpperCase()+task[2][0].slice(1),'en');
  fireEvent.click(screen.getByRole('button',{name:before.find(w=>w?.toLowerCase()!==task[1])!}));expect(positions()).toEqual(before);
  fireEvent.click(screen.getByRole('button',{name:'Hear the word'}));expect(shortSoundPrompt(task,'en')).toBeTruthy();expect(speakText).toHaveBeenLastCalledWith(shortSoundPrompt(task,'en'),'en');expect(positions()).toEqual(before);
});

it('counts and retries the same English sentence without showing its text',async()=>{
  const task=playableSoundRounds('en','sentence')[0];vi.spyOn(rounds,'playableSoundRounds').mockReturnValue([task]);
  render(<SwedishSoundPlay language="en" trainingMode="sentence"/>);
  expect(screen.queryByText('Dogs bark.')).toBeNull();expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining('Dogs bark.'),'en');
  await settleSpeech();
  const tap=()=>fireEvent.click(screen.getByRole('button',{name:/Tap here/}));
  const done=()=>fireEvent.click(screen.getByRole('button',{name:/Check answer/}));
  tap();expect(screen.getByText('1 time')).toBeVisible();done();expect(screen.getByText('0 times')).toBeVisible();expect(feedback().textContent).toContain('Try again');expect(screen.queryByTestId('sound-play-revealed-answer')).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:'Hear the sentence'}));expect(speakText).toHaveBeenLastCalledWith('Dogs bark.','en');
  tap();tap();const calls=vi.mocked(speakText).mock.calls.length;done();expect(speakText).toHaveBeenCalledTimes(calls);expect(feedback().textContent).toContain('Correct!');expect(feedback().textContent).toContain('2 words');expect(screen.getByTestId('sound-play-revealed-answer')).toBeVisible();
  fireEvent.click(screen.getByRole('button',{name:'Next game'}));expect(screen.getByText('0 times')).toBeTruthy();expect(screen.queryByText('Dogs bark.')).toBeNull();
});

it('plays an English instruction before the same environmental clip on replay',async()=>{
  let finish:(r:'spoken')=>void;vi.mocked(speakText).mockImplementation(()=>new Promise(r=>{finish=r;}));
  const clips:string[]=[],play=vi.fn().mockResolvedValue(undefined),pause=vi.fn();vi.stubGlobal('Audio',class {play=play;pause=pause;constructor(src:string){clips.push(src);}});
  render(<SwedishSoundPlay language="en" trainingMode="listen"/>);
  expect(play).not.toHaveBeenCalled();expect(speakText).toHaveBeenCalledWith('What is making that sound?','en');
  await act(async()=>finish('spoken'));expect(play).toHaveBeenCalledTimes(1);const calls=vi.mocked(speakText).mock.calls.length;fireEvent.click(screen.getByRole('button',{name:'Hear the sound'}));expect(play).toHaveBeenCalledTimes(2);expect(speakText).toHaveBeenCalledTimes(calls);
  expect(clips).toHaveLength(2);expect(clips[0]).toBe(clips[1]);expect(pause).toHaveBeenCalled();
});

it('handles missing English speech and mute without silently passing the task',async()=>{
  vi.mocked(speakText).mockResolvedValue('unavailable');const view=render(<SwedishSoundPlay language="en" trainingMode="syllables"/>);
  await waitFor(()=>expect(screen.getByText(/Check the English voice/)).toBeTruthy());
  view.rerender(<SwedishSoundPlay language="en" trainingMode="syllables" muted/>);vi.mocked(speakText).mockClear();
  fireEvent.click(screen.getByRole('button',{name:'Hear the word'}));expect(speakText).not.toHaveBeenCalled();expect(screen.getByText(/Turn on sound/)).toBeTruthy();
});

it('resets the English queue and count after switching away and back',()=>{
  const view=render(<SwedishSoundPlay language="en" trainingMode="sentence"/>);
  fireEvent.click(screen.getByRole('button',{name:/Tap here/}));view.rerender(<SwedishSoundPlay language="sv" trainingMode="sentence"/>);
  expect(screen.getByText('0 gånger')).toBeTruthy();expect(speakText).toHaveBeenLastCalledWith(expect.any(String),'sv');
  view.rerender(<SwedishSoundPlay language="en" trainingMode="sentence"/>);expect(screen.getByText('0 times')).toBeTruthy();expect(cancelSpeech).toHaveBeenCalled();expect(speakText).toHaveBeenLastCalledWith(expect.any(String),'en');
});

it('replays the unchanged multiword memory sequence and card placements after an incorrect answer',async()=>{
  const task=playableSoundRounds('en','memory').find(r=>r[1]==='bald man')!;
  expect(task).toBeTruthy();expect(task[3]?.sequence?.[task[3]!.position!]).toBe('bald man');
  vi.spyOn(rounds,'playableSoundRounds').mockReturnValue([task]);
  render(<SwedishSoundPlay language="en" trainingMode="memory"/>);
  await settleSpeech();
  const positions=()=>screen.getAllByRole('button').filter(b=>b.classList.contains('flex-1')).map(b=>b.getAttribute('aria-label'));
  const before=positions();const wrong=task[2].find(w=>w!==task[1])!;
  fireEvent.click(screen.getByRole('button',{name:wrong.charAt(0).toUpperCase()+wrong.slice(1)}));
  expect(positions()).toEqual(before);
  fireEvent.click(screen.getByRole('button',{name:'Hear the words'}));
  expect(speakText).toHaveBeenLastCalledWith(task[3]!.sequence!.join(' … '),'en');expect(positions()).toEqual(before);
  fireEvent.click(screen.getByRole('button',{name:'Play: Bald man'}));
  expect(speakText).toHaveBeenLastCalledWith('Bald man','en');expect(positions()).toEqual(before);
});
