import {hasExactPartRemovalBoundary} from "./soundPartRemoval";
import {finnishPictures} from "./finnishListeningPath";
import oddSource from "./soundPlay/fi-odd-onset-draft-20261122.json";
import removalSource from "./soundPlay/fi-remove-part-44-draft-20261122-2000.json";
import selection from "./soundPlay/fi-challenge-reviewed-selection.json";
import type {SoundPlayRound} from "./swedishSoundPlayWords";
// Independently authored oral tasks; fi-FI TTS/native/child-image/browser/iPad approval remains open.
const onsetRows=[["kissa","kala","talo","k","t"],["koira","kukka","sukka","k","s"],["panda","puu","hiiri","p","h"],["sieni","sukka","juna","s","j"],["tuoli","takki","koira","t","k"],["hiiri","hirvi","kissa","h","k"],["mato","majava","kala","m","k"],["lammas","laiva","pöllö","l","p"],["rapu","rotta","kukka","r","k"],["juna","jää","kala","j","k"],["valas","voi","koira","v","k"],["nalle","nenä","talo","n","t"],["siili","silmä","kala","s","k"],["pöllö","peruna","lammas","p","l"],["vuohi","vuori","koira","v","k"],["susi","sorsa","kala","s","k"]] as const;
const removalRows=[["paloauto","palo","auto","kissa","kala"],["auringonkukka","auringon","kukka","talo","koira"],["voileipä","voi","leipä","siili","viulu"],["vesimeloni","vesi","meloni","koira","talo"],["jääkarhu","jää","karhu","lammas","kukka"],["sadepilvi","sade","pilvi","hiiri","talo"],["palomies","palo","mies","tuoli","kala"],["opaskoira","opas","koira","kukka","juna"],["pallokala","pallo","kala","talo","lammas"],["silmälasit","lasit","silmä","talo","kissa"],["hammasharja","harja","hammas","koira","talo"],["koulureppu","reppu","koulu","kala","puu"],["kukkakimppu","kimppu","kukka","koira","talo"],["poliisiauto","poliisi","auto","sieni","koira"]] as const;
const capital=(text:string)=>text[0].toLocaleUpperCase("fi-FI")+text.slice(1);
export const finnishOddOnsetRounds:SoundPlayRound[]=onsetRows.map(([a,b,odd,same,different],i):SoundPlayRound=>[
 "Mikä sana alkaa eri äänteellä?",odd,[a,b,odd],
 {stage:"oddOnset",oralTaskId:`fi-odd-onset-${String(i+1).padStart(3,"0")}`,
 answerExplanation:`${capital(a)} ja ${b} alkavat ${same}-äänteellä. ${capital(odd)} alkaa ${different}-äänteellä.`}
]);
export const finnishRemovePartRounds:SoundPlayRound[]=removalRows.map(([compound,removed,answer,wrong1,wrong2],i):SoundPlayRound=>[
 "Poista sanan osa",answer,[answer,wrong1,wrong2],
 {stage:"removePart",oralTaskId:`fi-remove-part-${String(i+1).padStart(3,"0")}`,
 compoundWord:compound,removedPart:removed,
 answerExplanation:`Kun sanasta ${compound} poistetaan ${removed}, jäljelle jää ${answer}.`}
]);
// Preserve source IDs and the original question bank; only explicitly reviewed rows are activated.
const oddSelected = new Set(selection.oddOnset);
const removalSelected = new Set(selection.removePart);
const reviewedOdd = oddSource.tasks.filter(t => oddSelected.has(t.id));
const reviewedRemoval = removalSource.tasks.filter(t => removalSelected.has(t.id));
if (reviewedOdd.length !== oddSelected.size || reviewedRemoval.length !== removalSelected.size) throw new Error("Missing Finnish reviewed challenge source ID");
const corrections = new Map(selection.corrections.map(c => [c.id,c] as const));
if(corrections.size!==selection.corrections.length||selection.corrections.some(c=>!oddSelected.has(c.id)&&!removalSelected.has(c.id)))
 throw new Error("Invalid Finnish reviewed correction ID");
function correctedOptions(id:string,answer:string,original:readonly string[],originalExplanation:string){
 const fix=corrections.get(id);
 if(!fix)return {options:[...original],answerExplanation:originalExplanation};
 const replacements=new Map(fix.replacements.map(c=>[c.from,c.to]));
 if(replacements.size!==fix.replacements.length||!fix.answerExplanation.trim()||
   fix.replacements.some(c=>c.from===answer||c.to===answer||original.filter(w=>w===c.from).length!==1||original.includes(c.to)||!finnishPictures[c.to]))
  throw new Error("Invalid Finnish reviewed option correction: "+id);
 const options=original.map(w=>replacements.get(w)??w);
 if(new Set(options).size!==3||!options.includes(answer))throw new Error("Invalid corrected Finnish choices: "+id);
 return {options,answerExplanation:fix.answerExplanation};
}
finnishOddOnsetRounds.push(...reviewedOdd.map((t):SoundPlayRound=>{
 const fix=correctedOptions(t.id,t.answer,t.spokenWords,t.answerExplanation);
 return ["Mikä sana alkaa eri äänteellä?",t.answer,fix.options,{stage:"oddOnset",oralTaskId:t.id,answerExplanation:fix.answerExplanation}];
}));
finnishRemovePartRounds.push(...reviewedRemoval.map((t):SoundPlayRound=>{
 const fix=correctedOptions(t.id,t.answer,t.choices,t.answerExplanation);
 return ["Poista sanan osa",t.answer,fix.options,{stage:"removePart",oralTaskId:t.id,compoundWord:t.compoundWord,removedPart:t.removedPart,answerExplanation:fix.answerExplanation}];
}));
export function finnishChallengeSpokenPrompt(round:SoundPlayRound):string|undefined{
 if(round[3]?.stage==="oddOnset")return `Kuuntele sanat: ${round[2].map(capital).join(" … ")}. Mikä sana alkaa eri äänteellä?`;
 if(round[3]?.stage==="removePart")return `Kuuntele sana ${round[3].compoundWord}. Poista osa ${round[3].removedPart}. Mikä sana jää jäljelle?`;
 return undefined;
}
export function finnishChallengeSourceIntegrity(){
 const ids=new Set<string>();
 for(const row of [...finnishOddOnsetRounds,...finnishRemovePartRounds]){
  const [,answer,options,meta]=row;
  if(options.length!==3||!options.includes(answer)||new Set(options).size!==3||
    !options.every(x=>Boolean(finnishPictures[x]))||
    new Set(options.map(x=>finnishPictures[x])).size!==3||
    !meta?.oralTaskId||ids.has(meta.oralTaskId)||!meta.answerExplanation||!finnishChallengeSpokenPrompt(row))
   throw new Error("Invalid Finnish oral challenge");
  ids.add(meta.oralTaskId);
  if(meta.stage==="removePart"&&(!meta.compoundWord||!meta.removedPart||
      !hasExactPartRemovalBoundary(meta.compoundWord,meta.removedPart,answer)))
   throw new Error("Invalid Finnish compound decomposition");
 }
 return {odd:finnishOddOnsetRounds.length,removal:finnishRemovePartRounds.length};
}
