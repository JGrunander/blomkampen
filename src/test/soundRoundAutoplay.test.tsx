import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {act,cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import SwedishSoundPlay,{Picture} from '../pages/SwedishSoundPlay';
import {speakText,cancelSpeech} from '../utils/speechHelper';
import {isAudioMuted} from '../utils/audioMute';
import {playableSoundRounds} from '../content/playableSoundRounds';
import {replayLabelForSoundRound} from '../content/soundPlayQuestionCopy';
import {shortSoundPrompt} from '../content/soundPlayAdaptive';
import type {ContentLanguage} from '../content/validation';
import type {PracticeMode} from '../content/swedishListeningPath';
vi.mock('@/components/FlowerDisplay',()=>({default:()=>null}));
vi.mock('@/utils/speechHelper',()=>({speakText:vi.fn(),cancelSpeech:vi.fn()}));
vi.mock('@/utils/audioMute',()=>({isAudioMuted:vi.fn(()=>false)}));
vi.mock('@/content/soundRoundQueue',async(importOriginal)=>({...await importOriginal<typeof import('../content/soundRoundQueue')>(),createSoundPlayDeck:(rounds:unknown[])=>rounds}));
const languages:ContentLanguage[]=['sv','en','fi','nb','da','de','es','fr','sr','zh-Hans','ja','ko'];
let clips:string[];
beforeEach(()=>{clips=[];vi.mocked(speakText).mockResolvedValue('spoken');vi.mocked(isAudioMuted).mockReturnValue(false);vi.stubGlobal('Audio',class{onerror=null;pause=vi.fn();play=vi.fn().mockResolvedValue(undefined);constructor(src:string){clips.push(src);}});});
afterEach(()=>{cleanup();vi.clearAllMocks();vi.unstubAllGlobals();});
function next(){const buttons=screen.getAllByRole('button');const b=buttons.find(b=>b.classList.contains('sound-play-forward'));if(!b)throw Error('Missing next');fireEvent.click(b);}
for(const language of languages)for(const mode of (['rhyme','sentence','syllables','onset','oddOnset','removePart','memory'] as PracticeMode[]).filter(mode=>!(language==='ja'&&mode==='sentence')))it(`${language}/${mode}: starts both rounds automatically, then uses the actual short cue`,async()=>{
 const rounds=playableSoundRounds(language,mode);expect(rounds.length).toBeGreaterThan(1);
 render(<SwedishSoundPlay language={language} trainingMode={mode}/>);
 await waitFor(()=>expect(speakText).toHaveBeenCalledTimes(1));await act(async()=>{});
 const first=vi.mocked(speakText).mock.calls[0];expect(first[1]).toBe(language);expect(first[0].length).toBeGreaterThan(0);
 next();await waitFor(()=>expect(speakText).toHaveBeenCalledTimes(2));
 const brief=shortSoundPrompt(rounds[1],language);
 expect(vi.mocked(speakText).mock.calls[1]).toEqual([brief??rounds[1][0],language]);
});
for(const language of languages)it(language+': automatically introduces recorded sounds only once',async()=>{
 render(<SwedishSoundPlay language={language} trainingMode="listen"/>);
 await waitFor(()=>expect(clips).toHaveLength(1));expect(speakText).toHaveBeenCalledTimes(1);
 next();await waitFor(()=>expect(clips).toHaveLength(2));expect(speakText).toHaveBeenCalledTimes(1);
});
it('remembers a completed category introduction when returning to it',async()=>{
 const view=render(<SwedishSoundPlay language="sv" trainingMode="rhyme"/>);await act(async()=>{});
 view.rerender(<SwedishSoundPlay language="sv" trainingMode="onset"/>);await act(async()=>{});
 view.rerender(<SwedishSoundPlay language="sv" trainingMode="rhyme"/>);await act(async()=>{});
 expect(vi.mocked(speakText).mock.calls.at(-1)?.[0]).toBe(shortSoundPrompt(playableSoundRounds('sv','rhyme')[0],'sv'));
});
it('respects mute, starts when unmuted, and feedback/count changes do not restart speech',async()=>{
 const view=render(<SwedishSoundPlay language="sv" trainingMode="syllables" muted/>);expect(speakText).not.toHaveBeenCalled();
 view.rerender(<SwedishSoundPlay language="sv" trainingMode="syllables"/>);await act(async()=>{});expect(speakText).toHaveBeenCalledTimes(1);
 fireEvent.click(screen.getByRole('button',{name:'Klappa här'}));fireEvent.click(screen.getByRole('button',{name:'Ångra en klappning'}));expect(speakText).toHaveBeenCalledTimes(1);
 view.rerender(<SwedishSoundPlay language="sv" trainingMode="syllables" muted/>);expect(cancelSpeech).toHaveBeenCalled();
});
it('shows retry feedback on unavailable autoplay and retries the introduction',async()=>{
 vi.mocked(speakText).mockResolvedValueOnce('unavailable');render(<SwedishSoundPlay language="sv" trainingMode="rhyme"/>);await act(async()=>{});
 expect(screen.getByText(/Frågan kunde inte läsas upp/)).toBeTruthy();const first=vi.mocked(speakText).mock.calls[0][0];
 fireEvent.click(screen.getByRole('button',{name:replayLabelForSoundRound('sv',playableSoundRounds('sv','rhyme')[0],'rhyme')}));await act(async()=>{});expect(vi.mocked(speakText).mock.calls[1][0]).toBe(first);
});
it('renders one lamb drawing with no plant or extra symbol',()=>{
 const {container}=render(<Picture word="lamm"/>);expect(container.querySelector('img')?.getAttribute('src')).toBe('/sound-play/lamb.svg');expect(container.textContent).toBe('');
});
