import {hasExactPartRemovalBoundary} from "./soundPartRemoval";
import pictureBank from "./soundPlay/da.json";
import type {SoundPlayRound} from "./swedishSoundPlayWords";
// Individually selected da-DK sound games; spoken, native, image, browser and iPad acceptance remain open.
const pictures:Record<string,string> = pictureBank as Record<string,string>;
const onsetRows=[["kat","ko","bil","k","b"],["sol","sæl","hund","s","h"],["mus","mand","træ","m","t"],["fod","fisk","ræv","f","r"],["hus","hest","løve","h","l"],["tiger","tog","mus","t","m"],["ræv","rotte","ko","r","k"],["bjørn","banan","kat","b","k"],["løg","løve","hund","l","h"],["træ","tromme","bil","t","b"],["næse","nøgle","sol","n","s"],["hånd","hund","ræv","h","r"],["pære","pige","kat","p","k"],["fisk","fjer","næse","f","n"],["gås","gris","hund","g","h"],["rose","rotte","mus","r","m"]] as const;
const removalRows=[["snemand","sne","mand","træ","hund"],["brandbil","brand","bil","kat","fugl"],["skolebus","skole","bus","træ","hund"],["vandmelon","vand","melon","hus","ko"],["regnsky","regn","sky","mus","hest"],["isbil","is","bil","kat","mus"],["solhat","hat","sol","hund","træ"],["solbriller","briller","sol","kat","mus"],["tandbørste","børste","tand","træ","hund"],["fodbold","bold","fod","mus","hund"],["håndbold","bold","hånd","mus","ko"],["fuglehus","fugle","hus","kat","ræv"]] as const;
const capital=(word:string)=>word[0].toLocaleUpperCase("da-DK")+word.slice(1);
export const danishOddOnsetRounds:SoundPlayRound[]=onsetRows.map(([first,second,odd,same,different],i):SoundPlayRound=>[
 "Hvilket ord begynder med en anden lyd?",odd,[first,second,odd],
 {stage:"oddOnset",oralTaskId:`da-odd-onset-${String(i+1).padStart(3,"0")}`,
 answerExplanation:`${capital(first)} og ${second} begynder med ${same}-lyden. ${capital(odd)} begynder med ${different}-lyden.`}
]);
export const danishRemovePartRounds:SoundPlayRound[]=removalRows.map(([compound,removed,answer,wrong1,wrong2],i):SoundPlayRound=>[
 "Fjern en del",answer,[answer,wrong1,wrong2],
 {stage:"removePart",oralTaskId:`da-remove-part-${String(i+1).padStart(3,"0")}`,
 compoundWord:compound,removedPart:removed,
 answerExplanation:`Når vi fjerner ${removed} fra ${compound}, er ${answer} tilbage.`}
]);
export function danishChallengeSpokenPrompt(round:SoundPlayRound):string|undefined {
 if(round[3]?.stage==="oddOnset")return `Lyt til ordene: ${round[2].map(capital).join(" … ")}. Hvilket ord begynder med en anden lyd?`;
 if(round[3]?.stage==="removePart")return `Lyt til ordet ${round[3].compoundWord}. Fjern ${round[3].removedPart}. Hvilket ord er tilbage?`;
 return undefined;
}
export function danishChallengeSourceIntegrity() {
 const ids=new Set<string>();
 for(const row of [...danishOddOnsetRounds,...danishRemovePartRounds]){
  const [,answer,options,meta]=row;
  if(options.length!==3||!options.includes(answer)||new Set(options).size!==3||
   !options.every(w=>Boolean(pictures[w]))||new Set(options.map(w=>pictures[w])).size!==3||
   !meta?.oralTaskId||ids.has(meta.oralTaskId)||!meta.answerExplanation||!danishChallengeSpokenPrompt(row))
   throw Error("Invalid Danish oral challenge source");
  ids.add(meta.oralTaskId);
  if(meta.stage==="removePart"&&(!meta.compoundWord||!meta.removedPart||!hasExactPartRemovalBoundary(meta.compoundWord,meta.removedPart,answer)))
   throw Error("Invalid Danish removal answer");
 }
 return {odd:danishOddOnsetRounds.length,removal:danishRemovePartRounds.length};
}
