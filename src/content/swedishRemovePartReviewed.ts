import selection from "./soundPlay/sv-remove-part-reviewed-selection.json";
import {hasExactPartRemovalBoundary} from "./soundPartRemoval";
import {soundPlayPictures,soundPictureContrastKey,type SoundPlayRound} from "./swedishSoundPlayWords";

export const reviewedSwedishRemovePartIds:readonly string[]=selection.ids;
export function reviewedSwedishRemovePartRounds(legacy:readonly SoundPlayRound[]):SoundPlayRound[]{
 const wanted=new Set(reviewedSwedishRemovePartIds);
 if(wanted.size!==selection.expectedNet || wanted.size!==reviewedSwedishRemovePartIds.length)throw new Error("Invalid reviewed removal ID manifest");
 const usedIds=new Set(legacy.map(r=>r[3]?.oralTaskId));
 const compounds=new Set(legacy.map(r=>r[3]?.compoundWord));
 const result:SoundPlayRound[]=[];
 for(const row of selection.rows){
  const {id,compoundWord,removedPart,answer,options,answerExplanation}=row;
  const explanation=compoundWord[0].toLocaleUpperCase("sv")+compoundWord.slice(1)+" utan "+removedPart+" blir "+answer+".";
  if(!wanted.has(id)||usedIds.has(id)||compounds.has(compoundWord)||!hasExactPartRemovalBoundary(compoundWord,removedPart,answer)||
    answerExplanation!==explanation||options.length!==3||!options.includes(answer)||options.includes(removedPart)||new Set(options).size!==3||
    options.some(w=>!soundPlayPictures[w])||new Set(options.map(soundPictureContrastKey)).size!==3)
    throw new Error("Invalid reviewed Swedish part-removal row: "+id);
  usedIds.add(id);compounds.add(compoundWord);
  result.push(["Ta bort en del",answer,options,{stage:"removePart",oralTaskId:id,compoundWord,removedPart,answerExplanation}]);
 }
 if(result.length!==wanted.size)throw new Error("Missing reviewed Swedish part-removal source ID");
 return result;
}
