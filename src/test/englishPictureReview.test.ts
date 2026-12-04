import {expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import bank from '@/content/englishSoundPlayPictures.json';
import {englishRounds} from '@/content/englishSoundPlay';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import {englishPictureFamilies,englishPictureContrastKey} from '@/content/englishPictureContrast';
const report=JSON.parse(readFileSync('docs/content-review/sound-play-en-04.json','utf8'));
it('keeps the300 source assessments and8 clearer picture names aligned without changing symbols or positions',()=>{
 expect(report.sourcePairs).toHaveLength(300);expect(report.changes).toHaveLength(8);
 const entries=Object.entries(bank);
 for(const [i,[name,icon]]of report.sourcePairs.entries()){
  const change=report.changes.find((r:any)=>r.before===name);
  expect(entries[i]).toEqual([change?.after??name,icon]);
 }
 expect(entries).toHaveLength(1300);
 expect(bank['sleep symbol']).toBe('💤');expect(bank['DNA molecule']).toBe('🧬');expect(bank.DVD).toBe('📀');
});
it('preserves14 original image families and the reviewed zombie family while keeping unrelated words independent',()=>{
 expect(englishPictureFamilies).toHaveLength(15);
 expect(englishPictureContrastKey('cat')).toBe(englishPictureContrastKey('cat face'));
 expect(englishPictureContrastKey('dog')).not.toBe(englishPictureContrastKey('hot dog'));
 expect(englishPictureContrastKey('mouse')).not.toBe(englishPictureContrastKey('computer mouse'));
 expect(englishPictureContrastKey('bell')).not.toBe(englishPictureContrastKey('bell pepper'));
});
it('checks every actual memory sequence, position and contrast, including legacy entry points',()=>{
 for(const rounds of [playableSoundRounds('en','memory'),...(['first','middle','last']as const).map(m=>englishRounds(m))]){
  for(const [,answer,options,meta]of rounds){
   expect(meta?.sequence?.[meta!.position!]).toBe(answer);
   expect(new Set(options.map(englishPictureContrastKey)).size).toBe(3);
  }
 }
 expect(playableSoundRounds('en','memory')).toHaveLength(5306);
});

it('avoids a second boat-family picture against speedboat in the main course',()=>{
 const main=playableSoundRounds('en','all');
 expect(main.filter(r=>r[1]==='speedboat').every(r=>!r[2].includes('ship'))).toBe(true);
 for(const r of main)if(r[2].length)expect(new Set(r[2].map(englishPictureContrastKey)).size).toBe(3);
});
