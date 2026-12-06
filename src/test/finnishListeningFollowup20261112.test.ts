import {expect,it} from 'vitest';
import old from '../content/finnishListeningPath.json';
import {additionalFinnishSentences,additionalFinnishSyllables} from '../content/finnishListeningExpansion20261112';
import {finnishFollowupSentences,finnishFollowupSyllables} from '../content/finnishListeningFollowup20261112';
import {finnishSentenceRounds,finnishTapRounds} from '../content/finnishListeningPath';
import {playableSoundRounds} from '../content/playableSoundRounds';
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from '../content/soundRoundQueue';

it('adds 50 distinct Finnish sentences with explicit spoken word counts',()=>{
 expect(finnishFollowupSentences).toHaveLength(50);
 const seen=new Set(additionalFinnishSentences.map(([s])=>s.toLocaleLowerCase('fi')));
 for(const [s,n,t] of finnishFollowupSentences){
  expect(seen.has(s.toLocaleLowerCase('fi'))).toBe(false);seen.add(s.toLocaleLowerCase('fi'));
  expect(t.join(' ')).toBe(s);expect(t).toHaveLength(n);expect(n).toBeGreaterThanOrEqual(2);
 }
 expect(finnishSentenceRounds()).toHaveLength(384);
});
it('adds 40 different Finnish syllable words with locally specified spoken unit boundaries',()=>{
 expect(finnishFollowupSyllables).toHaveLength(40);
 const seen=new Set([...old.syllables.map(r=>r.word),...additionalFinnishSyllables.map(([w])=>w)]);
 for(const [w,n,t] of finnishFollowupSyllables){
  expect(seen.has(w)).toBe(false);seen.add(w);expect(t.join('')).toBe(w);expect(t).toHaveLength(n);
  expect(n).toBeGreaterThanOrEqual(1);expect(n).toBeLessThanOrEqual(4);
 }
 for(const [w,units] of [['matto','mat|to'],['uuni','uu|ni'],['sataa','sa|taa'],['jääkaappi','jää|kaap|pi'],['taskulamppu','tas|ku|lamp|pu']] as const)
  expect(finnishFollowupSyllables.find(([v])=>v===w)?.[2].join('|')).toBe(units);
 expect(finnishTapRounds()).toHaveLength(286);
});
it('exhausts 1100 Finnish main tasks and preserves contrast and separate memory modes',()=>{
 const all=playableSoundRounds('fi','all');expect(all).toHaveLength(4114);
 const deck=createSoundPlayDeck(all,'all',()=>0.25);expect(deck).toHaveLength(1114);
 expect(new Set(deck.map(soundRoundIdentity)).size).toBe(1114);
 expect(deck.filter(r=>soundRoundStage(r)==='sentence')).toHaveLength(384);
 expect(deck.filter(r=>soundRoundStage(r)==='syllables')).toHaveLength(286);
 expect(deck.filter(r=>soundRoundStage(r)==='quantity')).toHaveLength(16);
 expect(playableSoundRounds('fi','memory')).toHaveLength(5306);
});
