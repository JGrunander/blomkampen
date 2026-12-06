import source from "./soundPlay/sv-rhyme-20261123-draft.json";
import replacements from "./soundPlay/sv-rhyme-20261127-reviewed-replacements.json";
import selection from "./soundPlay/sv-rhyme-reviewed-selection.json";
import {soundPlayPictures,soundPictureContrastKey,type SoundPlayRound} from "./swedishSoundPlayWords";

// Explicit editorial phonetic groups, not spelling-derived or an automatic approval.
export const reviewedSwedishRhymeIds: readonly string[] = selection.ids;
export const reviewedSwedishRhymeKeys: Readonly<Record<string,string>> = selection.phoneticKeys;
export function reviewedSwedishRhymeRounds(): SoundPlayRound[] {
  const selected=new Set(reviewedSwedishRhymeIds);
  if(selected.size!==reviewedSwedishRhymeIds.length) throw new Error("Duplicate reviewed rhyme selection");
  const seen=new Set<string>(), pairs=new Set<string>();
  const result:SoundPlayRound[]=[];
  for(const replacement of replacements.tasks){
    if(selected.has(replacement.id)&&selected.has(replacement.oldId)) throw new Error("Old and replacement rhyme selected together: "+replacement.id);
  }
  for(const row of [...source.tasks,...replacements.tasks]){
    if(!selected.has(row.id)) continue;
    const options=[row.answer,...row.distractors];
    const key=reviewedSwedishRhymeKeys[row.cue];
    const pair=JSON.stringify([row.cue,row.answer]);
    if(seen.has(row.id)||pairs.has(pair)||!key||source.language!=="sv"||replacements.language!=="sv"||
      options.length!==3||new Set(options).size!==3||
      reviewedSwedishRhymeKeys[row.answer]!==key||
      options.some(w=>!reviewedSwedishRhymeKeys[w]||!soundPlayPictures[w])||
      options.filter(w=>reviewedSwedishRhymeKeys[w]===key).length!==1||
      new Set(options.map(soundPictureContrastKey)).size!==3)
      throw new Error("Invalid reviewed Swedish rhyme row: "+row.id);
    seen.add(row.id);pairs.add(pair);
    result.push([`Vad rimmar på ${row.cue}?`,row.answer,options,{stage:"rhyme",oralTaskId:row.id}]);
  }
  if(seen.size!==selected.size) throw new Error("Missing reviewed Swedish rhyme source ID");
  return result;
}
