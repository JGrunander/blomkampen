// Easy-only queue extracted from #64; no pending Medium/Hard banks imported.
function shuffle(length:number,random:()=>number):number[] {
 const indices=Array.from({length},(_,i)=>i);
 for(let i=length-1;i>0;i--){
  const value=Math.max(0,Math.min(.9999999999,random()));
  const j=Math.floor(value*(i+1));
  [indices[i],indices[j]]=[indices[j],indices[i]];
 }
 return indices;
}
export type BeginnerEasyDeck = Readonly<{order:readonly number[];next:number}>;
export function initialBeginnerEasyDeck(length:number,random:()=>number=Math.random):BeginnerEasyDeck {
 return {order:shuffle(length,random),next:0};
}
export function advanceBeginnerEasyDeck(deck:BeginnerEasyDeck,random:()=>number=Math.random):BeginnerEasyDeck {
 if(deck.order.length===0)return deck;
 if(deck.next+1<deck.order.length)return {...deck,next:deck.next+1};
 const prior=deck.order[deck.next];
 const order=shuffle(deck.order.length,random);
 // Every full cycle must contain every word exactly once; change only order,
 // never remove or skip a candidate to avoid a boundary repetition.
 if(order.length>1 && order[0]===prior)[order[0],order[1]]=[order[1],order[0]];
 return {order,next:0};
}
