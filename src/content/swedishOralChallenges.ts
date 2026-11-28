import {extraOddRows, extraRemovalRows} from "./swedishOralExpansion20261117b";
import {hasExactPartRemovalBoundary} from "./soundPartRemoval";
import {soundPlayPictures, type SoundPlayRound} from "./swedishSoundPlayWords";
// Individually authored oral contrasts; actual Swedish TTS listening remains open.
const oddRows = [["katt","ko","bil","k","b"],["sol","sko","mus","s","m"],["fisk","får","hatt","f","h"],["bil","boll","ros","b","r"],["mus","måne","ko","m","k"],["hus","hund","sol","h","s"],["tåg","tiger","val","t","v"],["lampa","lejon","sko","l","s"],["räv","ros","bil","r","b"],["piano","päron","katt","p","k"],["hatt","häst","mus","h","m"],["gran","gris","båt","g","b"],["bok","buss","sol","b","s"],["trumma","tårta","ko","t","k"],["löv","lamm","boll","l","b"],["val","vattenmelon","räv","v","r"],
  ["fisk","fot","mus","f","m"],
  ["bil","buss","tåg","b","t"],
  ["mus","melon","ko","m","k"],
  ["hus","häst","sol","h","s"],
  ["räv","raket","bil","r","b"],
  ["piano","papegoja","ko","p","k"],
  ["gran","groda","mus","g","m"],
  ["löv","lampa","hatt","l","h"],
  ["tåg","tårta","boll","t","b"],
  ["val","vindruva","katt","v","k"],
  ["hatt","hund","bil","h","b"],
  ["ko","kanin","mus","k","m"],
  ["sol","svan","bil","s","b"],
  ["bok","boll","sol","b","s"]] as const;
const removalRows = [["solros","sol","ros","bil","katt"],["solros","ros","sol","hus","fisk"],["fotboll","fot","boll","mus","ros"],["fotboll","boll","fot","sol","ko"],["brandbil","brand","bil","katt","ros"],["lastbil","last","bil","hund","gran"],["polisbil","polis","bil","lamm","sko"],["flodhäst","flod","häst","bil","ros"],["bläckfisk","bläck","fisk","buss","ros"],["sjukhus","sjuk","hus","katt","sol"],["vattenmelon","vatten","melon","lejon","boll"],["motorcykel","motor","cykel","sol","fisk"],["vitlök","vit","lök","häst","hus"],["regnbåge","båge","regn","katt","ko"],["snögubbe","gubbe","snö","boll","val"],["solglasögon","glasögon","sol","häst","bil"],["tandborste","borste","tand","katt","ros"],["solglasögon","sol","glasögon","mus","ko"]] as const;
const capital = (s:string) => s[0].toLocaleUpperCase("sv")+s.slice(1);
export const swedishOddOnsetRounds:SoundPlayRound[] = [...oddRows, ...extraOddRows].map(([first,second,odd,sameSound,differentSound],i):SoundPlayRound=>[
 "Vilket ord börjar annorlunda?",odd,[first,second,odd],
 {stage:"oddOnset",oralTaskId:`sv-odd-onset-${String(i+1).padStart(3,"0")}`,
  answerExplanation:`${capital(first)} och ${second} börjar med ${sameSound}-ljudet. ${capital(odd)} börjar med ${differentSound}-ljudet.`}
]);
export const swedishRemovePartRounds:SoundPlayRound[] = [...removalRows, ...extraRemovalRows].map(([compound,removed,answer,wrong1,wrong2],i):SoundPlayRound=>[
 "Ta bort en del",answer,[answer,wrong1,wrong2],
 {stage:"removePart",oralTaskId:`sv-remove-part-${String(i+1).padStart(3,"0")}`,
  compoundWord:compound,removedPart:removed,
  answerExplanation:`${capital(compound)} utan ${removed} blir ${answer}.`}
]);
export function swedishChallengeSpokenPrompt(round:SoundPlayRound):string|undefined {
 if(round[3]?.stage==="oddOnset")return `${round[2].map(capital).join(" … ")}. Vilket ord börjar annorlunda?`;
 if(round[3]?.stage==="removePart")return `Hör ordet ${round[3].compoundWord}. Ta bort ${round[3].removedPart}. Vilket ord är kvar?`;
 return undefined;
}
export function swedishChallengeSourceIntegrity(){
 const ids=new Set<string>();
 for(const r of [...swedishOddOnsetRounds,...swedishRemovePartRounds]){
  const [question,answer,options,meta]=r;
  if(!question||options.length!==3||!options.includes(answer)||new Set(options).size!==3||
     !options.every(x=>Boolean(soundPlayPictures[x]))||
     new Set(options.map(x=>soundPlayPictures[x])).size!==3||
     !meta?.oralTaskId||ids.has(meta.oralTaskId)||!meta.answerExplanation||!swedishChallengeSpokenPrompt(r))
    throw new Error("Invalid Swedish oral source");
  ids.add(meta.oralTaskId);
  if(meta.stage==="removePart"&&(!meta.compoundWord||!meta.removedPart||!hasExactPartRemovalBoundary(meta.compoundWord,meta.removedPart,answer)))
    throw new Error("Invalid part removal");
 }
 return {odd:swedishOddOnsetRounds.length,removal:swedishRemovePartRounds.length};
}
