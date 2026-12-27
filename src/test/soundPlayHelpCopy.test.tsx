import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,render,screen} from '@testing-library/react';
import {helpForSoundRound} from '../content/soundPlayQuestionCopy';
import {soundPlayHelp} from '../content/soundPlayHelpCopy';
import {playableSoundRounds} from '../content/playableSoundRounds';
import SwedishSoundPlay from '../pages/SwedishSoundPlay';
import type {ContentLanguage} from '../content/validation';
import type {SoundPlayRound} from '../content/swedishSoundPlayWords';
vi.mock('@/components/FlowerDisplay',()=>({default:()=>null}));
vi.mock('@/utils/speechHelper',()=>({speakText:vi.fn(),cancelSpeech:vi.fn()}));
vi.mock('@/content/soundRoundQueue',async(importOriginal)=>({...await importOriginal<typeof import('../content/soundRoundQueue')>(),createSoundPlayDeck:(r:unknown[])=>r}));
afterEach(()=>cleanup());
for(const language of Object.keys(soundPlayHelp) as ContentLanguage[])it(language+': keeps the rhyme question without repeating its help copy',()=>{
 const round=playableSoundRounds(language,'rhyme')[0];const copy=helpForSoundRound(language,round,'rhyme');
 render(<SwedishSoundPlay language={language} trainingMode="rhyme" muted/>);
 expect(screen.queryByText(copy)).toBeNull();
 expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();expect(soundPlayHelp[language]).toHaveLength(language==='sv'||language==='en'?16:14); // letters and reading
 expect(soundPlayHelp[language].every(t=>t.trim().length>0)).toBe(true);
 // This unusual private listening cue must never leak into help text.
 const secret:SoundPlayRound=['Vad rimmar på hemligt-ledord?','hemligt-svar',['a','b','c'],{stage:'rhyme'}];
 expect(helpForSoundRound(language,secret,'rhyme')).not.toMatch(/hemligt/);
});
it('describes Swedish counting, choosing and positions, and preserves Japanese/Korean units',()=>{
 expect(soundPlayHelp.sv[1]).toBe('Lyssna på ordet. Välj bilden som rimmar.');
 expect(soundPlayHelp.sv[2]).toContain('Tryck en gång för varje ord');expect(soundPlayHelp.sv[3]).toContain('Klappa en gång för varje stavelse');
 expect(soundPlayHelp.sv[12]).toContain('mitten');expect(soundPlayHelp.ja[3]).toContain('モーラ');expect(soundPlayHelp.ko[2]).toContain('어절');
});
