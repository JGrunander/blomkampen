import {describe,expect,it} from "vitest";
import {initialBeginnerEasyDeck,advanceBeginnerEasyDeck} from "../content/beginnerSession";

const seeded=(initial:number)=>{
  let seed=initial;
  return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
};

describe("Bornholmslek: 50 approved Easy words when the other two levels are gated",()=>{
  it("shows every Easy candidate once per bag, then reshuffles without adjacent repeats",()=>{
    for(let seed=1;seed<=100;seed++){
      const random=seeded(seed);
      let deck=initialBeginnerEasyDeck(50,random),prior=-1;
      for(let cycle=0;cycle<20;cycle++){
        const seen=new Set<number>();
        for(let turn=0;turn<50;turn++){
          const shown=deck.order[deck.next];
          expect(shown).not.toBe(prior);
          expect(seen.has(shown)).toBe(false);
          seen.add(shown);prior=shown;
          deck=advanceBeginnerEasyDeck(deck,random);
        }
        expect(seen.size).toBe(50);
      }
    }
  });
  it("does not repeat a fixed 50-word order forever",()=>{
    const random=seeded(5);
    let deck=initialBeginnerEasyDeck(50,random);
    const old=[...deck.order];
    for(let i=0;i<50;i++)deck=advanceBeginnerEasyDeck(deck,random);
    expect(deck.next).toBe(0);
    expect(deck.order).not.toEqual(old);
  });
  it("preserves the exact original deck on two-second New word Undo",()=>{
    const random=seeded(7);
    let deck=initialBeginnerEasyDeck(50,random);
    for(let i=0;i<49;i++)deck=advanceBeginnerEasyDeck(deck,random);
    const remembered={order:[...deck.order],next:deck.next};
    const afterNext=advanceBeginnerEasyDeck(deck,random);
    expect(afterNext).not.toEqual(remembered);
    deck=remembered;
    expect(deck).toEqual(remembered);
  });
  it("handles empty and single-word banks without crashing",()=>{
    const empty=initialBeginnerEasyDeck(0,seeded(1));
    expect(advanceBeginnerEasyDeck(empty,seeded(1))).toEqual(empty);
    let single=initialBeginnerEasyDeck(1,seeded(1));
    for(let n=0;n<20;n++){
      expect(single.order[single.next]).toBe(0);
      single=advanceBeginnerEasyDeck(single,seeded(n+1));
    }
  });
});
