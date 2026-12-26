import {isSwedishAddedRound} from '@/content/swedishSoundPlayAdditions';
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
  expect(playableSoundRounds('sv','listen')).toHaveLength(19);
});
import {swedishFinalSound} from '@/content/swedishFinalSounds';
import {swedishSentenceCounts,swedishSyllableCounts} from '@/content/swedishListeningPath';
it('retains152 explicitly keyed spoken counts and checks every final-sound distractor',()=>{expect(swedishSentenceCounts).toHaveLength(72);expect(swedishSyllableCounts).toHaveLength(80);expect(swedishSentenceCounts.find(([s])=>s==='En liten krabba går sidledes')?.[1]).toBe(5);expect(swedishSyllableCounts.find(([s])=>s==='potatisen')?.[1]).toBe(4);for(const r of playableSoundRounds('sv','ending').filter(r=>!isSwedishAddedRound(r))){const prompt=r[0].match(/som (.+)\?$/)![1];expect(swedishFinalSound(prompt)).toBe(swedishFinalSound(r[1]));for(const other of r[2].filter(w=>w!==r[1]))expect(swedishFinalSound(other)).not.toBe(swedishFinalSound(r[1]));}});
it('has an actual nonempty audio file for every active reference clip',()=>{const clips=new Set(playableSoundRounds('sv','all').map(r=>r[3]?.clip).filter(Boolean));expect(clips.size).toBe(33);
expect([...clips].some(clip=>["rain","snowstorm","ticking","knock"].includes(clip!))).toBe(false);for(const clip of clips){const bytes=readFileSync('src/assets/bornholmslek/ljud/'+clip+(clip==='snowstorm'?'.wav':'.mp3'));expect(bytes.length,clip).toBeGreaterThan(100);expect(bytes.subarray(0,3).toString()==='ID3'||bytes[0]===255||(clip==='snowstorm'&&bytes.subarray(0,4).toString()==='RIFF'),clip).toBe(true);}});

it('progresses through explicit spoken counts only in the stepwise course',()=>{const course=createSoundPlayDeck(playableSoundRounds('sv','course'),'course',seeded());for(const unit of ['ord','stavelser']){const counts=course.filter(r=>r[3]?.unit===unit).map(r=>r[3]!.taps!);expect(counts).toEqual([...counts].sort((a,b)=>a-b));}});

it('uses the independent noun skola before the compound stem changes to skol-',()=>{const tasks=playableSoundRounds('sv','compounds').filter(r=>r[1]==='skolväska');expect(tasks.length).toBeGreaterThan(0);expect(tasks.every(r=>r[0]==='Vilket ord får du av skola och väska?')).toBe(true);expect(new Set(tasks.map(r=>r[0])).size).toBe(1);});
it('does not offer the ambiguous spoken name drake against flygdrake',()=>{const tasks=playableSoundRounds('sv','compounds').filter(r=>r[1]==='flygdrake');expect(tasks.length).toBeGreaterThan(0);expect(tasks.every(r=>!r[2].includes('drake'))).toBe(true);});

it('keeps the48 compound assessments and each distractor reason aligned with the actual bank',()=>{const review=JSON.parse(readFileSync('docs/content-review/sound-play-sv-02.json','utf8'));const bank=playableSoundRounds('sv','compounds');expect(review.tasks).toHaveLength(48);expect(new Set(review.tasks.map((t:any)=>t.reviewId)).size).toBe(48);for(const task of review.tasks){const rounds=bank.filter(r=>r[0]===task.question&&r[1]===task.answer);expect(rounds.length,task.reviewId).toBeGreaterThan(0);const wrongs=new Set(rounds.flatMap(r=>r[2].filter(w=>w!==r[1])));expect(new Set(Object.keys(task.wrongWhy)),task.reviewId).toEqual(wrongs);for(const reason of Object.values(task.wrongWhy) as string[])expect(reason).toContain(task.answer);}});


it('avoids a repeated question at the boundary between two shuffled mixed-practice decks',()=>{
  const bank: import('@/content/swedishSoundPlayWords').SoundPlayRound[]=[
    ['Vad rimmar på sol?','stol',['stol','mus','katt'],{stage:'rhyme'}],
    ['Vad rimmar på katt?','hatt',['hatt','bil','sko'],{stage:'rhyme'}],
    ['Vad rimmar på bil?','pil',['pil','hand','tåg'],{stage:'rhyme'}],
  ];
  const sameOrder=()=>0.99999;
  const previous=createSoundPlayDeck(bank,'all',()=>0);
  const previousLast=soundRoundIdentity(previous[previous.length-1]);
  expect(soundRoundIdentity(createSoundPlayDeck(bank,'all',sameOrder)[0])).toBe(previousLast);
  const next=createSoundPlayDeck(bank,'all',sameOrder,previousLast);
  expect(soundRoundIdentity(next[0])).not.toBe(previousLast);
  expect(new Set(next.map(soundRoundIdentity))).toEqual(new Set(bank.map(soundRoundIdentity)));
  expect(next).toHaveLength(bank.length);
});

it('keeps stepwise counting order while avoiding a previous first-stage round',()=>{
  const bank: import('@/content/swedishSoundPlayWords').SoundPlayRound[]=[
    ['Vad hör du?','katt',['katt','hund','fågel'],{stage:'listen',clip:'cat'}],
    ['Vad hör du?','hund',['hund','katt','fågel'],{stage:'listen',clip:'dog'}],
    ['Barnet sover.','2',[],{taps:2,unit:'words',stage:'sentence'}],
    ['Barnet sover lugnt.','3',[],{taps:3,unit:'words',stage:'sentence'}],
  ];
  const sameOrder=()=>0.99999;
  const original=createSoundPlayDeck(bank,'course',sameOrder);
  const previousLast=soundRoundIdentity(original[0]);
  const next=createSoundPlayDeck(bank,'course',sameOrder,previousLast);
  expect(soundRoundIdentity(next[0])).not.toBe(previousLast);
  expect(next.map(soundRoundStage)).toEqual(['listen','listen','sentence','sentence']);
  expect(next.slice(2).map(r=>r[3]?.taps)).toEqual([2,3]);
  expect(new Set(next.map(soundRoundIdentity))).toEqual(new Set(bank.map(soundRoundIdentity)));
});

it('does not invent a new task when only one distinct identity can be played',()=>{
  const bank: import('@/content/swedishSoundPlayWords').SoundPlayRound[]=[
    ['Hunden sover.','2',[],{taps:2,unit:'words',stage:'sentence'}],
  ];
  const previous=soundRoundIdentity(bank[0]);
  const next=createSoundPlayDeck(bank,'sentence',()=>0.5,previous);
  expect(next).toHaveLength(1);
  expect(soundRoundIdentity(next[0])).toBe(previous);
});

it('filters an adaptive level BEFORE shuffle so the first visible question cannot repeat',()=>{
  const bank: import('@/content/swedishSoundPlayWords').SoundPlayRound[]=[
    ['Sätt ihop stavelserna.','banan',['banan','sol','katt'],{stage:'compounds',blendLevel:'medium',spokenSegments:['ba','nan']}],
    ['Vilket ord får du av sol och ros?','solros',['solros','bil','ko'],{stage:'compounds',blendLevel:'easy'}],
    ['Vilket ord får du av sko och snöre?','skosnöre',['skosnöre','fisk','apa'],{stage:'compounds',blendLevel:'easy'}],
  ];
  const last=soundRoundIdentity(bank[1]);
  // Reproducer for the previous component flow: the full deck starts at
  // medium, so its first entry differs from last; filtering to easy afterwards
  // exposes last as the first *visible* item despite the avoidance parameter.
  const unfiltered=createSoundPlayDeck(bank,'compounds',()=>0.99999,last);
  expect(soundRoundIdentity(unfiltered.filter(r=>r[3]?.blendLevel==='easy')[0])).toBe(last);
  // The component now filters before constructing the deck.
  const eligible=bank.filter(r=>(r[3]?.blendLevel??'easy')==='easy');
  const corrected=createSoundPlayDeck(eligible,'compounds',()=>0.99999,last);
  expect(soundRoundIdentity(corrected[0])).not.toBe(last);
  expect(new Set(corrected.map(soundRoundIdentity))).toEqual(new Set(eligible.map(soundRoundIdentity)));
});
