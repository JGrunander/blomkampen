import { englishGrowth } from "./englishAdditionsGrowth";
import {expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import bank from '@/content/englishSoundPlayPictures.json';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import {englishRounds} from '@/content/englishSoundPlay';
import {englishPictureContrastKey} from '@/content/englishPictureContrast';
const review=JSON.parse(readFileSync('docs/content-review/sound-play-en-06.json','utf8'));
it('preserves700 source symbols and positions while correcting41 labels including articles and ordinals',()=>{
 const entries=Object.entries(bank);expect(review.sourcePairs).toHaveLength(700);expect(review.changes).toHaveLength(41);
 for(const [offset,[name,picture]]of review.sourcePairs.entries()){
  const change=review.changes.find((r:any)=>r.before===name);
  expect(entries[offset+600]).toEqual([change?.after??name,picture]);
 }
 expect(entries).toHaveLength(1300);expect(bank['game controller']).toBe('🎮');expect(bank['theatre masks']).toBe('🎭');
 for(const who of ['man','woman','person']){expect(bank['bald '+who]).toBeTruthy();expect(bank[who+' with bald']).toBeUndefined();expect(bank[who+' rowing a boat']).toBeTruthy();}
 expect(bank['first place medal']).toBe('🥇');expect(bank['family with an adult and a child']).toBe('🧑‍🧒');
});
it('retains explicit positions and distinct alternatives in all5306 memory sequences and legacy entrances',()=>{
 for(const rows of [playableSoundRounds('en','memory'),...(['first','middle','last']as const).map(m=>englishRounds(m))]){
  for(const [,answer,options,meta]of rows){
   expect(meta?.sequence?.[meta!.position!]).toBe(answer);expect(options).toContain(answer);
   expect(new Set(options.map(englishPictureContrastKey)).size).toBe(3);
  }
 }
 const memory=playableSoundRounds('en','memory');expect(memory).toHaveLength(5306);
 for(const change of review.changes)expect(memory.some(r=>r[2].includes(change.after))).toBe(true);
});
it('keeps corrected boat names in the shared contrast family and unrelated objects independent',()=>{
 for(const who of ['man','woman','person'])expect(englishPictureContrastKey(who+' rowing a boat')).toBe(englishPictureContrastKey('boat'));
 expect(englishPictureContrastKey('computer mouse')).not.toBe(englishPictureContrastKey('mouse'));
 const main=playableSoundRounds('en','all');expect(main).toHaveLength(6127 + englishGrowth);
 for(const r of main)if(r[2].length)expect(new Set(r[2].map(englishPictureContrastKey)).size).toBe(3);
 expect(playableSoundRounds('en','listen')).toHaveLength(19);
});
