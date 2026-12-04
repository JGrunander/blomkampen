import {describe, it, expect} from 'vitest';
import sentences from '../content/soundPlay/fi-sentence-reviewed.json';
import syllables from '../content/soundPlay/fi-syllables-reviewed.json';
import {finnishSentenceRounds,finnishTapRounds} from '../content/finnishListeningPath';
import {playableSoundRounds} from '../content/playableSoundRounds';
import {createSoundPlayDeck,soundRoundIdentity} from '../content/soundRoundQueue';
import {soundTapReveal} from '../content/soundTapReveal';
describe('Finnish reviewed source activation',()=>{
  for (const [mode,source,legacy] of [['sentence',sentences,256],['syllables',syllables,236]] as const) {
    it('retains the old rounds and exposes every stable '+mode+' ID and exact facit',()=>{
      const bank=mode==='sentence'?finnishSentenceRounds():finnishTapRounds();
      expect(bank).toHaveLength(legacy+source.length);
      expect(bank.slice(0,legacy).every(r=>!r[3]?.oralTaskId)).toBe(true);
      expect(new Set(bank.map(r=>r[0].normalize('NFC').toLocaleLowerCase('fi'))).size).toBe(bank.length);
      expect(playableSoundRounds('fi',mode)).toEqual(bank);
      for(const row of source){
        const r=bank.find(x=>x[3]?.oralTaskId===row.id);
        expect(r).toBeDefined();
        expect(r![1]).toBe(String(row.answer));
        expect(r![3]?.spokenSegments).toEqual(row.answerUnits);
        expect(soundTapReveal(r!,'fi')).toMatchObject({exactBreaks:true,parts:row.answerUnits});
      }
      for(const route of [mode,'all','course'] as const) {
        const deck=createSoundPlayDeck(playableSoundRounds('fi',route),route,()=>0.5);
        const ids=deck.map(r=>r[3]?.oralTaskId);
        for(const row of source)expect(ids.filter(id=>id===row.id)).toHaveLength(1);
        expect(new Set(deck.map(soundRoundIdentity)).size).toBe(deck.length);
      }
    });
  }
});
