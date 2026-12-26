import {expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import {isEnglishAddedRound} from '@/content/englishSoundPlayAdditions';
const review=JSON.parse(readFileSync('docs/content-review/sound-play-en-02.json','utf8'));
it('checks every actual English rhyme/onset answer and distractor against its individual source assessment',()=>{
  expect(review.reviewedTasks).toHaveLength(287);
  const seen=new Set<string>();
  for(const mode of ['rhyme','onset'] as const){
    const classes:Record<string,string>=mode==='rhyme'?review.rhymeClasses:review.initialPhonemes;
    const bank=playableSoundRounds('en',mode).filter(round=>!isEnglishAddedRound(round));
    const used=new Map<string,Set<string>>();
    for(const [question,answer,choices]of bank){
      const row=review.reviewedTasks.find((r:any)=>r.mode===mode&&r.question===question&&r.answer===answer);
      expect(row,question).toBeTruthy();seen.add(row.id);
      expect(classes[row.cue],question).toBe(row.soundClass);expect(classes[answer]).toBe(row.soundClass);
      const wrongs=used.get(row.id)??new Set();
      for(const wrong of choices.filter(w=>w!==answer)){
        expect(classes[wrong],wrong).toBeTruthy();expect(classes[wrong],question+' / '+wrong).not.toBe(row.soundClass);
        expect(row.wrongWhy[wrong],wrong).toContain(wrong);wrongs.add(wrong);
      }
      used.set(row.id,wrongs);
    }
    for(const row of review.reviewedTasks.filter((r:any)=>r.mode===mode)) expect(new Set(Object.keys(row.wrongWhy)),row.id).toEqual(used.get(row.id));
  }
  expect(seen.size).toBe(287);
});
it('keeps sound-based distinctions for digraphs, affricates and phoneme versus cluster',()=>{
  expect(review.initialPhonemes.thumb).toBe('θ');expect(review.initialPhonemes.thread).toBe('θ');
  expect(review.initialPhonemes.shoe).toBe('ʃ');expect(review.initialPhonemes.cheese).toBe('tʃ');
  expect(review.initialPhonemes.jam).toBe('dʒ');expect(review.initialPhonemes.yarn).toBe('j');
  expect(review.initialPhonemes.grape).toBe('g');expect(review.initialPhonemes.goat).toBe('g');
  expect(review.rhymeClasses.hook).toBe(review.rhymeClasses.book);
  expect(review.rhymeClasses.feet).toBe(review.rhymeClasses.seat);
  expect(review.rhymeClasses.rose).toBe(review.rhymeClasses.nose);
  expect(review.rhymeClasses.car).toBe(review.rhymeClasses.star);
  expect(review.rhymeClasses.car).not.toBe(review.rhymeClasses.chair);
});
it('never turns a source audit into actual speech or device acceptance',()=>{
  expect(review.counts.newBaseTasks).toBe(0);expect(review.verification.actualAudioListening).toBe(false);
  expect(review.verification.physicalIPad).toBe(false);expect(review.verification.normalBrowserStart).toBe(false);
});
