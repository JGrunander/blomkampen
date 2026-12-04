import {expect,it} from 'vitest';
import old from '../content/finnishListeningPath.json';
import {additionalFinnishSentences,additionalFinnishSyllables} from '../content/finnishListeningExpansion20261112';
import {finnishFollowupSentences,finnishFollowupSyllables} from '../content/finnishListeningFollowup20261112';
import {finnishNextSentences,finnishNextSyllables} from '../content/finnishListeningNext20261112';
import {finnishMoreSentences,finnishMoreSyllables} from '../content/finnishListeningMore20261112';
import {finnishExtraSentences,finnishExtraSyllables} from '../content/finnishListeningExtra20261112';
import {finnishSentenceRounds,finnishTapRounds} from '../content/finnishListeningPath';
import {playableSoundRounds} from '../content/playableSoundRounds';
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from '../content/soundRoundQueue';
it('adds thirty distinct Finnish spoken sentences with individually authored word counts',()=>{
 expect(finnishExtraSentences).toHaveLength(30);
 const seen=new Set([...additionalFinnishSentences,...finnishFollowupSentences,...finnishNextSentences,...finnishMoreSentences].map(([w])=>w.toLocaleLowerCase('fi')));
 for(const [s,n,parts] of finnishExtraSentences){expect(seen.has(s.toLocaleLowerCase('fi')),s).toBe(false);seen.add(s.toLocaleLowerCase('fi'));expect(parts.join(' ')).toBe(s);expect(parts.length).toBe(n);expect(n).toBeGreaterThanOrEqual(2);expect(n).toBeLessThanOrEqual(4);}
 expect(finnishSentenceRounds()).toHaveLength(384);
});
it('adds twenty distinct Finnish syllable tasks with appropriate nuclei and explicit units',()=>{
 expect(finnishExtraSyllables).toHaveLength(20);
 const seen=new Set([...old.syllables.map(x=>x.word),...additionalFinnishSyllables.map(([w])=>w),...finnishFollowupSyllables.map(([w])=>w),...finnishNextSyllables.map(([w])=>w),...finnishMoreSyllables.map(([w])=>w)]);
 for(const [w,n,parts] of finnishExtraSyllables){expect(seen.has(w),w).toBe(false);seen.add(w);expect(parts.join('')).toBe(w);expect(parts.length).toBe(n);expect(parts.every(s=>(s.match(/[aeiouyäö]+/gu)||[]).length===1),w).toBe(true);}
 for(const [w,a] of [['leija','lei|ja'],['lattia','lat|ti|a'],['hyppynaru','hyp|py|na|ru'],['mandariini','man|da|rii|ni']] as const)expect(finnishExtraSyllables.find(([x])=>x===w)?.[2].join('|')).toBe(a);
 expect(finnishTapRounds()).toHaveLength(286);
});
it('preserves 1100 distinct main-round identities and the separate Finnish memory bank',()=>{
 for(const mode of ['all','course']as const){const bank=playableSoundRounds('fi',mode);expect(bank).toHaveLength(4100);const deck=createSoundPlayDeck(bank,mode,()=>0.41);expect(deck).toHaveLength(1100);expect(new Set(deck.map(soundRoundIdentity)).size).toBe(1100);expect(deck.filter(r=>soundRoundStage(r)==='sentence')).toHaveLength(384);expect(deck.filter(r=>soundRoundStage(r)==='syllables')).toHaveLength(286);expect(deck.filter(r=>soundRoundStage(r)==='quantity')).toHaveLength(16);}
 expect(playableSoundRounds('fi','memory')).toHaveLength(5306);
});
