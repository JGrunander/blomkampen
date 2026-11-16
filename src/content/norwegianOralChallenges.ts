import {hasExactPartRemovalBoundary} from "./soundPartRemoval";
import pictureBank from "./soundPlay/nb.json";
import type {SoundPlayRound} from "./swedishSoundPlayWords";
// JSON imports have finite-key types: index through an explicit word-to-picture map.
const pictures:Record<string,string> = pictureBank as Record<string,string>;
// Individually authored Norwegian Bokmål (nb-NO) oral tasks; actual spoken/browser/iPad QA remains open.
const onsetRows=[["katt","ku","bil","k","b"],["sol","sopp","hund","s","h"],["mus","mann","tre","m","t"],["fot","fisk","rev","f","r"],["hus","hest","løve","h","l"],["tiger","tog","mus","t","m"],["rev","ring","ku","r","k"],["bjørn","banan","katt","b","k"],["løk","løve","hund","l","h"],["tre","tromme","bil","t","b"],["nese","nøkkel","sol","n","s"],["hånd","hund","rev","h","r"],["pære","panda","katt","p","k"],["frosk","fjær","nese","f","n"],["gås","gris","hund","g","h"],["ulv","ugle","sol","u","s"]] as const;
const removalRows=[["snømann","snø","mann","tre","hund"],["brannbil","brann","bil","katt","fugl"],["skolebuss","skole","buss","tre","hund"],["vannmelon","vann","melon","hus","ku"],["regnsky","regn","sky","mus","hest"],["isbil","is","bil","katt","mus"],["lekebil","leke","bil","hund","tre"],["solhatt","hatt","sol","hund","tre"],["solbriller","briller","sol","katt","mus"],["tannbørste","børste","tann","tre","hund"],["fotball","ball","fot","mus","hund"],["håndball","ball","hånd","mus","ku"]] as const;
const capital=(word:string)=>word[0].toLocaleUpperCase("nb-NO")+word.slice(1);
export const norwegianOddOnsetRounds:SoundPlayRound[]=onsetRows.map(([first,second,odd,same,different],i):SoundPlayRound=>[
 "Hvilket ord begynner med en annen lyd?",odd,[first,second,odd],
 {stage:"oddOnset",oralTaskId:`nb-odd-onset-${String(i+1).padStart(3,"0")}`,
  answerExplanation:`${capital(first)} og ${second} begynner med ${same}-lyden. ${capital(odd)} begynner med ${different}-lyden.`}
]);
export const norwegianRemovePartRounds:SoundPlayRound[]=removalRows.map(([compound,removed,answer,wrong1,wrong2],i):SoundPlayRound=>[
 "Ta bort en del",answer,[answer,wrong1,wrong2],
 {stage:"removePart",oralTaskId:`nb-remove-part-${String(i+1).padStart(3,"0")}`,
 compoundWord:compound,removedPart:removed,
 answerExplanation:`Når vi tar bort ${removed} fra ${compound}, står ${answer} igjen.`}
]);
export function norwegianChallengeSpokenPrompt(round:SoundPlayRound):string|undefined {
 if(round[3]?.stage==="oddOnset")return `Hør ordene: ${round[2].map(capital).join(" … ")}. Hvilket ord begynner med en annen lyd?`;
 if(round[3]?.stage==="removePart")return `Hør ordet ${round[3].compoundWord}. Ta bort ${round[3].removedPart}. Hvilket ord står igjen?`;
 return undefined;
}
export function norwegianChallengeSourceIntegrity(){
 const ids=new Set<string>();
 for(const row of [...norwegianOddOnsetRounds,...norwegianRemovePartRounds]){
  const [,answer,options,meta]=row;
  if(options.length!==3||!options.includes(answer)||new Set(options).size!==3||
     !options.every(x=>Boolean(pictures[x]))||
     new Set(options.map(x=>pictures[x])).size!==3||
     !meta?.oralTaskId||ids.has(meta.oralTaskId)||!meta.answerExplanation||!norwegianChallengeSpokenPrompt(row))
      throw new Error("Invalid Norwegian oral challenge source");
  ids.add(meta.oralTaskId);
  if(meta.stage==="removePart"&&(!meta.compoundWord||!meta.removedPart||
      !hasExactPartRemovalBoundary(meta.compoundWord,meta.removedPart,answer)))
    throw new Error("Invalid Norwegian compound-removal answer");
 }
 return {odd:norwegianOddOnsetRounds.length,removal:norwegianRemovePartRounds.length};
}
