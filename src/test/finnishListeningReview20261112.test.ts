import {expect,it} from 'vitest';
import source from '../content/finnishListeningPath.json';
import {finnishReviewSentences,finnishReviewSyllables} from '../content/finnishListeningReview20261112';
import {finnishSentenceRounds,finnishTapRounds,finnishQuantityRounds,finnishPictures} from '../content/finnishListeningPath';
import {playableSoundRounds} from '../content/playableSoundRounds';
import {createSoundPlayDeck,soundRoundStage,soundRoundIdentity} from '../content/soundRoundQueue';
import {additionalFinnishSentences,additionalFinnishSyllables} from '../content/finnishListeningExpansion20261112';
import {finnishFollowupSentences,finnishFollowupSyllables} from '../content/finnishListeningFollowup20261112';
import {finnishNextSentences,finnishNextSyllables} from '../content/finnishListeningNext20261112';
import {finnishMoreSentences,finnishMoreSyllables} from '../content/finnishListeningMore20261112';
import {finnishExtraSentences,finnishExtraSyllables} from '../content/finnishListeningExtra20261112';
it('Fi08 keeps 26 additional explicitly counted Finnish spoken phrases unique',()=>{
 expect(finnishReviewSentences).toHaveLength(26);
 const seen=new Set([...additionalFinnishSentences,...finnishFollowupSentences,...finnishNextSentences,...finnishMoreSentences,...finnishExtraSentences].map(([s])=>s.toLocaleLowerCase('fi')));
 for(const [s,n,words] of finnishReviewSentences){expect(seen.has(s.toLocaleLowerCase('fi')),s).toBe(false);seen.add(s.toLocaleLowerCase('fi'));expect(words.join(' ')).toBe(s);expect(words.length).toBe(n);expect(n).toBeGreaterThanOrEqual(2);expect(n).toBeLessThanOrEqual(4);}
 expect(finnishSentenceRounds()).toHaveLength(384);
});
it('Fi08 includes 20 novel Finnish syllable segments with one vowel nucleus per part',()=>{
 expect(finnishReviewSyllables).toHaveLength(20);
 const seen=new Set([...source.syllables.map(x=>x.word),...additionalFinnishSyllables.map(([w])=>w),...finnishFollowupSyllables.map(([w])=>w),...finnishNextSyllables.map(([w])=>w),...finnishMoreSyllables.map(([w])=>w),...finnishExtraSyllables.map(([w])=>w)]);
 for(const [w,n,parts] of finnishReviewSyllables){expect(seen.has(w),w).toBe(false);seen.add(w);expect(parts.join('')).toBe(w);expect(parts.length).toBe(n);expect(parts.every(s=>(s.match(/[aeiouyäö]+/gu)||[]).length===1),w).toBe(true);}
 expect(finnishReviewSyllables.find(([w])=>w==='vaatekauppa')?.[2].join('|')).toBe('vaa|te|kaup|pa');
 expect(finnishTapRounds()).toHaveLength(286);
});
it('Fi08 includes two short-long sound pairs with non-colliding and justified images',()=>{
 expect(source.quantity).toHaveLength(16);expect(finnishQuantityRounds()).toHaveLength(16);
 for(const [shortWord,longWord] of [['puro','puuro'],['kisa','kissa']] as const){
  const short=source.quantity.find(x=>x.word===shortWord)!;const long=source.quantity.find(x=>x.word===longWord)!;
  expect(short).toBeDefined();expect(long).toBeDefined();expect(short.pronunciation).not.toBe(long.pronunciation);expect(short.contrastKind).toBe(long.contrastKind);
  for(const q of [short,long]){expect(q.options).toContain(shortWord);expect(q.options).toContain(longWord);expect(new Set(q.options.map(x=>finnishPictures[x])).size).toBe(3);expect(Object.keys(q.distractorReasons).sort()).toEqual(q.options.filter(w=>w!==q.word).sort());}
 }
});
it('Fi08 deck counts fundamental tasks separately from derived variants and memory',()=>{
 for(const mode of ['all','course'] as const){const bank=playableSoundRounds('fi',mode);expect(bank).toHaveLength(4117);const deck=createSoundPlayDeck(bank,mode,()=>0.4);expect(deck).toHaveLength(1117);expect(new Set(deck.map(soundRoundIdentity)).size).toBe(1117);expect(deck.filter(r=>soundRoundStage(r)==='sentence')).toHaveLength(384);expect(deck.filter(r=>soundRoundStage(r)==='syllables')).toHaveLength(286);expect(deck.filter(r=>soundRoundStage(r)==='quantity')).toHaveLength(16);}
 expect(playableSoundRounds('fi','memory')).toHaveLength(5306);
});
