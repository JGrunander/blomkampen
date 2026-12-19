import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import SwedishSoundPlay from '@/pages/SwedishSoundPlay';
import * as rounds from '@/content/playableSoundRounds';
import {speakText} from '@/utils/speechHelper';
vi.mock('@/components/FlowerDisplay',()=>({default:()=> <div/>}));
vi.mock('@/utils/speechHelper',()=>({speakText:vi.fn(),cancelSpeech:vi.fn()}));
beforeEach(()=>{vi.mocked(speakText).mockResolvedValue('spoken');vi.spyOn(Math,'random').mockReturnValue(0);});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.clearAllMocks();});
it('counts the chosen Finnish word without showing it before solving and replays the same word after a wrong count',()=>{
 const task=rounds.playableSoundRounds('fi','syllables').find(r=>r[0]==='kissa')!;vi.spyOn(rounds,'playableSoundRounds').mockReturnValue([task]);
 render(<SwedishSoundPlay language="fi" trainingMode="syllables"/>);expect(screen.queryByText('kissa')).toBeNull();expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining('… kissa'),'fi',{exerciseId:expect.stringMatching(/^sound-play:fi:/)});
 fireEvent.click(screen.getByRole('button',{name:'Taputa tästä'}));fireEvent.click(screen.getByRole('button',{name:'Tarkista vastaus'}));expect(screen.getByText('Yritä uudelleen')).toBeTruthy();
 fireEvent.click(screen.getByRole('button',{name:'Kuuntele sana'}));expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining('… kissa'),'fi',{exerciseId:expect.stringMatching(/^sound-play:fi:/)});
 fireEvent.click(screen.getByRole('button',{name:'Taputa tästä'}));fireEvent.click(screen.getByRole('button',{name:'Taputa tästä'}));fireEvent.click(screen.getByRole('button',{name:'Tarkista vastaus'}));
 expect(screen.getByTestId('sound-play-revealed-answer')).toHaveTextContent(/2 tavua/);
});
it('keeps duration-contrast pictures and the spoken Finnish example stable after a wrong choice',()=>{
 const task=rounds.playableSoundRounds('fi','quantity')[0];vi.spyOn(rounds,'playableSoundRounds').mockReturnValue([task]);
 render(<SwedishSoundPlay language="fi" trainingMode="quantity"/>);expect(screen.queryByText(task[0])).toBeNull();
 const positions=()=>screen.getAllByRole('button').filter(b=>b.classList.contains('flex-1')).map(b=>b.getAttribute('aria-label'));const before=positions();
 fireEvent.click(screen.getByRole('button',{name:'Tuuli'}));expect(positions()).toEqual(before);
 fireEvent.click(screen.getByRole('button',{name:'Kuuntele sana'}));expect(speakText).toHaveBeenLastCalledWith(expect.stringContaining(task[0]),'fi',{exerciseId:expect.stringMatching(/^sound-play:fi:/)});expect(positions()).toEqual(before);
 fireEvent.click(screen.getByRole('button',{name:'Kuuntele: Tuli'}));expect(speakText).toHaveBeenLastCalledWith('Tuli','fi',{exerciseId:expect.stringMatching(/^sound-play:fi:/)});
 fireEvent.click(screen.getByRole('button',{name:'Tuli'}));expect(screen.getByRole('button',{name:'Tuli, Hienoa!'}).style.color).toBe('rgb(20, 83, 45)');
});
it('uses Finnish speech failure and mute messages without accepting an unheard example',async()=>{
 vi.mocked(speakText).mockResolvedValue('unavailable');const view=render(<SwedishSoundPlay language="fi" trainingMode="syllables"/>);
 await waitFor(()=>expect(screen.getByText(/Tarkista suomenkielinen ääni/)).toBeTruthy());
 view.rerender(<SwedishSoundPlay language="fi" trainingMode="syllables" muted/>);vi.mocked(speakText).mockClear();fireEvent.click(screen.getByRole('button',{name:'Kuuntele sana'}));expect(speakText).not.toHaveBeenCalled();expect(screen.getByText(/Laita ääni päälle/)).toBeTruthy();
});

it('renders a concrete nail for naula without printing the answer in the image',()=>{
 const task=rounds.playableSoundRounds('fi','rhyme').find(r=>r[1]==='naula')!;vi.spyOn(rounds,'playableSoundRounds').mockReturnValue([task]);
 render(<SwedishSoundPlay language="fi" trainingMode="rhyme"/>);
 const card=screen.getByRole('button',{name:'Naula'}),image=card.querySelector('img')!;
 expect(image.getAttribute('src')).toBe('/sound-play/nail.svg');expect(image.getAttribute('alt')).toBe('');expect(image.getAttribute('aria-hidden')).toBe('true');
 fireEvent.click(screen.getByRole('button',{name:'Kuuntele: Naula'}));expect(speakText).toHaveBeenLastCalledWith('Naula','fi',{exerciseId:expect.stringMatching(/^sound-play:fi:/)});
});
