import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {act,cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import SwedishSoundPlay,{Picture} from '../pages/SwedishSoundPlay';
import {speakText,cancelSpeech} from '../utils/speechHelper';
import {isAudioMuted} from '../utils/audioMute';
import {playableSoundRounds} from '../content/playableSoundRounds';
import {questionForSoundRound,replayLabelForSoundRound} from '../content/soundPlayQuestionCopy';
import {createSoundPlayDeck} from '../content/soundRoundQueue';
import {shortSoundPrompt} from '../content/soundPlayAdaptive';
import {localSoundPlay} from '../content/localSoundPlay';
import type {ContentLanguage} from '../content/validation';
import type {PracticeMode} from '../content/swedishListeningPath';
vi.mock('@/components/FlowerDisplay',()=>({default:()=>null}));
vi.mock('@/utils/speechHelper',()=>({speakText:vi.fn(),cancelSpeech:vi.fn()}));
vi.mock('@/utils/audioMute',()=>({isAudioMuted:vi.fn(()=>false)}));
vi.mock('@/content/soundRoundQueue',async(importOriginal)=>({...await importOriginal<typeof import('../content/soundRoundQueue')>(),createSoundPlayDeck:vi.fn((rounds:unknown[])=>rounds)}));
const languages:ContentLanguage[]=['sv','en','fi','nb','da','de','es','fr','sr','zh-Hans','ja','ko'];
let clips:string[];
beforeEach(()=>{clips=[];vi.mocked(speakText).mockResolvedValue('spoken');vi.mocked(isAudioMuted).mockReturnValue(false);vi.stubGlobal('Audio',class{onerror=null;pause=vi.fn();play=vi.fn().mockResolvedValue(undefined);constructor(src:string){clips.push(src);}});});
afterEach(()=>{cleanup();vi.clearAllMocks();vi.unstubAllGlobals();});
function next(language:ContentLanguage='sv'){const name=language==='sv'?'Nästa':localSoundPlay(language)?.ui[3]??(language==='en'?'Next game':'Nästa');const b=screen.getByRole('button',{name:accessibleName=>accessibleName===name});expect(b).toBeEnabled();fireEvent.click(b);}
function expectInstructionCall(call:unknown,text:string,language:ContentLanguage,round:ReturnType<typeof playableSoundRounds>[number]){
 expect(call).toEqual([text,language,{exerciseId:`sound-play:${language}:${round[3]?.oralTaskId??'general'}:instruction`}]);
}
for(const language of languages)for(const mode of (['rhyme','sentence','syllables','onset','oddOnset','removePart','memory'] as PracticeMode[]).filter(mode=>!(language==='ja'&&mode==='sentence')))it(`${language}/${mode}: starts both rounds automatically, then uses the actual short cue`,async()=>{
 const rounds=playableSoundRounds(language,mode);expect(rounds.length).toBeGreaterThan(1);
 render(<SwedishSoundPlay language={language} trainingMode={mode}/>);
 await waitFor(()=>expect(speakText).toHaveBeenCalledTimes(1));await act(async()=>{});
 const first=vi.mocked(speakText).mock.calls[0];expect(first[1]).toBe(language);expect(first[0].length).toBeGreaterThan(0);
 expect(first[2]).toEqual({exerciseId:`sound-play:${language}:${rounds[0][3]?.oralTaskId??'general'}:instruction`});
 next(language);await waitFor(()=>expect(speakText).toHaveBeenCalledTimes(2));
 const brief=shortSoundPrompt(rounds[1],language)??rounds[1][0];
 const question=questionForSoundRound(language,rounds[1],mode);
 const changedQuestion=question!==questionForSoundRound(language,rounds[0],mode);
 expectInstructionCall(vi.mocked(speakText).mock.calls[1],changedQuestion&&question!==brief?question+' … '+brief:brief,language,rounds[1]);
});
for(const language of languages)it(language+': automatically introduces recorded sounds only once',async()=>{
 render(<SwedishSoundPlay language={language} trainingMode="listen"/>);
 await waitFor(()=>expect(clips).toHaveLength(1));expect(speakText).toHaveBeenCalledTimes(1);
 next(language);await waitFor(()=>expect(clips).toHaveLength(2));expect(speakText).toHaveBeenCalledTimes(1);
});
it('reintroduces a completed category when returning to it',async()=>{
 const view=render(<SwedishSoundPlay language="sv" trainingMode="rhyme"/>);await act(async()=>{});
 const first=vi.mocked(speakText).mock.calls.at(-1);
 view.rerender(<SwedishSoundPlay language="sv" trainingMode="onset"/>);await act(async()=>{});
 view.rerender(<SwedishSoundPlay language="sv" trainingMode="rhyme"/>);await act(async()=>{});
 expect(vi.mocked(speakText).mock.calls.at(-1)).toEqual(first);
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


for (const mode of ['rhyme','syllables','sentence'] as const) it(mode+': does not repeat an introduction interrupted by a quick Next',async()=>{
 vi.mocked(speakText).mockImplementationOnce(()=>new Promise(()=>{}));
 const rounds=playableSoundRounds('sv',mode);
 render(<SwedishSoundPlay language="sv" trainingMode={mode}/>);
 expect(speakText).toHaveBeenCalledTimes(1);
 next();
 await waitFor(()=>expect(speakText).toHaveBeenCalledTimes(2));
 expectInstructionCall(vi.mocked(speakText).mock.calls[1],shortSoundPrompt(rounds[1],'sv')??rounds[1][0],'sv',rounds[1]);
});
it('does not repeat a recorded-sound instruction or start an old clip after quick Next',async()=>{
 let finish:(result:'spoken')=>void=()=>{};
 vi.mocked(speakText).mockImplementationOnce(()=>new Promise(resolve=>{finish=resolve;}));
 render(<SwedishSoundPlay language="sv" trainingMode="listen"/>);
 expect(speakText).toHaveBeenCalledTimes(1);
 expect(clips).toHaveLength(0);
 next();
 await waitFor(()=>expect(clips).toHaveLength(1));
 expect(speakText).toHaveBeenCalledTimes(1);
 await act(async()=>finish('spoken'));
 expect(clips).toHaveLength(1);
});
it('reintroduces an interrupted category when returning to it',async()=>{
 vi.mocked(speakText).mockImplementationOnce(()=>new Promise(()=>{}));
 const view=render(<SwedishSoundPlay language="sv" trainingMode="rhyme"/>);
 const first=vi.mocked(speakText).mock.calls[0];
 view.rerender(<SwedishSoundPlay language="sv" trainingMode="onset"/>);await act(async()=>{});
 view.rerender(<SwedishSoundPlay language="sv" trainingMode="rhyme"/>);await act(async()=>{});
 expect(vi.mocked(speakText).mock.calls.at(-1)).toEqual(first);
});

it('keeps introductions separate for languages and reintroduces on return',async()=>{
 const view=render(<SwedishSoundPlay language="sv" trainingMode="rhyme"/>);await act(async()=>{});
 const swedishFirst=vi.mocked(speakText).mock.calls.at(-1)?.[0];
 view.rerender(<SwedishSoundPlay language="fi" trainingMode="rhyme"/>);await act(async()=>{});
 const finnishFirst=vi.mocked(speakText).mock.calls.at(-1);
 expect(finnishFirst?.[1]).toBe('fi');
 expect(finnishFirst?.[0]).not.toBe(shortSoundPrompt(playableSoundRounds('fi','rhyme')[0],'fi'));
 view.rerender(<SwedishSoundPlay language="sv" trainingMode="rhyme"/>);await act(async()=>{});
 expectInstructionCall(vi.mocked(speakText).mock.calls.at(-1),swedishFirst!,'sv',playableSoundRounds('sv','rhyme')[0]);
});
it('does not consume an introduction cancelled by mute',async()=>{
 vi.mocked(speakText).mockImplementationOnce(()=>new Promise(()=>{}));
 const view=render(<SwedishSoundPlay language="sv" trainingMode="rhyme"/>);
 const first=vi.mocked(speakText).mock.calls[0];
 view.rerender(<SwedishSoundPlay language="sv" trainingMode="rhyme" muted/>);await act(async()=>{});
 view.rerender(<SwedishSoundPlay language="sv" trainingMode="rhyme"/>);await act(async()=>{});
 expect(vi.mocked(speakText).mock.calls.at(-1)).toEqual(first);
});
it('ignores a late failure of an introduction after the child has advanced',async()=>{
 let finish:(result:'error')=>void=()=>{};
 vi.mocked(speakText).mockImplementationOnce(()=>new Promise(resolve=>{finish=resolve;}));
 const rounds=playableSoundRounds('sv','rhyme');
 render(<SwedishSoundPlay language="sv" trainingMode="rhyme"/>);
 next();await act(async()=>finish('error'));
 expect(screen.queryByText(/Frågan kunde inte läsas upp/)).toBeNull();
 expectInstructionCall(vi.mocked(speakText).mock.calls.at(-1),shortSoundPrompt(rounds[1],'sv')!,'sv',rounds[1]);
});

for(const language of languages)it(language+': manual Hör replays the full instruction, while Next remains short',async()=>{
 const rounds=playableSoundRounds(language,'rhyme');
 render(<SwedishSoundPlay language={language} trainingMode="rhyme"/>);
 await act(async()=>{});next(language);await act(async()=>{});
 const cue=shortSoundPrompt(rounds[1],language);
 expect(cue).toBeTruthy();expectInstructionCall(vi.mocked(speakText).mock.calls.at(-1),cue!,language,rounds[1]);
 fireEvent.click(screen.getByRole('button',{name:replayLabelForSoundRound(language,rounds[1],'rhyme')}));await act(async()=>{});
 expectInstructionCall(vi.mocked(speakText).mock.calls.at(-1),questionForSoundRound(language,rounds[1],'rhyme')+' … '+cue,language,rounds[1]);
});
it('uses only selected category decks and keeps consecutive tasks short',async()=>{
 const selection=[{mode:'rhyme' as const},{mode:'onset' as const}];
 const rhymes=playableSoundRounds('sv','rhyme'),onsets=playableSoundRounds('sv','onset');
 const view=render(<SwedishSoundPlay language="sv" categorySelections={selection}/>);await act(async()=>{});
 expect(view.container.querySelector('[data-sound-play]')).toHaveAttribute('data-round-count',String(rhymes.length+onsets.length));
 expect(screen.getByRole('heading',{name:questionForSoundRound('sv',rhymes[0],'all')})).toBeVisible();
 next();await act(async()=>{});
 expectInstructionCall(vi.mocked(speakText).mock.calls.at(-1),shortSoundPrompt(rhymes[1],'sv')!,'sv',rhymes[1]);
});

it('introduces A, uses a short cue within A, introduces B, and reintroduces A in a mixed deck',async()=>{
 const rhymes=playableSoundRounds('sv','rhyme'),onsets=playableSoundRounds('sv','onset');
 const deck=[rhymes[0],rhymes[1],onsets[0],rhymes[2]];
 vi.mocked(createSoundPlayDeck).mockReturnValueOnce(deck);
 render(<SwedishSoundPlay language="sv" categorySelections={[{mode:'rhyme'},{mode:'onset'}]}/>);
 await act(async()=>{});
 for(let i=0;i<deck.length;i++){
  if(i>0){next();await act(async()=>{});}
  const cue=shortSoundPrompt(deck[i],'sv');expect(cue).toBeTruthy();
  const full=questionForSoundRound('sv',deck[i],'all')+' … '+cue;
  expectInstructionCall(vi.mocked(speakText).mock.calls.at(-1),i===1?cue!:full,'sv',deck[i]);
 }
});
