import bank0 from "./soundPlay/sv-memory-next50-draft.json";
import bank1 from "./soundPlay/sv-memory-next50b-20261122-draft.json";
import bank2 from "./soundPlay/sv-memory-next50c-20261122-draft.json";
import bank3 from "./soundPlay/sv-memory-next50d-20261122-draft.json";
import bank4 from "./soundPlay/sv-memory-next50e-20261122-draft.json";
import selection from "./soundPlay/sv-memory-reviewed-selection.json";
import {soundPlayPictures,soundPictureContrastKey,type SoundPlayRound} from "./swedishSoundPlayWords";

type PositionMode = "first" | "middle" | "last";
type SourceRow = {id:string;stage:string;visibleQuestion:string;spokenPrompt:string;spokenSequence:string[];correctAnswer:string;correctPosition:number;choices:string[];pictureChoices:{word:string;picture:string}[]};
const sources: readonly {meta:{language:string;mode:string};entries:SourceRow[]}[] = [bank0,bank1,bank2,bank3,bank4];
export const reviewedSwedishMemoryIds: readonly string[] = selection.ids;
export function reviewedSwedishMemoryRounds(mode?: PositionMode): SoundPlayRound[] {
 const selected=new Set(reviewedSwedishMemoryIds), seen=new Set<string>(), sets=new Set<string>();
 const corrections=new Map(selection.corrections.map(c=>[c.id,c] as const));
 if(corrections.size!==selection.corrections.length||selection.corrections.some(c=>!selected.has(c.id))) throw new Error("Invalid Swedish memory correction selection");
 if(selected.size!==reviewedSwedishMemoryIds.length) throw new Error("Duplicate Swedish memory selection");
 const result:SoundPlayRound[]=[];
 for(const bank of sources){
  if(bank.meta.language!=="sv"||bank.meta.mode!=="memory") throw new Error("Wrong Swedish memory bank");
  for(const source of bank.entries){
   if(!selected.has(source.id)) continue;
   const fix=corrections.get(source.id);
   let row=source;
   if(fix){
    if(fix.from===source.correctAnswer||source.spokenSequence.filter(w=>w===fix.from).length!==1||source.choices.filter(w=>w===fix.from).length!==1||source.choices.includes(fix.to)||soundPlayPictures[fix.to]!==fix.picture) throw new Error("Invalid Swedish memory correction: "+source.id);
    const replace=(word:string)=>word===fix.from?fix.to:word;
    const spokenSequence=source.spokenSequence.map(replace);
    row={...source,spokenSequence,choices:source.choices.map(replace),pictureChoices:source.pictureChoices.map(p=>p.word===fix.from?{word:fix.to,picture:fix.picture}:p),spokenPrompt:source.visibleQuestion+" "+spokenSequence.join(". ")+"."};
   }
   const seq=row.spokenSequence, p=row.correctPosition, choices=row.choices;
   const kind:PositionMode=p===0?"first":p===seq.length-1?"last":"middle";
   const question="Vilket ord hörde du "+(kind==="first"?"först":kind==="last"?"sist":"i mitten")+"?";
   const key=JSON.stringify([...seq].sort());
   if(seen.has(row.id)||sets.has(key)||row.stage!=="memory"||
    (seq.length!==2&&seq.length!==3)||new Set(seq).size!==seq.length||
    !Number.isInteger(p)||p<0||p>=seq.length||seq[p]!==row.correctAnswer||
    row.visibleQuestion!==question||row.spokenPrompt!==question+" "+seq.join(". ")+ "."||
    choices.length!==3||new Set(choices).size!==3||seq.some(w=>!choices.includes(w))||
    choices.some(w=>!soundPlayPictures[w])||new Set(choices.map(soundPictureContrastKey)).size!==3||
    row.pictureChoices.length!==3||new Set(row.pictureChoices.map(x=>x.word)).size!==3||
    row.pictureChoices.some(x=>!choices.includes(x.word)||soundPlayPictures[x.word]!==x.picture))
    throw new Error("Invalid reviewed Swedish memory row: "+row.id);
   seen.add(row.id); sets.add(key);
   if(mode===undefined||kind===mode)result.push([row.spokenPrompt,row.correctAnswer,[...choices],{stage:"memory",sequence:[...seq],position:p as 0|1|2,oralTaskId:row.id}]);
  }
 }
 if(seen.size!==selected.size)throw new Error("Missing reviewed Swedish memory source ID");
 return result;
}
