import { englishGrowth } from "./englishAdditionsGrowth";
import {expect,it} from 'vitest';
import rawPictures from '@/content/englishSoundPlayPictures.json';
import {englishMemoryWords,englishPictures,englishRounds} from '@/content/englishSoundPlay';
import {englishMemoryExcludedPictures} from '@/content/englishMemoryPolicy';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import {englishPictureContrastKey} from '@/content/englishPictureContrast';
it('retains source evidence but excludes four explicit adult-associated pictures from the child memory pool',()=>{
 expect(Object.keys(rawPictures)).toHaveLength(1300);expect(Object.keys(englishPictures)).toHaveLength(1303);
 expect(englishMemoryWords).toHaveLength(1296);expect(englishMemoryExcludedPictures).toHaveLength(4);
 for(const item of englishMemoryExcludedPictures){expect(rawPictures[item.word]).toBe(item.picture);expect(englishMemoryWords).not.toContain(item.word);}
 expect(englishMemoryWords).toContain('glass of milk');expect(englishMemoryWords).toContain('cup with straw');
});
it('excludes the concepts from actual questions, answers, alternatives and metadata through every English memory entrance',()=>{
 const groups=[playableSoundRounds('en','memory'),...(['first','middle','last']as const).flatMap(mode=>[englishRounds(mode),playableSoundRounds('en',mode)])];
 const failures:string[]=[];
 for(const rows of groups)for(const [question,answer,options,meta]of rows){
  for(const item of englishMemoryExcludedPictures){
   if(question.includes(item.word)||[answer,...options,...(meta?.sequence??[])].includes(item.word))failures.push('excluded: '+question);
  }
  if(meta?.sequence?.[meta!.position!]!==answer)failures.push('position: '+question);
  if(new Set(options.map(englishPictureContrastKey)).size!==3)failures.push('contrast: '+question);
 }
 expect(failures).toEqual([]);
 const memory=groups[0];expect(memory).toHaveLength(5306);expect(new Set(memory.map(r=>r[1]))).toEqual(new Set(englishMemoryWords));
});
it('keeps the main oral course and its13 real-object clips separate from the memory editorial filter',()=>{
 expect(playableSoundRounds('en','all')).toHaveLength(6127 + englishGrowth);expect(playableSoundRounds('en','listen')).toHaveLength(19);
 for(const mode of ['all','course','listen']as const)for(const row of playableSoundRounds('en',mode)){
  for(const item of englishMemoryExcludedPictures)expect([row[0],row[1],...row[2]].join('\n')).not.toContain(item.word);
 }
});

it('prevents the generic zombie and a zombie variant from competing in the regenerated memory pool',()=>{
 const family=['zombie','man zombie','woman zombie'];
 for(const word of family)expect(englishPictureContrastKey(word)).toBe(englishPictureContrastKey('zombie'));
 for(const [,answer,options,meta]of playableSoundRounds('en','memory')){
  expect(options.filter(w=>family.includes(w)).length).toBeLessThanOrEqual(1);
  expect(meta?.sequence?.filter(w=>family.includes(w)).length??0).toBeLessThanOrEqual(1);
  expect(meta?.sequence?.[meta!.position!]).toBe(answer);
 }
});
