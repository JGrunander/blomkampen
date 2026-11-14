import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {playableSoundRounds} from '@/content/playableSoundRounds';
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from '@/content/soundRoundQueue';
const seeded=()=>{let n=947;return()=>{n=(n*16807)%2147483647;return n/2147483647;};};
it('preserves every base task exactly once while distractor variants never inflate the deck',()=>{for(const mode of ['listen','rhyme','sentence','syllables','compounds','removePart','onset','oddOnset','ending','phonemes','all','course','memory'] as const){const bank=playableSoundRounds('sv',mode),d=createSoundPlayDeck(bank,mode,seeded()),keys=bank.map(soundRoundIdentity);expect(d).toHaveLength(new Set(keys).size);expect(new Set(d.map(soundRoundIdentity))).toEqual(new Set(keys));for(const r of d){if(r[3]?.taps)expect(r[2]).toHaveLength(0);else{expect(new Set(r[2]).size).toBe(3);expect(r[2].filter(w=>w===r[1])).toHaveLength(1);}}}});
it('shuffles mixed practice reproducibly with a supplied RNG and keeps course stages together',()=>{const bank=playableSoundRounds('sv','all'),a=createSoundPlayDeck(bank,'all',seeded()),b=createSoundPlayDeck(bank,'all',seeded());expect(a).toEqual(b);expect(a.map(soundRoundIdentity)).not.toEqual([...new Set(bank.map(soundRoundIdentity))]);const course=createSoundPlayDeck(playableSoundRounds('sv','course'),'course',seeded());const stages=course.map(soundRoundStage).filter((s,i,a)=>i===0||s!==a[i-1]);expect(stages).toEqual(['listen','rhyme','sentence','syllables','compounds','removePart','onset','oddOnset','ending','phonemes']);});
it('counts active sound identities without treating shuffled distractors as new tasks',()=>{
  const bank=playableSoundRounds('sv','all');
  const ids=new Set(bank.map(soundRoundIdentity));
  expect(createSoundPlayDeck(bank,'all',seeded())).toHaveLength(ids.size);
  expect(playableSoundRounds('sv','listen')).toHaveLength(10);
});
import {swedishFinalSound} from '@/content/swedishFinalSounds';
import {swedishSentenceCounts,swedishSyllableCounts} from '@/content/swedishListeningPath';
it('retains152 explicitly keyed spoken counts and checks every final-sound distractor',()=>{expect(swedishSentenceCounts).toHaveLength(72);expect(swedishSyllableCounts).toHaveLength(80);expect(swedishSentenceCounts.find(([s])=>s==='En liten krabba går sidledes')?.[1]).toBe(5);expect(swedishSyllableCounts.find(([s])=>s==='potatisen')?.[1]).toBe(4);for(const r of playableSoundRounds('sv','ending')){const prompt=r[0].match(/som (.+)\?$/)![1];expect(swedishFinalSound(prompt)).toBe(swedishFinalSound(r[1]));for(const other of r[2].filter(w=>w!==r[1]))expect(swedishFinalSound(other)).not.toBe(swedishFinalSound(r[1]));}});
it('has an actual nonempty audio file for every active reference clip',()=>{const clips=new Set(playableSoundRounds('sv','all').map(r=>r[3]?.clip).filter(Boolean));expect(clips.size).toBe(24);
expect([...clips].some(clip=>["rain","snowstorm","ticking"].includes(clip!))).toBe(false);for(const clip of clips){const bytes=readFileSync('src/assets/bornholmslek/ljud/'+clip+(clip==='snowstorm'?'.wav':'.mp3'));expect(bytes.length,clip).toBeGreaterThan(100);expect(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===255||(clip==='snowstorm'&&bytes.subarray(0,4).toString()==='RIFF'),clip).toBe(true);}});

it('progresses through explicit spoken counts only in the stepwise course',()=>{const course=createSoundPlayDeck(playableSoundRounds('sv','course'),'course',seeded());for(const unit of ['ord','stavelser']){const counts=course.filter(r=>r[3]?.unit===unit).map(r=>r[3]!.taps!);expect(counts).toEqual([...counts].sort((a,b)=>a-b));}});

it('uses the independent noun skola before the compound stem changes to skol-',()=>{const tasks=playableSoundRounds('sv','compounds').filter(r=>r[1]==='skolväska');expect(tasks.length).toBeGreaterThan(0);expect(tasks.every(r=>r[0]==='Vilket ord får du av skola och väska?')).toBe(true);expect(new Set(tasks.map(r=>r[0])).size).toBe(1);});
it('does not offer the ambiguous spoken name drake against flygdrake',()=>{const tasks=playableSoundRounds('sv','compounds').filter(r=>r[1]==='flygdrake');expect(tasks.length).toBeGreaterThan(0);expect(tasks.every(r=>!r[2].includes('drake'))).toBe(true);});

it('keeps the48 compound assessments and each distractor reason aligned with the actual bank',()=>{const review=JSON.parse(readFileSync('docs/content-review/sound-play-sv-02.json','utf8'));const bank=playableSoundRounds('sv','compounds');expect(review.tasks).toHaveLength(48);expect(new Set(review.tasks.map((t:any)=>t.reviewId)).size).toBe(48);for(const task of review.tasks){const rounds=bank.filter(r=>r[0]===task.question&&r[1]===task.answer);expect(rounds.length,task.reviewId).toBeGreaterThan(0);const wrongs=new Set(rounds.flatMap(r=>r[2].filter(w=>w!==r[1])));expect(new Set(Object.keys(task.wrongWhy)),task.reviewId).toEqual(wrongs);for(const reason of Object.values(task.wrongWhy) as string[])expect(reason).toContain(task.answer);}});
