import {hasExactPartRemovalBoundary} from "./soundPartRemoval";
import {englishPictures} from "./englishSoundPlay";
import type {SoundPlayRound} from "./swedishSoundPlayWords";
// Authored contrasts and deletions; TTS, picture, browser and device acceptance OPEN.
const onsetRows = [["cat","cow","dog","/k/","/d/"],["sun","sock","bear","/s/","/b/"],["fish","fox","bus","/f/","/b/"],["bed","bear","moon","/b/","/m/"],["mouse","moon","cat","/m/","/k/"],["house","horse","fish","/h/","/f/"],["tiger","train","wolf","/t/","/w/"],["lion","leaf","boat","/l/","/b/"],["rabbit","ring","duck","/r/","/d/"],["pen","pig","cat","/p/","/k/"],["dog","duck","moon","/d/","/m/"],["goat","grapes","boat","/g/","/b/"],["shell","ship","sun","/ʃ/","/s/"],["chair","child","cat","/tʃ/","/k/"],["wheel","wolf","fish","/w/","/f/"],["key","kite","goat","/k/","/g/"]] as const;
const removalRows = [["starfish","star","fish","dog","goat"],["starfish","fish","star","lion","book"],["doorbell","door","bell","cat","fish"],["doorbell","bell","door","moon","pig"],["raincoat","rain","coat","bear","bee"],["raincoat","coat","rain","pen","dog"],["sunflower","flower","sun","boat","cow"],["football","ball","foot","key","ring"],["watermelon","water","melon","bell","pig"],["bookmark","mark","book","goat","fish"],["basketball","ball","basket","star","mouse"],["ladybug","lady","bug","bed","fish"],["toothbrush","brush","tooth","seal","box"],["keyboard","board","key","rabbit","goat"],["cupcake","cake","cup","bee","door"],["pancake","cake","pan","dog","pen"],["snowflake","flake","snow","horse","boat"],["rainbow","bow","rain","dog","key"]] as const;
const capital = (word:string) => word[0].toUpperCase()+word.slice(1);
export const englishOddOnsetRounds:SoundPlayRound[] = onsetRows.map(([first,second,odd,same,different],i):SoundPlayRound=>[
 "Which word begins with a different sound?",odd,[first,second,odd],
 {stage:"oddOnset",oralTaskId:`en-odd-onset-${String(i+1).padStart(3,"0")}`,
  answerExplanation:`${capital(first)} and ${second} begin with the ${same} sound. ${capital(odd)} begins with the ${different} sound.`}
]);
export const englishRemovePartRounds:SoundPlayRound[] = removalRows.map(([compound,removed,answer,wrong1,wrong2],i):SoundPlayRound=>[
 "Take away a part",answer,[answer,wrong1,wrong2],
 {stage:"removePart",oralTaskId:`en-remove-part-${String(i+1).padStart(3,"0")}`,
  compoundWord:compound,removedPart:removed,
  answerExplanation:`Take ${removed} away from ${compound}. The word left is ${answer}.`}
]);
export function englishChallengeSpokenPrompt(round:SoundPlayRound):string|undefined {
 if(round[3]?.stage==="oddOnset")return `${round[2].map(capital).join(" … ")}. Which word begins with a different sound?`;
 if(round[3]?.stage==="removePart")return `Listen to ${round[3].compoundWord}. Take away ${round[3].removedPart}. Which word is left?`;
 return undefined;
}
export function englishChallengeSourceIntegrity(){
 const ids=new Set<string>();
 for(const round of [...englishOddOnsetRounds,...englishRemovePartRounds]){
  const [,answer,options,meta]=round;
  if(options.length!==3||!options.includes(answer)||new Set(options).size!==3||
   !options.every(x=>Boolean(englishPictures[x]))||
   new Set(options.map(x=>englishPictures[x])).size!==3||
   !meta?.oralTaskId||ids.has(meta.oralTaskId)||!meta.answerExplanation||!englishChallengeSpokenPrompt(round))
   throw new Error("Invalid English oral challenge");
  ids.add(meta.oralTaskId);
  if(meta.stage==="removePart"&&(!meta.compoundWord||!meta.removedPart||
   !hasExactPartRemovalBoundary(meta.compoundWord,meta.removedPart,answer)))throw new Error("Invalid English compound deletion");
 }
 return {odd:englishOddOnsetRounds.length,removal:englishRemovePartRounds.length};
}
