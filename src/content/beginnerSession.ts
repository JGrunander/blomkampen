/** One non-replacing shuffled bag per level. Switching level never resets the
 * existing bag and never repeats the most recently displayed target.
 */
import { shuffled } from "./soundRoundQueue";
import { assertCandidate, type BeginnerLevel, type BeginnerRound } from "./beginnerThreeLevelPolicy";
export type BeginnerBanks = Record<BeginnerLevel,readonly BeginnerRound[]>;
export type BeginnerBag = Readonly<{order:readonly number[];next:number;deferred?:readonly number[]}>;
export type BeginnerSession = Readonly<{
 level:BeginnerLevel;
 bags:Readonly<Record<BeginnerLevel,BeginnerBag>>;
 current:number;
 priorWord:string|null;
 suppressedBoundaryCollisions:number;
}>;
const levels:readonly BeginnerLevel[]=["easy","medium","hard"];
const norm=(word:string)=>word.normalize("NFC").toLocaleUpperCase();
function shuffle(length:number,random:()=>number):number[] {
 return shuffled(Array.from({length},(_,i)=>i),()=>Math.max(0,Math.min(.9999999999,random())));
}
function take(bag:BeginnerBag,bank:readonly BeginnerRound[],last:string|null,random:()=>number) {
 let order=[...bag.order],next=bag.next,deferred=[...(bag.deferred??[])],postponed=0;
 const clashes=(index:number)=>last!==null&&norm(bank[index].word)===norm(last);
 for(let attempts=0;attempts<Math.max(4,bank.length+1);attempts++){
  // Previously postponed words still belong to their original bag.
  // Play one as soon as it no longer repeats the prior target.
  const ready=deferred.findIndex(index=>!clashes(index));
  if(ready>=0){
   const [index]=deferred.splice(ready,1);
   return {bag:{order,next,deferred} as BeginnerBag,index,skipped:postponed};
  }
  // A deferred occurrence belongs to its previous bag. Every new bag must
  // still contain all 50 targets; excluding a deferred index loses a turn.
  if(next===order.length){
   order=shuffle(bank.length,random);
   next=0;
  }
  if(!order.length)throw new Error("Cannot select a distinct beginner target");
  if(clashes(order[next])){
   const alternative=order.findIndex((index,pos)=>pos>next&&!clashes(index));
   if(alternative>next)[order[next],order[alternative]]=[order[alternative],order[next]];
   else{
    // The last word of this bag is the previous level's displayed word.
    // Defer it to the next safe turn. Never silently consume/drop it.
    deferred.push(order[next]);
    order=shuffle(bank.length,random);
    next=0;
    postponed++;
    continue;
   }
  }
  return {bag:{order,next:next+1,deferred} as BeginnerBag,index:order[next],skipped:postponed};
 }
 throw new Error("Insufficient distinct beginner targets to avoid immediate repetition");
}
/** Only complete reviewed levels may be exposed; zero means inactive. */
export function activeBeginnerLevels(banks:BeginnerBanks):readonly BeginnerLevel[] {
 return levels.filter(level=>banks[level].length===50);
}
export function newBeginnerSession(banks:BeginnerBanks,random:()=>number=Math.random):BeginnerSession {
 for(const level of levels) {
  const bank=banks[level];
  if(bank.length!==50 && !(level!=="easy" && bank.length===0))
   throw new Error(level+" must have 50 exercises or be inactive");
  if(new Set(bank.map(row=>norm(row.word))).size!==bank.length)
   throw new Error(level+" contains duplicate targets");
  if(bank.some(row=>row.level!==level || row.prefilledFirst!==(level==="easy")))
   throw new Error(level+" has mismatched level support");
  bank.forEach(assertCandidate);
 }
 const bags:Record<BeginnerLevel,BeginnerBag>={
  easy:{order:shuffle(banks.easy.length,random),next:0},
  medium:{order:shuffle(banks.medium.length,random),next:0},
  hard:{order:shuffle(banks.hard.length,random),next:0},
 };
 const first=take(bags.easy,banks.easy,null,random);
 return {level:"easy",bags:{...bags,easy:first.bag},current:first.index,priorWord:null,suppressedBoundaryCollisions:0};
}
export function beginnerCurrent(session:BeginnerSession,banks:BeginnerBanks):BeginnerRound {
 return banks[session.level][session.current];
}
export function beginnerAdvance(session:BeginnerSession,banks:BeginnerBanks,level:BeginnerLevel=session.level,random:()=>number=Math.random):BeginnerSession {
 if(banks[level].length!==50)throw new Error("Inactive beginner level: "+level);
 const previous=beginnerCurrent(session,banks).word;
 const chosen=take(session.bags[level],banks[level],previous,random);
 return {level,bags:{...session.bags,[level]:chosen.bag},current:chosen.index,priorWord:previous,suppressedBoundaryCollisions:session.suppressedBoundaryCollisions+chosen.skipped};
}
/** Reviewed Easy-only fallback must still use a non-replacing shuffled bag,
 * even while Medium/Hard candidates are blocked from release.
 * Store the whole deck in the existing New word / Undo snapshot.
 */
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

/** Easy starts with the first letter in place, Medium with the last one and Hard with none.
 * Every level shows five keys, three of them right (the owner's decision 29 December 2026).
 */
/** Saved sessions can be restored by the existing three-second new-word undo. */
export function beginnerPreFilled(session:BeginnerSession,banks:BeginnerBanks):ReadonlySet<string> {
 const round=beginnerCurrent(session,banks);
 const letters=Array.from(norm(round.word));
 if(session.level==="easy")return new Set([letters[0]]);
 return session.level==="medium"?new Set([letters[letters.length-1]]):new Set();
}
