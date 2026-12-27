import { englishGrowth } from "./englishAdditionsGrowth";
import {expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import bank from '@/content/englishSoundPlayPictures.json';
import {playableSoundRounds} from '@/content/playableSoundRounds';
const review=JSON.parse(readFileSync('docs/content-review/sound-play-en-05.json','utf8'));
it('ties the next300 picture names and16 concrete replacements to unchanged source symbols and positions',()=>{
 const entries=Object.entries(bank);expect(review.sourcePairs).toHaveLength(300);expect(review.changes).toHaveLength(16);
 for(const [offset,[name,picture]]of review.sourcePairs.entries()){
  const change=review.changes.find((r:any)=>r.before===name);
  expect(entries[offset+300]).toEqual([change?.after??name,picture]);
 }
 expect(entries).toHaveLength(1300);
 expect(bank['cricket insect']).toBe('🦗');expect(bank['frying an egg']).toBe('🍳');expect(bank['suitcase']).toBe('🧳');
});
it('retains all explicit memory positions after replacing multiword image names',()=>{
 const rounds=playableSoundRounds('en','memory');expect(rounds).toHaveLength(5306);
 for(const [,answer,options,meta]of rounds){expect(meta?.sequence?.[meta!.position!]).toBe(answer);expect(options).toContain(answer);}
 for(const change of review.changes)expect(rounds.some(r=>r[2].includes(change.after))).toBe(true);
});
it('keeps the expanded English course and separate13-sound activity available',()=>{
 const main=playableSoundRounds('en','all'),listen=playableSoundRounds('en','listen');
 expect(main).toHaveLength(6127 + englishGrowth);expect(listen).toHaveLength(19);
 // The owner removed the unclear snowstorm sound.
 expect(listen.some(r=>r[3]?.clip==='snowstorm')).toBe(false);
});
