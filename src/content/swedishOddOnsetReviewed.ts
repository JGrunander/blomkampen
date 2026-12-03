import first from "./soundPlay/sv-odd-onset-50-20261123-draft.json";
import third from "./soundPlay/sv-odd-onset-third50-20261123-draft.json";
import selection from "./soundPlay/sv-odd-onset-reviewed-selection.json";
import {soundPlayPictures,soundPictureContrastKey,type SoundPlayRound} from "./swedishSoundPlayWords";

type Row={id:string;answer:string;options:string[];shared:string;odd:string};
export const reviewedSwedishOddOnsetIds:readonly string[]=selection.ids;
const corrections:Readonly<Record<string,readonly string[]>>=selection.corrections;
// Explicit editorial spoken-phoneme groups; never infer from the first grapheme.
const phonemes:Readonly<Record<string,string>>=Object.fromEntries(Object.entries(selection.phoneticGroups).flatMap(([sound,words])=>words.split(" ").map(word=>[word,sound])));
const raw:Row[]=[
 ...first.rows.map(r=>({id:r.id,answer:r.answer,options:r.options,shared:r.sharedInitialSound,odd:r.oddInitialSound})),
 ...third.entries.map(r=>({id:r.id,answer:r.correctAnswer,options:r.choices,shared:r.sharedInitialSoundIPA.replaceAll("/",""),odd:r.oddInitialSoundIPA.replaceAll("/","")})),
];
const key=(words:readonly string[])=>JSON.stringify([...words].sort());
const capital=(s:string)=>s[0].toLocaleUpperCase("sv")+s.slice(1);
export function reviewedSwedishOddOnsetRounds(legacy:readonly SoundPlayRound[]):SoundPlayRound[]{
 const wanted=new Set(reviewedSwedishOddOnsetIds);
 if(wanted.size!==reviewedSwedishOddOnsetIds.length)throw new Error("Duplicate reviewed odd-onset selection");
 const usedIds=new Set(legacy.map(r=>r[3]?.oralTaskId));
 const usedTriples=new Set(legacy.map(r=>key(r[2])));
 const usedPairs=new Set(legacy.map(r=>key(r[2].filter(w=>w!==r[1]))));
 const result:SoundPlayRound[]=[];
 for(const row of raw){
  if(!wanted.has(row.id))continue;
  const fix=corrections[row.id];
  if(fix&&(fix.length!==2||row.options.filter(w=>w===fix[0]).length!==1||phonemes[fix[0]]!==phonemes[fix[1]]))throw new Error("Invalid reviewed odd-onset correction: "+row.id);
  const replace=(w:string)=>fix&&w===fix[0]?fix[1]:w;
  const options=row.options.map(replace),answer=replace(row.answer),pair=options.filter(w=>w!==answer);
  if(usedIds.has(row.id)||options.length!==3||!options.includes(answer)||new Set(options).size!==3||pair.length!==2||
   usedTriples.has(key(options))||usedPairs.has(key(pair))||row.shared===row.odd||phonemes[answer]!==row.odd||pair.some(w=>phonemes[w]!==row.shared)||
   options.some(w=>!soundPlayPictures[w])||new Set(options.map(soundPictureContrastKey)).size!==3)
   throw new Error("Invalid reviewed Swedish odd-onset row: "+row.id);
  usedIds.add(row.id);usedTriples.add(key(options));usedPairs.add(key(pair));
  result.push(["Vilket ord börjar annorlunda?",answer,options,{stage:"oddOnset",oralTaskId:row.id,
   answerExplanation:capital(pair[0])+" och "+pair[1]+" börjar med "+row.shared+"-ljudet. "+capital(answer)+" börjar med "+row.odd+"-ljudet."}]);
 }
 if(result.length!==wanted.size)throw new Error("Missing reviewed Swedish odd-onset source ID");
 return result;
}
