import {expect,it} from 'vitest';
import source from '../content/finnishListeningPath.json';
import {additionalFinnishSentences,additionalFinnishSyllables} from '../content/finnishListeningExpansion20261112';
import {finnishFollowupSentences,finnishFollowupSyllables} from '../content/finnishListeningFollowup20261112';
import {finnishNextSentences,finnishNextSyllables} from '../content/finnishListeningNext20261112';
import {finnishMoreSentences,finnishMoreSyllables} from '../content/finnishListeningMore20261112';
import {finnishSentenceRounds,finnishTapRounds} from '../content/finnishListeningPath';
import {playableSoundRounds} from '../content/playableSoundRounds';
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from '../content/soundRoundQueue';

it('fi06 has thirty individually tokenized oral sentences without earlier duplicates',()=>{
  expect(finnishMoreSentences).toHaveLength(30);
  const seen=new Set([...additionalFinnishSentences,...finnishFollowupSentences,...finnishNextSentences].map(([s])=>s.toLocaleLowerCase('fi')));
  for(const [sentence,answer,words] of finnishMoreSentences){
    expect(seen.has(sentence.toLocaleLowerCase('fi'))).toBe(false);
    seen.add(sentence.toLocaleLowerCase('fi'));
    expect(words.join(' ')).toBe(sentence);expect(words.length).toBe(answer);
    expect(sentence.trim().split(/\s+/u).length).toBe(answer);
    expect(answer).toBeGreaterThanOrEqual(2);expect(answer).toBeLessThanOrEqual(4);
  }
  expect(finnishSentenceRounds()).toHaveLength(384);
});

it('fi06 has twenty unique Finnish syllable words with explicit auditable units',()=>{
  expect(finnishMoreSyllables).toHaveLength(20);
  const seen=new Set([...source.syllables.map(x=>x.word),...additionalFinnishSyllables.map(([w])=>w),
    ...finnishFollowupSyllables.map(([w])=>w),...finnishNextSyllables.map(([w])=>w)]);
  for(const [word,answer,units] of finnishMoreSyllables){
    expect(seen.has(word)).toBe(false);seen.add(word);
    expect(units.join('')).toBe(word);expect(units.length).toBe(answer);
    expect(units.every(part=>(part.match(/[aeiouyäö]+/gu)||[]).length===1)).toBe(true);
  }
  const keyed=new Map(finnishMoreSyllables.map(([word,,parts])=>[word,parts.join('|')]));
  for(const [word,units] of [['mehiläinen','me|hi|läi|nen'],['hiutale','hiu|ta|le'],
    ['nauris','nau|ris'],['laatikko','laa|tik|ko'],['simpukka','sim|puk|ka']] as const)
    expect(keyed.get(word)).toBe(units);
  expect(finnishTapRounds()).toHaveLength(286);
});

it('fi06 preserves main versus memory decks and counts distinct tasks, not answer permutations',()=>{
  const main=playableSoundRounds('fi','all');
  expect(main).toHaveLength(4122);
  for(const mode of ['all','course'] as const){
    const deck=createSoundPlayDeck(playableSoundRounds('fi',mode),mode,()=>0.31);
    expect(deck).toHaveLength(1122);
    expect(new Set(deck.map(soundRoundIdentity)).size).toBe(1122);
    expect(deck.filter(round=>soundRoundStage(round)==='sentence')).toHaveLength(384);
    expect(deck.filter(round=>soundRoundStage(round)==='syllables')).toHaveLength(286);
    expect(deck.filter(round=>soundRoundStage(round)==='quantity')).toHaveLength(16);
  }
  expect(playableSoundRounds('fi','memory')).toHaveLength(5306);
});
