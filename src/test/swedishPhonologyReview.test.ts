import {expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {playableSoundRounds as everySoundRound} from "@/content/playableSoundRounds";
import {isSwedishAddedRound} from "@/content/swedishSoundPlayAdditions";
import {createSoundPlayDeck,soundRoundIdentity} from '@/content/soundRoundQueue';
import {reviewedSwedishRhymeRounds} from '@/content/swedishRhymeReviewed';
import refresh from '../../docs/content-review/sound-play-sv-03-distractors-20261203.json';
// These checks describe the earlier banks; swedishSoundPlayAdditions.test.ts covers the exercises added later.
const playableSoundRounds: typeof everySoundRound = (...args) => everySoundRound(...args).filter(round => !isSwedishAddedRound(round));
it('keeps all94 recorded sound assessments aligned with current tasks and distractors',()=>{
 const review=JSON.parse(readFileSync('docs/content-review/sound-play-sv-03.json','utf8'));
 expect(review.tasks).toHaveLength(94);
 expect(new Set(review.tasks.map((t:any)=>t.reviewId)).size).toBe(94);
 for(const mode of ['rhyme','onset'] as const){const bank=playableSoundRounds('sv',mode);const tasks=review.tasks.filter((t:any)=>t.mode===mode);const added=mode==='rhyme'?reviewedSwedishRhymeRounds():[];const deck=createSoundPlayDeck(bank,mode,()=>0);expect(deck).toHaveLength(tasks.length+added.length);expect(added.every(r=>deck.some(d=>soundRoundIdentity(d)===soundRoundIdentity(r)))).toBe(true);for(const t of tasks){const actual=bank.filter(r=>r[0]===t.question&&r[1]===t.answer);expect(actual.length,t.reviewId).toBeGreaterThan(0);const correction=refresh.corrections.find(c=>c.reviewId===t.reviewId);const expected={...t.wrongWhy};if(correction){for(const word of correction.removed){expect(expected[word],t.reviewId).toBeTruthy();delete expected[word];}for(const [word,reason] of Object.entries(correction.added)){expect(expected[word],t.reviewId).toBeUndefined();expect(reason).toBeTruthy();expected[word]=reason;}}expect(new Set(actual.flatMap(r=>r[2].filter(w=>w!==r[1]))),t.reviewId).toEqual(new Set(Object.keys(expected)));expect(t.intendedSound).toBeTruthy();}}
});
it('uses osthyvel as a spoken initial-sound reference rather than the false post/ost rhyme',()=>{
 expect(playableSoundRounds('sv','rhyme').some(r=>r[1]==='ost')).toBe(false);
 const tasks=playableSoundRounds('sv','onset').filter(r=>r[1]==='ost');
 expect(tasks).toHaveLength(1);expect(tasks[0][0]).toBe('Vilket ord börjar med samma ljud som osthyvel?');
 const stages=['listen','rhyme','sentence','syllables','compounds','removePart','onset','oddOnset','ending','phonemes'] as const;
 const expected=new Set(stages.flatMap(stage=>playableSoundRounds('sv',stage)).map(soundRoundIdentity));
 const deck=createSoundPlayDeck(playableSoundRounds('sv','all'),'all',()=>0);
 expect(deck).toHaveLength(expected.size);expect(new Set(deck.map(soundRoundIdentity))).toEqual(expected);
});
