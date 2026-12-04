import assert from 'node:assert/strict';
import { createShuffledWordPicker } from '../src/utils/shuffledWordPicker.ts';
let seed=4251;
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const pool=Array.from({length:30},(_,i)=>({entryId:String(i),word:'Word '+i}));
const pick=createShuffledWordPicker(rng);
let last;
for(let round=0;round<100;round++){
 const ids=[];
 for(let i=0;i<pool.length;i++){
  const word=pick(pool,'sv',last);
  assert.notEqual(word.word,last);
  ids.push(word.entryId);last=word.word;
 }
 assert.equal(new Set(ids).size,30);
}
// Filter/language decks retain their progress independently.
const independent=createShuffledWordPicker(rng);
const seen=[];
seen.push(independent(pool,'sv').entryId);
independent(pool,'en');
seen.push(independent(pool,'sv').entryId);
assert.equal(new Set(seen).size,2);
const changed=[{entryId:'new',word:'New'}];
assert.equal(independent(changed,'sv').word,'New');
assert.equal(independent([],'sv'),undefined);
assert.equal(independent(changed,'sv').word,'New');
const pair=[{entryId:'a',word:'A'},{entryId:'b',word:'B'}];
const two=createShuffledWordPicker(rng);
let previous;
for(let i=0;i<200;i++){const w=two(pair,'pair',previous);assert.notEqual(w.word,previous);previous=w.word;}
// Distinct exercises with the same answer are retained, with alternatives preferred.
const variants=[{entryId:'x1',word:'X'},{entryId:'x2',word:'X'},{entryId:'y',word:'Y'}];
const grouped=createShuffledWordPicker(()=>0.9);
assert.equal(grouped(variants,'variants','X').word,'Y');
const remaining=[grouped(variants,'variants').entryId,grouped(variants,'variants').entryId];
assert.deepEqual(new Set(remaining),new Set(['x1','x2']));
assert.deepEqual(pool.map(w=>w.entryId),Array.from({length:30},(_,i)=>String(i)));
console.log('PASS: 100 complete decks, no immediate repeats, independent scopes, changed/empty/single pools, two-word boundaries, duplicate-answer exercises, immutable input.');
