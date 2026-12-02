import {describe, expect, it} from 'vitest';
import {readFileSync} from 'node:fs';
import {englishCountSource as source} from '@/content/englishListeningPath';
import {englishOddOnsetRounds,englishRemovePartRounds} from '@/content/englishOralChallenges';
import {objectSound} from '@/content/objectSoundPlay';
import {englishPictures, englishModes} from '@/content/englishSoundPlay';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import {createSoundPlayDeck, soundRoundIdentity, soundRoundStage} from '@/content/soundRoundQueue';

it('uses explicit oral facit, including silent letters, digraphs and compound words', () => {
  expect(source.sentences).toHaveLength(72); expect(source.syllables).toHaveLength(80);
  const count = (word:string) => source.syllables.find(row => row[0] === word)?.[1];
  expect(count('leaf')).toBe(1); expect(count('foot')).toBe(1);
  expect(count('toothbrush')).toBe(2); expect(count('elephant')).toBe(3);
  expect(source.sentences.find(row=>row[0]==='I hear the bell')?.[1]).toBe(4);
  expect(source.sentences.find(row=>row[0]==='Flowers grow')?.[1]).toBe(2);
  for(const row of [...source.sentences,...source.syllables]) {
    const [text,count,units]=row;
    expect(typeof count).toBe('number'); expect(units).toHaveLength(Number(count));
    expect(String(text).length).toBeGreaterThan(Number(count));
  }
  for(const mode of ['sentence','syllables'] as const) {
    const rounds=playableSoundRounds('en',mode);
    expect(new Set(rounds.map(soundRoundIdentity)).size).toBe(rounds.length);
    expect(rounds.every(r=>r[3]?.taps===Number(r[1])&&r[2].length===0)).toBe(true);
  }
  expect(source.syllables.some(row=>['fire','flower','family','chocolate','camera'].includes(String(row[0])))).toBe(false);
});

it('keeps every compound grounded in two explicit spoken parts and a distinct image',()=>{
  const bank=playableSoundRounds('en','compounds');
  expect(source.compounds).toHaveLength(48);expect(bank).toHaveLength(1048);
  expect(new Set(source.compounds.map(row=>row.answer)).size).toBe(48);
  for(const row of source.compounds) {
    expect(row.parts).toHaveLength(2);
    expect(row.parts.join('')).toBe(row.answer);
    expect(englishPictures[row.answer]).toBeTruthy();
    const actual=bank.filter(r=>r[1]===row.answer);
    expect(actual.length).toBeGreaterThan(0);
    expect(actual.every(r=>r[0].includes(row.parts.join(' and ')))).toBe(true);
  }
});

it('tests spoken endings rather than final letters across the entire generated bank',()=>{
  const bank=playableSoundRounds('en','ending'), finals:Record<string,string>=source.finalSounds;
  expect(source.ending).toHaveLength(96);expect(bank).toHaveLength(1096);
  for(const round of bank) {
    const cue=round[0].match(/as (.+)\?$/)![1];
    const row=source.ending.find(row=>row.cue===cue)!;
    expect(finals[round[1]]).toBe(row.finalSound);
    for(const wrong of round[2].filter(word=>word!==round[1])) expect(finals[wrong]).not.toBe(row.finalSound);
  }
  expect(source.ending.find(row=>row.cue==='fox')?.finalSound).toBe('s');
  expect(source.ending.find(row=>row.cue==='cheese')?.finalSound).toBe('z');
  expect(source.ending.find(row=>row.cue==='song')?.finalSound).toBe('ŋ');
  expect(source.ending.find(row=>row.cue==='bath')?.finalSound).toBe('θ');
});

it('validates all new picture choices and clip assets without claiming to hear the clips',()=>{
  for(const mode of ['listen','compounds','ending'] as const) {
    for(const [,answer,choices,activity] of playableSoundRounds('en',mode)) {
      expect(new Set(choices).size).toBe(3);expect(choices).toContain(answer);
      const images=choices.map(w=>(objectSound('en',w)?.picture ?? englishPictures[w])?.replace(/\uFE0F/g,''));
      expect(images.every(Boolean)).toBe(true);expect(new Set(images).size).toBe(3);
      if(activity?.clip)expect(readFileSync('src/assets/bornholmslek/ljud/'+activity.clip+(activity.clip==='snowstorm'?'.wav':'.mp3')).length).toBeGreaterThan(100);
    }
  }
});

it('separates English memory and preserves explicit sequence positions',()=>{
  const memory=playableSoundRounds('en','memory');expect(memory).toHaveLength(5306);
  for(const [,answer,choices,activity] of memory){expect(activity?.sequence).toHaveLength(3);expect(activity!.sequence![activity!.position!]).toBe(answer);expect(choices).toContain(answer);}
  const main=playableSoundRounds('en','all');
  expect(main.every(r=>!r[3]?.sequence)).toBe(true);
  expect(new Set(main.map(soundRoundIdentity)).size).toBe(746);
  expect(createSoundPlayDeck(main,'all',()=>0)).toHaveLength(746);
  expect(main.filter(r=>soundRoundStage(r)==='listen').map(r=>r[3]?.clip).sort()).toEqual(['clock','dog','drum','engine','flute','guitar','phone','piano','siren']);
  const challengeIds=main.filter(r=>['oddOnset','removePart'].includes(soundRoundStage(r))).map(r=>r[3]?.oralTaskId);
  expect(challengeIds).toHaveLength(34);
  expect(new Set(challengeIds)).toEqual(new Set([...englishOddOnsetRounds,...englishRemovePartRounds].map(r=>r[3]?.oralTaskId)));
  const directModes=['listen','rhyme','sentence','syllables','compounds','removePart','onset','oddOnset','ending'] as const;
  expect(new Set(main.map(soundRoundIdentity))).toEqual(new Set(directModes.flatMap(mode=>playableSoundRounds('en',mode)).map(soundRoundIdentity)));
  expect(new Set(englishModes.map(m=>m.value))).toContain('memory');
});

it('exhausts English base identities once and orders the course by oral counts',()=>{
  for(const mode of ['all','course','rhyme','onset','compounds','ending','memory','sentence','syllables','listen'] as const){
    const bank=playableSoundRounds('en',mode), deck=createSoundPlayDeck(bank,mode,()=>0.37);
    expect(new Set(deck.map(soundRoundIdentity))).toEqual(new Set(bank.map(soundRoundIdentity)));
    expect(deck.length).toBe(new Set(bank.map(soundRoundIdentity)).size);
  }
  const course=createSoundPlayDeck(playableSoundRounds('en','course'),'course',()=>0.37);
  expect(course.map(soundRoundStage).filter((s,i,a)=>!i||s!==a[i-1])).toEqual(['listen','rhyme','sentence','syllables','compounds','removePart','onset','oddOnset','ending']);
  for(const unit of ['words','syllables']) {const counts=course.filter(r=>r[3]?.unit===unit).map(r=>r[3]!.taps!);expect(counts).toEqual([...counts].sort((a,b)=>a-b));}
});
