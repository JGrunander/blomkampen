import {beforeEach,afterEach,expect,it} from 'vitest';
import {britishSoundRound,britishSoundWords,pictureWord} from '@/content/britishSoundWords';
import {shownRounds} from '@/content/pictureStyle';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import {publishedCatalog} from '@/content/runtime';
import swap from '../../content/source/british-answer-words.json';

const KEY='blomkampen.qa.wholeBank';
beforeEach(()=>localStorage.removeItem(KEY));
afterEach(()=>localStorage.setItem(KEY,'1'));
const american=new RegExp('(?<![\\p{L}-])('+[...Object.keys(britishSoundWords),'backyard','mailbox','math','recess','sunscreen','truck','color','gray','mom'].join('|')+')(?![\\p{L}-])','iu');

it('shows no American words in the English sound games',()=>{
 for(const mode of ['course','memory','rhyme','onset','compounds','removePart','ending','oddOnset','letter','readWord','syllables','sentence'] as const){
  const shown=shownRounds('en',playableSoundRounds('en',mode));
  expect(shown.length,mode).toBeGreaterThan(8);
  for(const [question,answer,options] of shown){
   for(const text of [question,answer,...options])expect(text.replace(/pickup truck/giu,''),mode).not.toMatch(american);
   if(options.length)expect(options).toContain(answer);
   expect(new Set(options).size).toBe(options.length);
  }
 }
});
it('renames pictures but leaves out exercises about the American word itself',()=>{
 expect(britishSoundRound(['Which picture is named first? elevator … cat … ladybug','elevator',['cat','elevator','ladybug'],{stage:'memory',position:0,sequence:['elevator','cat','ladybug']}]))
  .toEqual(['Which picture is named first? lift … cat … ladybird','lift',['cat','lift','ladybird'],{stage:'memory',position:0,sequence:['lift','cat','ladybird']}]);
 expect(britishSoundRound(['What word do you get when you put flash and light together?','flashlight',['flashlight','cat','moon'],{stage:'compounds'}])).toBeNull();
 expect(britishSoundRound(['What rhymes with duck?','truck',['truck','cat','moon']])).toBeNull();
 expect(pictureWord('en','lorry')).toBe('lorry');expect(pictureWord('en','biscuit')).toBe('cookie');expect(pictureWord('sv','lift')).toBe('lift');
});
it('gives British answer words with clues that do not give them away',()=>{
 for(const {entryId,american:old,british} of swap.words){
  const entry=publishedCatalog.entries.find(item=>item.entryId===entryId)!;
  expect(entry.displayWord,old).toBe(british);
  expect(entry.acceptedAnswers).toContain(british);expect(entry.acceptedAnswers).not.toContain(old);
  for(const clue of [entry.hint,entry.vagueHint!])expect(clue.toUpperCase().split(/[^A-Z-]+/u).join(' ')).not.toContain(british);
 }
});
