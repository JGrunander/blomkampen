import {expect,it} from 'vitest';
import source from '../content/finnishListeningPath.json';
import {additionalFinnishSentences,additionalFinnishSyllables} from '../content/finnishListeningExpansion20261112';
import {finnishFollowupSentences,finnishFollowupSyllables} from '../content/finnishListeningFollowup20261112';
import {finnishNextSentences,finnishNextSyllables} from '../content/finnishListeningNext20261112';
import {finnishSentenceRounds,finnishTapRounds} from '../content/finnishListeningPath';
import {playableSoundRounds} from '../content/playableSoundRounds';
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from '../content/soundRoundQueue';

it('adds 30 distinct Finnish oral sentences with explicit counting answers',()=>{
 expect(finnishNextSentences).toHaveLength(30);
 const seen=new Set([...additionalFinnishSentences,...finnishFollowupSentences].map(([s])=>s.toLocaleLowerCase('fi')));
 for(const [text,count,units] of finnishNextSentences){expect(seen.has(text.toLocaleLowerCase('fi'))).toBe(false);seen.add(text.toLocaleLowerCase('fi'));expect(units.join(' ')).toBe(text);expect(units.length).toBe(count);expect(count).toBeGreaterThanOrEqual(2);expect(count).toBeLessThanOrEqual(4);}
 expect(finnishSentenceRounds()).toHaveLength(384);
});
it('adds 20 distinct Finnish syllable units including selected diphthongs and length contrasts',()=>{
 expect(finnishNextSyllables).toHaveLength(20);
 const seen=new Set([...source.syllables.map(r=>r.word),...additionalFinnishSyllables.map(([w])=>w),...finnishFollowupSyllables.map(([w])=>w)]);
 for(const [word,count,units] of finnishNextSyllables){expect(seen.has(word)).toBe(false);seen.add(word);expect(units.join('')).toBe(word);expect(units.length).toBe(count);expect(units.every(part=>(part.match(/[aeiouyäö]+/gu)||[]).length===1)).toBe(true);}
 for(const [w,units] of [['peura','peu|ra'],['ruoho','ruo|ho'],['joutsen','jout|sen'],['mustikka','mus|tik|ka'],['suola','suo|la']]as const)expect(finnishNextSyllables.find(([x])=>x===w)?.[2].join('|')).toBe(units);
 expect(finnishTapRounds()).toHaveLength(286);
});
it('has 1100 Finnish main-round identities with stage counts and preserved separate memory',()=>{
 const bank=playableSoundRounds('fi','all');expect(bank).toHaveLength(4117);
 for(const mode of ['all','course']as const){const deck=createSoundPlayDeck(playableSoundRounds('fi',mode),mode,()=>0.4);expect(deck).toHaveLength(1117);expect(new Set(deck.map(soundRoundIdentity)).size).toBe(1117);expect(deck.filter(r=>soundRoundStage(r)==='sentence')).toHaveLength(384);expect(deck.filter(r=>soundRoundStage(r)==='syllables')).toHaveLength(286);expect(deck.filter(r=>soundRoundStage(r)==='quantity')).toHaveLength(16);}
 expect(playableSoundRounds('fi','memory')).toHaveLength(5306);
});
