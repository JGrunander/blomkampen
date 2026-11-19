/** One non-replacing shuffled bag per level. Switching level never resets the
 * existing bag and never repeats the most recently displayed target.
 */
import type {BeginnerLevel,BeginnerRound} from "./beginnerThreeLevelPolicy";
export type BeginnerBanks = Record<BeginnerLevel,readonly BeginnerRound[]>;
export type BeginnerBag = Readonly<{order:readonly number[];next:number}>;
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
 const indices=Array.from({length},(_,i)=>i);
 for(let i=length-1;i>0;i--){
  const value=Math.max(0,Math.min(.9999999999,random()));
  const j=Math.floor(value*(i+1));
  [indices[i],indices[j]]=[indices[j],indices[i]];
 }
 return indices;
}
function take(bag:BeginnerBag,bank:readonly BeginnerRound[],last:string|null,random:()=>number) {
 let order=[...bag.order],next=bag.next,skipped=0;
 for(let attempts=0;attempts<3;attempts++){
  if(next===order.length){order=shuffle(bank.length,random);next=0;}
  if(!order.length)throw new Error("Empty beginner level");
  if(last!==null&&norm(bank[order[next]].word)===norm(last)){
   const alternative=order.findIndex((index,pos)=>pos>next&&norm(bank[index].word)!==norm(last));
   if(alternative>next)[order[next],order[alternative]]=[order[alternative],order[next]];
   else {
    // The sole remaining target collides with the preceding level's last word.
    // Consume it without displaying; a new bag takes priority over immediate repeat.
    next++;skipped++;continue;
   }
  }
  return {bag:{order,next:next+1} as BeginnerBag,index:order[next],skipped};
 }
 throw new Error("No non-repeating beginner candidate found");
}
export function newBeginnerSession(banks:BeginnerBanks,random:()=>number=Math.random):BeginnerSession {
 for(const level of levels)if(banks[level].length!==50)throw new Error(level+" must have 50 exercises");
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
 const previous=beginnerCurrent(session,banks).word;
 const chosen=take(session.bags[level],banks[level],previous,random);
 return {level,bags:{...session.bags,[level]:chosen.bag},current:chosen.index,priorWord:previous,suppressedBoundaryCollisions:session.suppressedBoundaryCollisions+chosen.skipped};
}
/** Saved sessions can be restored by the existing two-second new-word undo. */
export function beginnerPreFilled(session:BeginnerSession,banks:BeginnerBanks):ReadonlySet<string> {
 const round=beginnerCurrent(session,banks);
 return session.level==="easy"?new Set([Array.from(norm(round.word))[0]]):new Set();
}
