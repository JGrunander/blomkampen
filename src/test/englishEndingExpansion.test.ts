import { englishGrowth } from "./englishAdditionsGrowth";
import {expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import source from '@/content/englishListeningPath.json';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import {isEnglishAddedRound} from '@/content/englishSoundPlayAdditions';
import {createSoundPlayDeck,soundRoundIdentity} from '@/content/soundRoundQueue';
const review=JSON.parse(readFileSync('docs/content-review/sound-play-en-03.json','utf8'));
it('preserves the32 reviewed endings and adds64 distinct pictured targets',()=>{
 expect(review.tasks).toHaveLength(64);expect(new Set(review.tasks.map((r:any)=>r.answer)).size).toBe(64);
 expect(source.ending.slice(0,32)).toEqual(review.preservedTasks);
 const bank=playableSoundRounds('en','ending').filter(r=>!isEnglishAddedRound(r));expect(bank).toHaveLength(1096);
 expect(createSoundPlayDeck(bank,'ending',()=>0.3)).toHaveLength(96);
 for(const task of review.tasks) {
  expect(source.ending).toContainEqual(task);
  expect(review.pictureSourceAssessment[task.answer]).toBeTruthy();
  expect(bank.some(r=>r[1]===task.answer&&r[0]===`Which word ends with the same sound as ${task.cue}?`)).toBe(true);
 }
});
it('checks silent letters, clusters and audible endings with explicit sound oracles',()=>{
 const f:Record<string,string>=source.finalSounds;
 expect(f.horse).toBe('s');expect(f.fox).toBe('s');expect(f.egg).toBe('g');
 expect(f.toothbrush).toBe('ʃ');expect(f.jellyfish).toBe('ʃ');expect(f.crocodile).toBe('l');expect(f.elephant).toBe('t');
 for(const [,answer,options]of playableSoundRounds('en','ending')) for(const wrong of options.filter(w=>w!==answer))expect(f[wrong]).not.toBe(f[answer]);
 expect(new Set(playableSoundRounds('en','all').map(soundRoundIdentity)).size).toBe(2126 + englishGrowth);
 expect(playableSoundRounds('en','memory')).toHaveLength(5306);
});
