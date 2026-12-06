import {expect,it} from 'vitest';
import source from '../content/finnishListeningPath.json';
import {finnishAuditSentences,finnishAuditSyllables} from '../content/finnishListeningAudit20261112';
import {additionalFinnishSentences,additionalFinnishSyllables} from '../content/finnishListeningExpansion20261112';
import {finnishFollowupSentences,finnishFollowupSyllables} from '../content/finnishListeningFollowup20261112';
import {finnishNextSentences,finnishNextSyllables} from '../content/finnishListeningNext20261112';
import {finnishMoreSentences,finnishMoreSyllables} from '../content/finnishListeningMore20261112';
import {finnishExtraSentences,finnishExtraSyllables} from '../content/finnishListeningExtra20261112';
import {finnishReviewSentences,finnishReviewSyllables} from '../content/finnishListeningReview20261112';
import {finnishTapRounds,finnishSentenceRounds,finnishQuantityRounds} from '../content/finnishListeningPath';
import {playableSoundRounds} from '../content/playableSoundRounds';
import {createSoundPlayDeck,soundRoundIdentity,soundRoundStage} from '../content/soundRoundQueue';

it('Fi09: 30 unique Finnish oral word-boundary answers',()=>{
 expect(finnishAuditSentences).toHaveLength(30);
 const seen=new Set([...additionalFinnishSentences,...finnishFollowupSentences,...finnishNextSentences,...finnishMoreSentences,...finnishExtraSentences,...finnishReviewSentences].map(([text])=>text.toLocaleLowerCase('fi')));
 for(const [text,n,parts] of finnishAuditSentences){
  expect(seen.has(text.toLocaleLowerCase('fi')),text).toBe(false);seen.add(text.toLocaleLowerCase('fi'));
  expect(parts.join(' ')).toBe(text);expect(parts).toHaveLength(n);expect(n).toBeGreaterThanOrEqual(2);expect(n).toBeLessThanOrEqual(4);
  expect(finnishSentenceRounds().some(r=>r[0]===text+'.'&&r[3]?.taps===n)).toBe(true);
 }
});
it('Fi09: 24 unique Finnish syllable units, not derived from letter counts',()=>{
 expect(finnishAuditSyllables).toHaveLength(24);
 const seen=new Set([...source.syllables.map(x=>[x.word]),...additionalFinnishSyllables,...finnishFollowupSyllables,...finnishNextSyllables,...finnishMoreSyllables,...finnishExtraSyllables,...finnishReviewSyllables].map(([word])=>word.toLocaleLowerCase('fi')));
 for(const [word,n,parts]of finnishAuditSyllables){
  expect(seen.has(word.toLocaleLowerCase('fi')),word).toBe(false);seen.add(word.toLocaleLowerCase('fi'));
  expect(parts.join('')).toBe(word);expect(parts).toHaveLength(n);expect(n).toBeGreaterThanOrEqual(2);expect(n).toBeLessThanOrEqual(4);
  expect(finnishTapRounds().some(r=>r[0]===word&&r[3]?.taps===n)).toBe(true);
 }
 const units=new Map(finnishAuditSyllables.map(([w,,p])=>[w,p.join('|')]));
 expect(units.get('linnunpesä')).toBe('lin|nun|pe|sä');expect(units.get('liukumäki')).toBe('liu|ku|mä|ki');
 expect(units.get('tyyny')).toBe('tyy|ny');expect(units.get('heinäsirkka')).toBe('hei|nä|sirk|ka');
});
it('Fi09 main deck keeps 1100 independent tasks, 4100 variants, 5306 separate memories',()=>{
 for(const mode of ['all','course'] as const){const bank=playableSoundRounds('fi',mode),deck=createSoundPlayDeck(bank,mode,()=>0.4);
  expect(bank).toHaveLength(4104);expect(deck).toHaveLength(1104);
  expect(new Set(deck.map(soundRoundIdentity)).size).toBe(1104);
  expect(deck.filter(r=>soundRoundStage(r)==='sentence')).toHaveLength(384);
  expect(deck.filter(r=>soundRoundStage(r)==='syllables')).toHaveLength(286);
  expect(deck.filter(r=>soundRoundStage(r)==='quantity')).toHaveLength(16);
  expect(deck.filter(r=>soundRoundStage(r)==='oddOnset')).toHaveLength(48);
  expect(deck.filter(r=>soundRoundStage(r)==='removePart')).toHaveLength(49);
 }
 expect(finnishQuantityRounds()).toHaveLength(16);
 expect(playableSoundRounds('fi','memory')).toHaveLength(5306);
});
