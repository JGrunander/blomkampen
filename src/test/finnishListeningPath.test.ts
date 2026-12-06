import {readFileSync} from 'node:fs';
import {expect,it} from 'vitest';
import source from '@/content/finnishListeningPath.json';
import {finnishPictures,finnishTapRounds,finnishQuantityRounds} from '@/content/finnishListeningPath';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from '@/content/soundRoundQueue';
it('uses32 explicit spoken syllable answers including vowel length, diphthongs, geminates and a compound boundary',()=>{
 expect(source.syllables).toHaveLength(32);const bank=finnishTapRounds();
 for(const [i,row]of source.syllables.entries()){
  expect(row.segments.join('')).toBe(row.word);expect(row.count).toBe(row.segments.length);
  expect(bank[i]).toEqual([row.word,String(row.count),[],{taps:row.count,unit:'syllables',stage:'syllables'}]);
 }
 for(const [word,count]of [['kuu',1],['tie',1],['kissa',2],['pallo',2],['tuuli',2],['viulu',2],['lumiukko',4]]as const)expect(bank.find(r=>r[0]===word)?.[3]?.taps).toBe(count);
});
it('provides sixteen exact duration-contrast answers, explicit pronunciations and reasons for every wrong picture',()=>{
 expect(source.quantity).toHaveLength(16);const bank=finnishQuantityRounds();
 for(const [i,row]of source.quantity.entries()){
  expect(row.answer).toBe(row.word);expect(row.pronunciation).toMatch(/^\/ˈ/);
  expect(row.options).toContain(row.word);expect(Object.keys(row.distractorReasons).sort()).toEqual(row.options.filter(w=>w!==row.word).sort());
  expect(new Set(row.options.map(w=>finnishPictures[w].replace(/\uFE0F/g,''))).size).toBe(3);
  expect(bank[i][0]).toBe(row.context);expect(bank[i][1]).toBe(row.answer);
  expect(row.options.includes('tuli')&&row.options.includes('palo')).toBe(false);
 }
});
it('exhausts1100 main tasks without replacement and keeps5306 memory sequences separate with explicit positions',()=>{
 const bank=playableSoundRounds('fi','all'),deck=createSoundPlayDeck(bank,'all',()=>0);
 expect(bank).toHaveLength(4117);expect(deck).toHaveLength(1117);expect(new Set(deck.map(soundRoundIdentity)).size).toBe(1117);
 expect(deck.every(r=>soundRoundStage(r)!=='memory')).toBe(true);
 const course=createSoundPlayDeck(bank,'course',()=>0);expect(course.slice(0,9).every(r=>soundRoundStage(r)==='listen')).toBe(true);
 for (const stage of ['sentence','syllables']) { const counts=course.filter(r=>r[3]?.stage===stage).map(r=>r[3]!.taps!);expect(counts).toEqual([...counts].sort((a,b)=>a-b)); }
 const memory=playableSoundRounds('fi','memory');expect(memory).toHaveLength(5306);
 for(const [,a,o,m]of memory){expect(m?.sequence?.[m!.position!]).toBe(a);expect(o).toContain(a);expect(new Set(o.map(w=>finnishPictures[w].replace(/\uFE0F/g,''))).size).toBe(3);}
 expect(playableSoundRounds('en','quantity').length).toBeGreaterThan(0);
});

it('checks three extra Finnish length pairs and their actual illustration assets',()=>{
 for(const [shortWord,longWord] of [['mato','matto'],['uni','uuni'],['sata','sataa']] as const){
   const short=source.quantity.find(row=>row.word===shortWord);
   const long=source.quantity.find(row=>row.word===longWord);
   expect(short).toBeDefined();expect(long).toBeDefined();
   expect(short!.options).toContain(longWord);
   expect(long!.options).toContain(shortWord);
   expect(short!.pronunciation).not.toBe(long!.pronunciation);
   expect(short!.contrastKind).toBe(long!.contrastKind);
   expect(Object.keys(short!.distractorReasons)).toContain(longWord);
   expect(Object.keys(long!.distractorReasons)).toContain(shortWord);
   expect(new Set(short!.options.map(word=>finnishPictures[word])).size).toBe(3);
 }
 expect(finnishPictures.matto).toBe('/sound-play/matto.svg');
 expect(finnishPictures.uuni).toBe('/sound-play/uuni.svg');
 for(const filename of ['matto','uuni']){
   const svg=readFileSync('public/sound-play/'+filename+'.svg','utf8');
   expect(svg).toContain('<svg');
   expect(svg.length).toBeGreaterThan(200);
 }
});
